import mongoose, { Schema, model } from "mongoose";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { emptyPrefs, languages, topics } from "../../shared/src/index";
import { createClient } from "redis";
import { seed } from "./seed";
const required = { type: String, required: true };
const unique = { ...required, unique: true };
const ref = (target: string) => ({
  type: Schema.Types.ObjectId,
  ref: target,
  required: true,
});
const user = ref("User");
const base = { timestamps: true } as const;
const prefs = Object.fromEntries(
  Object.entries(emptyPrefs).map(([k, v]) => [
    k,
    { type: Array.isArray(v) ? [String] : String, default: v },
  ]),
);
export const User = model(
  "User",
  new Schema(
    {
      email: unique,
      password: String,
      google: String,
      verified: { type: Boolean, default: false },
      disabled: Boolean,
      role: {
        type: String,
        enum: ["admin", "educator", "student"],
        default: "student",
      },
      prefs: {
        type: new Schema(prefs, { _id: false }),
        default: () => ({ ...emptyPrefs }),
      },
      onboardingCompleted: { type: Boolean, default: false },
      onboardingStep: { type: Number, min: 0, max: 8, default: 0 },
      rating: { type: Number, default: 1200, index: true },
      teachers: [{ type: Schema.Types.ObjectId, ref: "User" }],
      completed: [String],
      bookmarks: [String],
      notes: { type: Map, of: String, default: {} },
      following: [{ type: Schema.Types.ObjectId, ref: "User" }],
      study: { type: Map, of: Number, default: {} },
      lastStudy: Date,
    },
    base,
  ).index({ "prefs.institution": 1, rating: -1 }),
);
export const Session = model(
  "Session",
  new Schema(
    { user, token: unique, expires: { type: Date, expires: 0 } },
    base,
  ).index({ user: 1 }),
);
export const Ticket = model(
  "Ticket",
  new Schema(
    {
      user,
      token: unique,
      kind: required,
      expires: { type: Date, expires: 0 },
    },
    base,
  ),
);
export const Lesson = model(
  "Lesson",
  new Schema(
    {
      topic: unique,
      concept: required,
      prerequisite: String,
      code: required,
      algorithm: required,
      order: Number,
    },
    base,
  ),
);
export const Problem = model(
  "Problem",
  new Schema(
    {
      slug: unique,
      title: required,
      topic: { ...required, enum: topics },
      difficulty: { ...required, enum: ["Easy", "Medium", "Hard"] },
      companies: [String],
      statement: required,
      constraints: required,
      hints: [String],
      editorial: required,
      tests: [{ _id: false, input: String, output: String, hidden: Boolean }],
      archived: Boolean,
    },
    base,
  ).index({ topic: 1, difficulty: 1 }),
);
export const Submission = model(
  "Submission",
  new Schema(
    {
      user,
      slug: required,
      code: { ...required, select: false },
      language: { ...required, enum: languages },
      status: required,
      time: Number,
      memory: Number,
      tests: [
        {
          _id: false,
          input: String,
          expected: String,
          output: String,
          error: String,
          status: String,
          hidden: Boolean,
        },
      ],
      contest: { type: Schema.Types.ObjectId, ref: "Contest" },
    },
    base,
  )
    .index({ user: 1, createdAt: -1 })
    .index({ slug: 1, status: 1 })
    .index({ contest: 1, user: 1 }),
);
export const Contest = model(
  "Contest",
  new Schema(
    {
      name: required,
      start: { type: Date, required: true },
      end: { type: Date, required: true },
      kind: {
        ...required,
        enum: ["Weekly", "Battle", "Virtual", "Open", "Class"],
      },
      owner: Schema.Types.ObjectId,
      problems: [String],
      institution: String,
      rated: { type: Boolean, default: false },
      key: { type: String, unique: true, sparse: true },
    },
    base,
  ).index({ end: -1 }),
);
export const Participant = model(
  "Participant",
  new Schema(
    {
      contest: ref("Contest"),
      user,
      previous: Number,
      rating: Number,
      rank: Number,
    },
    base,
  )
    .index({ contest: 1, user: 1 }, { unique: true })
    .index({ user: 1, updatedAt: -1 }),
);
export const Post = model(
  "Post",
  new Schema(
    {
      author: user,
      kind: required,
      body: required,
      problem: String,
      parent: { type: Schema.Types.ObjectId, ref: "Post" },
      group: { type: Schema.Types.ObjectId, ref: "Group" },
      removed: Boolean,
    },
    base,
  )
    .index({ group: 1, createdAt: -1 })
    .index({ parent: 1 }),
);
export const Group = model(
  "Group",
  new Schema(
    { name: unique, members: [{ type: Schema.Types.ObjectId, ref: "User" }] },
    base,
  ),
);
export const Report = model(
  "Report",
  new Schema(
    { user, post: ref("Post"), reason: required, resolved: Boolean },
    base,
  ).index({ user: 1, post: 1 }, { unique: true }),
);
export const Notice = model(
  "Notice",
  new Schema(
    {
      user,
      body: required,
      url: required,
      read: { type: Boolean, default: false },
    },
    base,
  ).index({ user: 1, createdAt: -1 }),
);
export const Chat = model(
  "Chat",
  new Schema(
    { user, thread: required, question: required, answer: required },
    base,
  ).index({ user: 1, thread: 1, createdAt: -1 }),
);
export const Assignment = model(
  "Assignment",
  new Schema(
    {
      user,
      institution: required,
      name: required,
      problems: [String],
      due: { type: Date, required: true },
    },
    base,
  ).index({ institution: 1, due: 1 }),
);
let local: import("mongodb-memory-server-core").MongoMemoryServer | undefined;
export let cache: ReturnType<typeof createClient> | undefined;
export async function connect(test = false) {
  let url = test ? "" : process.env.MONGODB_URI;
  if (!url) {
    if (!test && process.env.NODE_ENV === "production")
      throw Error("MONGODB_URI required");
    const { MongoMemoryServer } = await import("mongodb-memory-server-core");
    const dbPath = process.cwd() + "/.local/database";
    const installed =
      process.env.ProgramFiles + "/MongoDB/Server/8.3/bin/mongod.exe";
    const systemBinary =
      process.env.MONGOMS_SYSTEM_BINARY ||
      (process.platform === "win32" && existsSync(installed)
        ? installed
        : undefined);
    if (!test) await mkdir(dbPath, { recursive: true });
    local = await MongoMemoryServer.create({
      binary: systemBinary ? { systemBinary } : {},
      instance: {
        dbName: test ? "test" : "algoverse",
        ...(test ? {} : { dbPath }),
      },
    });
    url = local.getUri(test ? "test" : "algoverse");
  }
  await mongoose.connect(url);
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  if (!test && process.env.REDIS_URL) {
    cache = createClient({
      url: process.env.REDIS_URL,
      socket: { reconnectStrategy: (retries) => (retries > 3 ? false : 500) },
    });
    cache.on("error", () => console.warn("Redis unavailable"));
    await cache.connect().catch(() => {
      cache = undefined;
    });
  }
  await seed();
}
export async function disconnect() {
  if (cache?.isOpen) await cache.quit();
  await mongoose.disconnect();
  await local?.stop();
}
