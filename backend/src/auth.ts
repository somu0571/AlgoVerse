import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { rateLimit } from "express-rate-limit";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { User, Session, Ticket } from "./db";
import { missing, profileSchema, type Account } from "../../shared/src/index";
export const production = process.env.NODE_ENV === "production";
export const origin = process.env.APP_ORIGIN || "http://localhost:5173";
function random() {
  return randomBytes(32).toString("hex");
}
if (
  production &&
  (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 40 ||
    !origin.startsWith("https://"))
)
  throw Error("Configure HTTPS APP_ORIGIN and JWT_SECRET (40+ characters)");
const secret = process.env.JWT_SECRET || random();
const cookie = {
  httpOnly: true,
  secure: production,
  sameSite: "lax" as const,
  path: "/",
};
export const fail = (status: number, message: string): never => {
  throw Object.assign(Error(message), { status });
};
export function limit(n: number, windowMs = 60000) {
  return rateLimit({
    windowMs,
    limit: n,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests. Please try again later." },
  });
}
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
function hash(p: string, salt = random()) {
  return new Promise<string>((resolve, reject) =>
    scrypt(
      p,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, key) =>
        err ? reject(err) : resolve(salt + "." + key.toString("hex")),
    ),
  );
}
type Person = InstanceType<typeof User>;
export function account(u: Person): Account {
  return {
    id: u.id,
    email: u.email,
    verified: u.verified,
    role: u.role as Account["role"],
    prefs: profileSchema.parse(u.prefs),
    onboardingCompleted: u.onboardingCompleted,
    onboardingStep: u.onboardingStep,
  };
}
declare global {
  namespace Express {
    interface Request {
      person: Person;
    }
  }
}
async function signIn(u: Person, res: Response) {
  if (u.disabled) fail(403, "Account disabled");
  const token = random(),
    maxAge = 604800000;
  await Session.create({
    user: u._id,
    token: digest(token),
    expires: new Date(Date.now() + maxAge),
  });
  res.cookie(
    "av",
    jwt.sign({ sub: u.id, jti: token }, secret, {
      expiresIn: "7d",
      issuer: "algoverse",
    }),
    { ...cookie, maxAge },
  );
}
function decode(token: string) {
  try {
    return jwt.verify(token, secret, {
      issuer: "algoverse",
      algorithms: ["HS256"],
    }) as jwt.JwtPayload;
  } catch {
    return null;
  }
}
export async function identify(token: string) {
  const data = decode(token);
  if (
    !data?.jti ||
    !(await Session.exists({
      user: data.sub,
      token: digest(data.jti),
      expires: { $gt: new Date() },
    }))
  )
    return null;
  return User.findOne({ _id: data.sub, disabled: { $ne: true } });
}
export async function protect(req: Request, res: Response, next: NextFunction) {
  const u = await identify(req.cookies.av);
  if (!u) {
    res.status(401).json({ error: "Please log in again." });
    return;
  }
  req.person = u;
  next();
}
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!roles.includes(req.person.role)) fail(403, "Access denied");
    next();
  };
}
const google = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  origin + "/api/auth/google/callback",
);
const googleEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);
const mail = process.env.SMTP_URL
  ? nodemailer.createTransport(process.env.SMTP_URL)
  : null;
async function send(u: Person, kind: "verify" | "reset") {
  const token = random();
  await Ticket.deleteMany({ user: u.id, kind });
  await Ticket.create({
    user: u.id,
    kind,
    token: digest(token),
    expires: new Date(Date.now() + 1800000),
  });
  const link = origin + "/" + kind + "#" + token;
  if (mail)
    await mail.sendMail({
      from: process.env.MAIL_FROM,
      to: u.email,
      subject:
        kind === "verify"
          ? "Verify your AlgoVerse account"
          : "Reset your AlgoVerse password",
      text: "Use this single-use link within 30 minutes.\n" + link,
    });
  else if (!production && process.env.NODE_ENV !== "test")
    console.log("Local mail preview", link);
}
const email = z.email().trim().toLowerCase().max(254),
  password = z.string().min(10).max(128);
const credentials = z.object({ email, password });
export const auth = Router();
auth.get("/me", async (req, res) => {
  const u = await identify(req.cookies.av);
  res.json({
    user: u ? account(u) : null,
    google: googleEnabled,
    mail: !!mail || !production,
  });
});
auth.post("/signup", limit(6), async (req, res) => {
  const data = credentials.parse(req.body);
  const u = await User.create({
    email: data.email,
    password: await hash(data.password),
  });
  await signIn(u, res);
  void send(u, "verify").catch(() =>
    console.warn("Verification delivery failed"),
  );
  res.status(201).json(account(u));
});
auth.post("/login", limit(10), async (req, res) => {
  const data = credentials.parse(req.body);
  const u = await User.findOne({ email: data.email });
  const computed = await hash(data.password, u?.password?.split(".")[0]);
  if (
    !u?.password ||
    !timingSafeEqual(Buffer.from(u.password), Buffer.from(computed))
  )
    return fail(401, "Incorrect email or password.");
  await signIn(u, res);
  res.json(account(u));
});
auth.post("/logout", async (req, res) => {
  const data = decode(req.cookies.av);
  if (data?.jti) await Session.deleteOne({ token: digest(data.jti) });
  res.clearCookie("av", cookie).json({});
});
auth.get("/google", limit(10), (_req, res) => {
  if (!googleEnabled) return fail(503, "Google sign-in is not configured.");
  const state = random();
  res.cookie("oauth", state, { ...cookie, maxAge: 600000 });
  res.redirect(
    google.generateAuthUrl({
      scope: ["openid", "email", "profile"],
      state,
      prompt: "select_account",
    }),
  );
});
auth.get("/google/callback", limit(10), async (req, res) => {
  if (
    !googleEnabled ||
    !req.cookies.oauth ||
    req.query.state !== req.cookies.oauth ||
    typeof req.query.code !== "string"
  )
    return res.redirect(origin + "/login?failed=1");
  res.clearCookie("oauth", cookie);
  try {
    const { tokens } = await google.getToken(req.query.code);
    const payload = (
      await google.verifyIdToken({
        idToken: tokens.id_token!,
        audience: process.env.GOOGLE_CLIENT_ID,
      })
    ).getPayload();
    if (!payload?.email_verified || !payload.email) throw Error();
    let u = await User.findOne({ email: payload.email.toLowerCase() });
    if (
      u &&
      ((u.google && u.google !== payload.sub) || (!u.google && !u.verified))
    )
      throw Error();
    if (!u)
      u = new User({
        email: payload.email.toLowerCase(),
        prefs: { displayName: payload.name?.slice(0, 48) || "" },
      });
    u.google = payload.sub;
    u.verified = true;
    await u.save();
    await signIn(u, res);
    res.redirect(origin + "/app");
  } catch {
    res.redirect(origin + "/login?failed=1");
  }
});
auth.post("/recover", limit(4), async (req, res) => {
  if (!mail && production) return fail(503, "Recovery email is unavailable.");
  const u = await User.findOne({ email: email.parse(req.body.email) });
  if (u)
    void send(u, "reset").catch(() => console.warn("Reset delivery failed"));
  res.json({});
});
auth.post("/resend", limit(3), protect, async (req, res) => {
  if (!mail && production)
    return fail(503, "Verification email is unavailable.");
  if (!req.person.verified) await send(req.person, "verify");
  res.json({});
});
for (const kind of ["verify", "reset"])
  auth.post("/" + kind, limit(10), async (req, res) => {
    const token = z.string().length(64).parse(req.body.token);
    const pw = kind === "reset" ? password.parse(req.body.password) : "";
    const ticket = await Ticket.findOneAndDelete({
      kind,
      token: digest(token),
      expires: { $gt: new Date() },
    });
    if (!ticket) return fail(400, "This link is invalid or expired.");
    await User.findByIdAndUpdate(ticket.user, {
      verified: true,
      ...(pw ? { password: await hash(pw) } : {}),
    });
    if (pw) await Session.deleteMany({ user: ticket.user });
    res.json({});
  });
auth.put("/profile", protect, async (req, res) => {
  const { prefs, step, finish } = z
    .object({
      prefs: profileSchema,
      step: z.number().int().min(0).max(8),
      finish: z.boolean().default(false),
    })
    .parse(req.body);
  const u = req.person;
  const complete = u.onboardingCompleted || finish;
  if (finish && step !== 8) return fail(400, "Review your preferences first.");
  for (let i = 1; i < (complete ? 8 : step); i++) {
    const error = missing(prefs, i);
    if (error) return fail(400, error);
  }
  if (
    u.role === "educator" &&
    prefs.institution !== account(u).prefs.institution
  )
    return fail(403, "Only an administrator can change your educator scope.");
  u.set({
    prefs,
    onboardingStep: complete ? 8 : step,
    onboardingCompleted: complete,
  });
  await u.save();
  res.json(account(u));
});
