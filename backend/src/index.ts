import "dotenv/config";
import { connect, disconnect, User } from "./db";
import { settle, weekly } from "./arena";
import { createApp } from "./server";
await connect();
if (process.argv[2] === "promote") {
  if (!process.argv[3]?.includes("@"))
    throw Error("Supply the registered email to promote.");
  const u = await User.findOneAndUpdate(
    { email: process.argv[3]?.toLowerCase(), onboardingCompleted: true },
    { role: "admin" },
  );
  if (!u) throw Error("No completed account with that email.");
  console.log("Administrator granted to", u.email);
  await disconnect();
} else {
  await weekly();
  const { server, io } = createApp();
  const timer = setInterval(() => {
    void settle().catch(console.error);
    void weekly().catch(console.error);
  }, 60000);
  server.listen(
    Number(process.env.PORT || 4000),
    process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
    () =>
      console.log("AlgoVerse API listening on " + (process.env.PORT || 4000)),
  );
  async function close() {
    clearInterval(timer);
    io.close();
    await disconnect();
  }
  process.on("SIGTERM", close);
  process.on("SIGINT", close);
}
