import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";
import {
  api,
  Avatar,
  Brand,
  Theme,
  useApp,
  Meter,
  Select,
  useAction,
} from "./ui";
import {
  avatars,
  fields,
  options,
  steps,
  missing,
  type Account,
  type Prefs,
} from "../../shared/src";
import Art from "./Art";
const names = {
  login: "Welcome back",
  signup: "Create your account",
  recover: "Recover your account",
  reset: "Choose a new password",
  verify: "Verify your email",
};
export function Auth({ page }: { page: keyof typeof names }) {
  const { user, setUser, google, mail } = useApp(),
    nav = useNavigate();
  const [error, err] = useState(
      location.search.includes("failed")
        ? "Google sign-in failed. If you already have an account, verify it first."
        : "",
    ),
    [busy, wait] = useState(false),
    [done, finish] = useState(""),
    [reveal, show] = useState(false);
  const regular = page === "login" || page === "signup";
  if (user && regular) return <Navigate to="/app" replace />;
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    err("");
    try {
      const result = await api<Account>("auth/" + page, {
        ...Object.fromEntries(new FormData(e.currentTarget)),
        token: location.hash.slice(1),
      });
      if (regular) {
        setUser(result);
        nav("/app", { replace: true });
      } else if (page === "recover")
        finish("If an account exists, a reset link is on its way.");
      else if (page === "verify") {
        if (user) setUser((await api<{ user: Account }>("auth/me")).user);
        finish("Email verified.");
      } else {
        setUser(null);
        finish("Password updated. Log in again to continue.");
      }
    } catch (e) {
      err((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="gate">
      <div className="between">
        <Brand />
        <Theme />
      </div>
      <div className="gateBody">
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          key={page}
          onSubmit={send}
          className="card stack authForm"
        >
          <h1>{names[page]}</h1>
          {done ? (
            <>
              <p>{done}</p>
              <Link className="btn primary" to="/app">
                Continue
              </Link>
            </>
          ) : (
            <>
              {regular && google && (
                <a href="/api/auth/google" className="btn secondary">
                  Continue with Google
                </a>
              )}
              {(regular || page === "recover") && (
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                  />
                </label>
              )}
              {(regular || page === "reset") && (
                <label>
                  Password
                  <div className="password">
                    <input
                      type={reveal ? "text" : "password"}
                      name="password"
                      required
                      minLength={10}
                      maxLength={128}
                      autoComplete={
                        page === "login" ? "current-password" : "new-password"
                      }
                      placeholder="At least 10 characters"
                    />
                    <button
                      type="button"
                      aria-label="Show or hide password"
                      className="icon"
                      onClick={() => show(!reveal)}
                    >
                      {reveal ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </label>
              )}
              {page === "login" && (
                <Link className="purple" to="/recover">
                  Forgot password?
                </Link>
              )}
              {page === "recover" && !mail && (
                <p>Recovery email is unavailable on this server.</p>
              )}
              {error && (
                <div className="error" role="alert">
                  {error}
                </div>
              )}
              <button className="btn primary" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : page === "signup"
                    ? "Sign up"
                    : page === "login"
                      ? "Log in"
                      : page === "recover"
                        ? "Send reset link"
                        : names[page]}
                <ArrowRight />
              </button>
              <Link to={page === "login" ? "/signup" : "/login"}>
                {page === "login"
                  ? "New here? Create an account"
                  : "Back to login"}
              </Link>
            </>
          )}
        </motion.form>
      </div>
    </div>
  );
}
const questions = [
  "Welcome to AlgoVerse!",
  "Let's get to know you.",
  "How would you describe your coding experience?",
  "Which programming languages do you prefer?",
  "What do you want to achieve with AlgoVerse?",
  "How much time can you dedicate to learning every day?",
  "Which topics interest you the most?",
  "How do you prefer learning?",
  "Your learning plan",
];
export function Onboarding({ edit = false }: { edit?: boolean }) {
  const { user, setUser, logout } = useApp(),
    nav = useNavigate(),
    { act, busy } = useAction();
  const key = "draft:" + user!.id;
  const [step, go] = useState(edit ? 8 : user!.onboardingStep);
  const [prefs, set] = useState<Prefs>(() =>
    !edit && localStorage.getItem(key)
      ? JSON.parse(localStorage.getItem(key)!)
      : user!.prefs,
  );
  const [error, err] = useState("");
  const field = fields[step - 1];
  useEffect(() => {
    if (!edit) localStorage.setItem(key, JSON.stringify(prefs));
  }, [prefs, edit, key]);
  function update(changes: Partial<Prefs>) {
    set({ ...prefs, ...changes });
    err("");
  }
  async function move(next: number) {
    const problem = next > step ? missing(prefs, step) : "";
    if (problem) {
      err(problem);
      return;
    }
    err("");
    if (edit && next !== 9) {
      go(next);
      return;
    }
    await act(async () => {
      const result = await api<Account>(
        "auth/profile",
        { step: Math.min(next, 8), prefs, finish: next === 9 },
        "PUT",
      );
      setUser(result);
      if (next === 9) {
        localStorage.removeItem(key);
        nav("/app", { replace: true });
      } else go(next);
    });
  }
  const value = prefs[field];
  return (
    <div className="gate">
      <div className="between">
        <Brand />
        <div className="row">
          <Theme />
          {edit ? (
            <Link className="btn" to="/app/settings">
              Cancel
            </Link>
          ) : (
            <button className="btn" onClick={logout}>
              <LogOut />
              Log out
            </button>
          )}
        </div>
      </div>
      <div className="gateBody">
        <div className="card wizard stack">
          <div className="between">
            <b className="purple">{steps[step]}</b>
            <span>Step {step + 1} of 9</span>
          </div>
          <Meter value={step + 1} max={9} />
          <motion.div
            className="stack"
            key={step}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {step === 0 && (
              <div className="welcome">
                <Art />
              </div>
            )}
            <h1>{questions[step]}</h1>
            {step === 0 && (
              <p>
                Let's personalize your learning experience. Pick your goals and
                we’ll recommend lessons and challenges to match.
              </p>
            )}
            {step === 1 && (
              <>
                <label>
                  Display name
                  <input
                    maxLength={48}
                    value={prefs.displayName}
                    onChange={(e) => update({ displayName: e.target.value })}
                  />
                </label>
                <div className="row wrap">
                  {avatars.map((a) => (
                    <button
                      key={a}
                      aria-label={a}
                      aria-pressed={prefs.avatar === a}
                      className={
                        "avatarChoice " + (prefs.avatar === a ? "selected" : "")
                      }
                      onClick={() => update({ avatar: a })}
                    >
                      <Avatar name={a} />
                    </button>
                  ))}
                </div>
                <label>
                  Education level
                  <Select
                    label="Education level"
                    value={prefs.educationLevel}
                    items={["", ...options.educationLevel]}
                    onChange={(educationLevel) => update({ educationLevel })}
                  />
                </label>
                <label>
                  Institution (optional)
                  <input
                    maxLength={100}
                    value={prefs.institution}
                    disabled={user!.role === "educator"}
                    onChange={(e) => update({ institution: e.target.value })}
                  />
                </label>
              </>
            )}
            {step > 1 && step < 8 && (
              <>
                {Array.isArray(value) && (
                  <p>
                    Choose all that apply.{" "}
                    {step === 3
                      ? "Your first supported choice becomes the editor default."
                      : ""}
                  </p>
                )}
                <div className="choices">
                  {options[field].map((item) => {
                    const picked = Array.isArray(value)
                      ? value.includes(item)
                      : item === value;
                    return (
                      <button
                        aria-pressed={picked}
                        className={"btn " + (picked ? "selected" : "")}
                        key={item}
                        onClick={() =>
                          update({
                            [field]: Array.isArray(value)
                              ? picked
                                ? value.filter((x) => x !== item)
                                : [...value, item]
                              : item,
                          })
                        }
                      >
                        {item}
                        {picked && <Check />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {step === 8 && (
              <>
                <div className="row">
                  <Avatar name={prefs.avatar} />
                  <b>{prefs.displayName}</b>
                  <span>{prefs.institution}</span>
                </div>
                {fields.map((f, i) => (
                  <button
                    key={f}
                    className="summaryLine"
                    onClick={() => go(i + 1)}
                  >
                    <span>{i ? steps[i + 1] : "Education"}</span>
                    <b>
                      {Array.isArray(prefs[f])
                        ? (prefs[f] as string[]).join(", ")
                        : prefs[f]}
                    </b>
                  </button>
                ))}
              </>
            )}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
          </motion.div>
          <div className="between wrap">
            {step > 0 && (
              <button
                className="btn"
                disabled={busy}
                onClick={() => move(step === 8 ? 1 : step - 1)}
              >
                <ArrowLeft />
                {step === 8 ? "Edit Preferences" : "Back"}
              </button>
            )}
            <button
              className="btn primary"
              disabled={busy}
              onClick={() => move(step + 1)}
            >
              {busy
                ? "Saving…"
                : step === 0
                  ? "Let's Get Started"
                  : step === 8
                    ? "Start Learning"
                    : "Continue"}
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
