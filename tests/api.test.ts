import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  connect,
  disconnect,
  User,
  Ticket,
  Participant,
  Contest,
  Submission,
} from "../backend/src/db";
import { createApp } from "../backend/src/server";
import { weekly, settle } from "../backend/src/arena";
import { emptyPrefs, fields, options } from "../shared/src";
import { createHash } from "node:crypto";
import { seed } from "../backend/src/seed";
import { classify } from "../judge-service/src/judge";
test("accounts, progress, isolated judging, contests and permission boundaries", async (t) => {
  process.env.NODE_ENV = "test";
  await connect(true);
  const { server, io } = createApp();
  const judge = createServer(async (req, res) => {
    if (req.method === "POST") {
      let body = "";
      for await (const part of req) body += part;
      const data = JSON.parse(body);
      assert.equal(data.enable_network, false);
      assert.equal(data.cpu_time_limit, 2);
      const sum = Buffer.from(data.stdin, "base64")
        .toString()
        .trim()
        .split(" ")
        .map(Number)
        .reduce((a, b) => a + b, 0);
      res.end(JSON.stringify({ token: String(sum) }));
    } else {
      const sum = req.url!.split("?")[0].split("/").pop()!;
      res.end(
        JSON.stringify({
          status: { id: 3 },
          time: "0.01",
          memory: 100,
          stdout: Buffer.from(sum).toString("base64"),
        }),
      );
    }
  });
  t.after(async () => {
    io.close();
    judge.close();
    await disconnect();
  });
  await seed();
  await weekly();
  await Promise.all(
    [server, judge].map(
      (s) => new Promise<void>((resolve) => s.listen(0, "127.0.0.1", resolve)),
    ),
  );
  const url = (s: typeof judge) =>
    "http://127.0.0.1:" + (s.address() as AddressInfo).port;
  function client() {
    let cookie = "";
    return async (
      path: string,
      body?: object,
      status = 200,
      method = body ? "POST" : "GET",
    ) => {
      const r = await fetch(url(server) + "/api/" + path, {
        method,
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (r.headers.get("set-cookie"))
        cookie = r.headers.get("set-cookie")!.split(";")[0];
      const data = r.headers.get("content-type")?.includes("ndjson")
        ? await r.text()
        : await r.json();
      assert.equal(
        r.status,
        status,
        path + " " + JSON.stringify(data).slice(0, 300),
      );
      return data;
    };
  }
  const call = client(),
    other = client();
  await call("home", undefined, 401);
  const creds = { email: "test@example.com", password: "secure example" };
  const me = await call("auth/signup", creds, 201);
  assert.equal(me.onboardingCompleted, false);
  assert.ok(!me.password);
  await call("home", undefined, 403);
  await call(
    "auth/profile",
    { prefs: emptyPrefs, step: 8, finish: true },
    400,
    "PUT",
  );
  const prefs = {
    ...emptyPrefs,
    displayName: "Tester",
    institution: "Institute",
    ...Object.fromEntries(
      fields.map((f) => [
        f,
        Array.isArray(emptyPrefs[f]) ? [options[f][0]] : options[f][0],
      ]),
    ),
  };
  await call("auth/profile", { prefs, step: 4 }, 200, "PUT");
  await call("auth/logout", {});
  await call("home", undefined, 401);
  assert.equal((await call("auth/login", creds)).onboardingStep, 4);
  await call("auth/profile", { prefs, step: 8, finish: true }, 200, "PUT");
  const h = await call("home");
  assert.equal(h.lessons.length, 23);
  assert.equal(h.problems.length, 27);
  assert.equal(h.attempts, 0);
  assert.equal(
    h.problems.find((q: { slug: string }) => q.slug === "running-total").tests
      .length,
    2,
  );
  await call("admin", undefined, 403);
  await call("class", undefined, 403);
  await call("lesson", { topic: "Trees" });
  await call("save", { slug: "running-total", note: "My private note" });
  await call("save", { slug: "running-total", bookmark: true });
  const data = {
    slug: "running-total",
    language: "Python" as const,
    code: "never evaluated",
    submit: true,
  };
  delete process.env.JUDGE0_URL;
  await call("judge", data, 503);
  process.env.JUDGE0_URL = url(judge);
  const run = await call("judge", { ...data, submit: false, custom: "2 5" });
  assert.equal(run.tests[0].output, "7");
  assert.equal((await call("history")).length, 0);
  const contest = (
    await call("arena", {
      name: "My contest",
      kind: "Virtual",
      problems: [data.slug],
      minutes: 10,
    })
  ).id;
  const result = await call("judge", { ...data, contest });
  assert.equal(result.status, "Accepted");
  assert.deepEqual(result.tests[2], { status: "Accepted", hidden: true });
  assert.equal((await call("arena/" + contest))[0].points, 1);
  const after = await call("home");
  assert.equal(after.solved.length, 1);
  assert.deepEqual(after.bookmarks, [data.slug]);
  assert.deepEqual(after.completed, ["Trees"]);
  assert.equal(after.notes[data.slug], "My private note");
  const edu = await other(
    "auth/signup",
    { ...creds, email: "teacher@example.com" },
    201,
  );
  await other("auth/profile", { prefs, step: 8, finish: true }, 200, "PUT");
  await User.updateOne({ _id: edu.id }, { role: "educator" });
  assert.deepEqual(await other("history"), []);
  assert.deepEqual(await other("class"), []);
  await call("teachers", { id: edu.id, share: true });
  assert.equal((await other("class"))[0].solved, 1);
  await other("class", {
    name: "Week 1",
    due: new Date(Date.now() + 3600000),
    problems: [data.slug],
  });
  assert.equal((await call("home")).assignments.length, 1);
  await other("admin", undefined, 403);
  await call("groups", { name: "Tree study" });
  const { id } = (await call("groups"))[0];
  await call("posts", { body: "Question", kind: "Discussion", group: id });
  await other("posts?group=" + id, undefined, 403);
  await other("groups", { id });
  assert.equal((await other("posts?group=" + id))[0].body, "Question");
  await User.updateOne({ _id: edu.id }, { role: "admin" });
  assert.equal((await other("admin")).students, 2);
  assert.ok(await Ticket.exists({ user: me.id }));
  const originalFetch = global.fetch;
  process.env.GEMINI_API_KEY = "test-only";
  let request = "";
  global.fetch = async (input, init) => {
    if (!String(input).startsWith("https://generativelanguage.googleapis.com/"))
      return originalFetch(input, init);
    request = String(init?.body);
    return new Response(
      'data: {"candidates":[{"content":{"parts":[{"text":"Think "}]}}]}\n\ndata: {"candidates":[{"content":{"parts":[{"text":"stepwise."}]}}]}\n\n',
    );
  };
  try {
    const body = {
      question: "Help me learn",
      room: "running-total",
      mode: "Beginner",
    };
    await call("mentor", body, 200, "POST");
    assert.ok(request.includes("Read a line of space-separated"));
    assert.ok(!request.includes("My private note"));
    assert.equal(
      (await call("mentor?thread=running-total"))[0].answer,
      "Think stepwise.",
    );
    assert.deepEqual(await other("mentor?thread=running-total"), []);
  } finally {
    global.fetch = originalFetch;
    delete process.env.GEMINI_API_KEY;
  }
  const round = await Contest.create({
    kind: "Open",
    name: "Rated",
    rated: true,
    start: new Date(Date.now() - 600000),
    end: new Date(Date.now() - 150000),
    problems: [data.slug],
  });
  await Participant.create([
    { contest: round.id, user: me.id },
    { contest: round.id, user: edu.id },
  ]);
  await Submission.create({
    ...data,
    user: me.id,
    contest: round.id,
    status: "Accepted",
  });
  await settle();
  await settle();
  assert.equal((await call("home")).profile.rating, 1216);
  assert.equal((await other("home")).profile.rating, 1184);
  const token = "a".repeat(64);
  await Ticket.create({
    user: me.id,
    token: createHash("sha256").update(token).digest("hex"),
    kind: "verify",
    expires: new Date(Date.now() + 30000),
  });
  await call("auth/verify", { token });
  assert.equal((await call("auth/me")).user.verified, true);
  await call("auth/verify", { token }, 400);
  const expired = "c".repeat(64);
  await Ticket.create({
    user: me.id,
    token: createHash("sha256").update(expired).digest("hex"),
    kind: "reset",
    expires: new Date(Date.now() - 100),
  });
  await call("auth/reset", { token: expired, password: "fresh password" }, 400);
  await Ticket.create({
    user: me.id,
    token: createHash("sha256").update(token).digest("hex"),
    kind: "reset",
    expires: new Date(Date.now() + 30000),
  });
  await call("auth/reset", { token, password: "fresh password" });
  await call("home", undefined, 401);
  await call("auth/login", creds, 401);
  await call("auth/login", { ...creds, password: "fresh password" });
});
test("judge error classification", () => {
  const stub = (id: number, err = "") =>
    classify({
      status: { id, description: "" },
      stderr: Buffer.from(err).toString("base64"),
      memory: 1,
      time: "0",
    });
  assert.equal(stub(5), "Time Limit Exceeded");
  assert.equal(stub(6), "Compilation Error");
  assert.equal(stub(11), "Runtime Error");
  assert.equal(stub(11, "MemoryError"), "Memory Limit Exceeded");
});
