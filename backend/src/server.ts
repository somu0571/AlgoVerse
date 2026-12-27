import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import cookie from "cookie-parser";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { ZodError } from "zod";
import {
  auth,
  fail,
  limit,
  origin,
  protect,
  identify,
  production,
} from "./auth";
import { arena } from "./arena";
import { community } from "./community";
import { learning } from "./learning";
import mongoose from "mongoose";
export function createApp() {
  const app = express();
  const server = createServer(app);
  const io = new Server(server, {
    cors: { origin, credentials: true },
    allowRequest: (req, cb) =>
      cb(null, !req.headers.origin || req.headers.origin === origin),
  });
  app.set("io", io);
  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
  io.use(async (socket, next) => {
    try {
      const token = socket.request.headers.cookie
        ?.split(/;\s*/)
        .find((c) => c.startsWith("av="))
        ?.slice(3);
      const u = token && (await identify(token));
      if (!u || !u.onboardingCompleted) return next(Error("Unauthorized"));
      socket.data.id = u.id;
      next();
    } catch {
      next(Error("Authorization failed"));
    }
  });
  io.on("connection", (socket) => {
    socket.join(socket.data.id);
  });
  app.use(
    helmet(),
    cors({ origin, credentials: true }),
    cookie(),
    express.json({ limit: "160kb" }),
    limit(240),
  );
  app.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      ((req.headers.origin && req.headers.origin !== origin) ||
        !req.is("application/json"))
    )
      return fail(403, "Invalid request origin or content type.");
    if (production)
      res.on("finish", () => console.log(req.method, req.path, res.statusCode));
    next();
  });
  app.get("/api/health", (_req, res) =>
    res
      .status(mongoose.connection.readyState === 1 ? 200 : 503)
      .json({ ok: mongoose.connection.readyState === 1 }),
  );
  app.use("/api/auth", auth);
  app.use("/api", protect, (req, _res, next) => {
    if (!req.person.onboardingCompleted)
      return fail(403, "Complete onboarding first.");
    next();
  });
  app.use("/api/arena", arena);
  app.use("/api", learning, community);
  app.use((_req, _res) => fail(404, "Route unavailable."));
  const errors: ErrorRequestHandler = (e, _req, res, _next) => {
    if (e instanceof ZodError) {
      res
        .status(400)
        .json({
          error: e.issues[0].path.join(".") + " " + e.issues[0].message,
        });
      return;
    }
    if (e.code === 11000) {
      res.status(409).json({ error: "This entry already exists." });
      return;
    }
    if (e.type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON." });
      return;
    }
    if (!e.status) console.error("Request failed:", e.name, e.code);
    res
      .status(e.status || 500)
      .json({
        error: e.status ? e.message : "Request failed. Please try again.",
      });
  };
  app.use(errors);
  return { app, server, io };
}
