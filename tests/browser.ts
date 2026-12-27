import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { connect, disconnect } from "../backend/src/db";
import express from "express";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
const origin = "http://127.0.0.1:5189";
process.env.APP_ORIGIN = origin;
process.env.NODE_ENV = "test";
delete process.env.GEMINI_API_KEY;
delete process.env.JUDGE0_URL;
const { createApp } = await import("../backend/src/server");
const { weekly } = await import("../backend/src/arena");
const { app, server, io } = createApp();
await connect(true);
await weekly();
const host = express();
host.use(express.static("frontend/dist"));
host.use((req, res, next) => {
  if (req.path.startsWith("/api/")) next();
  else res.sendFile(resolve("frontend/dist/index.html"));
});
host.use(app);
server.removeAllListeners("request");
server.on("request", (req, res) => {
  if (!req.url?.startsWith("/socket.io")) host(req, res);
  else io.engine.handleRequest(req, res);
});
await new Promise<void>((done) => server.listen(5189, "127.0.0.1", done));
const browser = await chromium.launch({
  // Keep Windows GPU and crash-report helpers from holding the test pipes open.
  args:
    process.platform === "win32"
      ? ["--disable-gpu", "--disable-crashpad-for-testing", "--disable-breakpad"]
      : [],
  executablePath:
    process.env.CHROME_PATH ||
    [
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
    ].find((p) => existsSync(p)),
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
await mkdir(".local", { recursive: true });
const errors: string[] = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e);
});
page.on("console", (m) => {
  if (m.type() === "error") console.log("console", m.text().slice(0, 250));
});
const shot = async (name: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: ".local/" + name + ".png" });
};
const click = async (name: string) =>
  page.getByRole("button", { name, exact: true }).first().click();
const see = async (text: string) =>
  page.getByText(text, { exact: true }).first().waitFor({ timeout: 8000 });
const navigate = async (path: string) => {
  await page.goto(origin + path);
  await page.waitForSelector("main");
};
page.setDefaultTimeout(8500);
try {
  await navigate("/");
  await see("Get Started");
  await shot("home");
  await click("Light mode");
  await shot("light");
  await click("Dark mode");
  await page.getByRole("button", { name: "Launch sorting visualizer" }).click();
  await click("Next step");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
  await page.setViewportSize({ width: 1370, height: 920 });
  await page.getByText("Get Started", { exact: true }).first().click();
  await page.locator("input[name=email]").fill("browser@example.com");
  await page.locator("input[name=password]").fill("test browser password");
  await click("Sign up");
  await click("Let's Get Started");
  await page.getByLabel("Display name").fill("Ada");
  await page.getByLabel("Education level").selectOption("Undergraduate");
  await click("Continue");
  await click("Intermediate");
  await click("Continue");
  await see("Which programming languages do you prefer?");
  await page.reload();
  await click("Java");
  await click("Python");
  await click("Continue");
  await click("Prepare for technical interviews");
  await click("Continue");
  await click("30 minutes");
  await click("Continue");
  await click("Graphs");
  await click("Continue");
  await click("Visual explanations");
  await click("Continue");
  await click("Start Learning");
  await see("Welcome, Ada");
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector(".stat")!).opacity === "1",
  );
  await shot("dashboard");
  await navigate("/app/learn");
  await click("Mark complete");
  await see("Completed");
  await navigate("/app/lab");
  await page.getByText(/^Step 1 \/ /).waitFor();
  await click("Next step");
  await shot("lab");
  await page.getByLabel("Family").selectOption("Graphs");
  await page.getByText(/Edit graph/).click();
  await click("Add vertex");
  await page.getByText(/7 vertices/).waitFor();
  await click("Next step");
  await click("Previous step");
  await navigate("/app/trace");
  await see("Execution timeline");
  await navigate("/app/practice/two-sum");
  await page.locator(".monaco-editor").first().waitFor();
  await shot("editor");
  await page.getByLabel("Language", { exact: true }).selectOption("Python");
  await page.waitForFunction(() =>
    document
      .querySelector(".monaco-editor .view-lines")
      ?.textContent?.includes("sys.stdin"),
  );
  await page.getByLabel("Language", { exact: true }).selectOption("Java");
  await click("Run");
  await page.getByText(/Judge0 is unavailable/).waitFor();
  await click("Notes");
  await page.getByLabel("Private notes").fill("Check for repeats");
  await click("Save note");
  await see("Private note saved");
  await navigate("/app/community");
  await page.locator("textarea").fill("How does the stack work?");
  await click("Post");
  await see("How does the stack work?");
  await navigate("/app/arena");
  await click("New contest");
  await page.getByLabel("Title").fill("Practice battle");
  await page.locator(".picker input").first().check();
  await page.getByText("Create contest · 1 selected").click();
  await see("Practice battle");
  await navigate("/app/mentor");
  await page.getByLabel("Ask the mentor").fill("Walk me through BFS.");
  await click("Send");
  await page.getByText(/Gemini is not configured/).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "",
    "learn",
    "practice",
    "practice/two-sum",
    "lab",
    "trace",
    "analytics",
    "profile",
    "prep",
    "arena",
    "community",
    "settings",
  ]) {
    await navigate("/app/" + path);
    await page.waitForSelector("main h1,main h2");
    await page.evaluate(() => document.fonts.ready);
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    console.log("Mobile", path, width);
    assert.ok(width <= 392, path + " overflows at " + width);
  }
  await click("Log out");
  await page.waitForURL(origin + "/");
  await page.goto(origin + "/app");
  await page.waitForURL(origin + "/login");
  assert.deepEqual(errors, []);
  console.log("Browser journey passed");
} catch (e) {
  await shot("failure");
  throw e;
} finally {
  await page.context().close();
  io.close();
  await disconnect();
  await browser.close();
}
