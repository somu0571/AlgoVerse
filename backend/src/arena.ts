import { Router } from "express";
import { z } from "zod";
import { Contest, Participant, Problem, Submission, User, Notice } from "./db";
import { account, fail, limit } from "./auth";
import type { Place } from "../../shared/src/index";
export const id = z.string().regex(/^[a-f0-9]{24}$/);
export const selection = z
  .array(z.string().max(60))
  .min(1)
  .max(12)
  .refine((v) => new Set(v).size === v.length);
export async function validateSet(problems: string[]) {
  if (
    (await Problem.countDocuments({
      slug: { $in: problems },
      archived: { $ne: true },
    })) !== problems.length
  )
    fail(400, "Choose available problems.");
}
type Round = InstanceType<typeof Contest>;
type Person = InstanceType<typeof User>;
export const institution = (u: Person) => account(u).prefs.institution;
function visible(u: Person) {
  return {
    $and: [
      { $or: [{ institution: null }, { institution: institution(u) }] },
      { $or: [{ kind: { $ne: "Virtual" as const } }, { owner: u._id }] },
    ],
  };
}
export function weekStart() {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.getTime();
}
export function challenge(slugs: string[], time: number, n = 1) {
  const start = Math.floor(time / 86400000);
  return slugs.slice(0, n).map((_, i) => slugs[(start + i) % slugs.length]);
}
export async function weekly() {
  const slugs = (
    await Problem.find({ archived: { $ne: true } })
      .sort({ slug: 1 })
      .select("slug")
      .lean()
  ).map((p) => p.slug);
  if (!slugs.length) return;
  for (const offset of [0, 1]) {
    const start = weekStart() + offset * 604800000;
    await Contest.updateOne(
      { key: "week" + start },
      {
        $setOnInsert: {
          name:
            "Weekly challenge · " + new Date(start).toISOString().slice(0, 10),
          kind: "Weekly",
          start: new Date(start),
          end: new Date(start + 604800000),
          problems: challenge(slugs, start, 3),
          rated: true,
        },
      },
      { upsert: true },
    );
  }
}
export async function standings(c: Round) {
  const players = await Participant.find({ contest: c._id }).populate<{
    user: Person;
  }>("user", "prefs rating");
  const entries = await Submission.find({ contest: c.id })
    .sort({ createdAt: 1 })
    .select("user slug status createdAt");
  const places: Place[] = players
    .filter((p) => p.user)
    .map((p) => {
      const solved: string[] = [],
        wrong: Record<string, number> = {};
      let penalty = 0;
      for (const sub of entries) {
        if (String(sub.user) !== p.user.id || solved.includes(sub.slug))
          continue;
        if (sub.status === "Accepted") {
          solved.push(sub.slug);
          penalty +=
            Math.floor((sub.createdAt.getTime() - c.start.getTime()) / 1000) +
            (wrong[sub.slug] || 0) * 1200;
        } else wrong[sub.slug] = (wrong[sub.slug] || 0) + 1;
      }
      return {
        user: p.user.id,
        name: account(p.user).prefs.displayName,
        points: solved.length,
        penalty,
        solved,
        rank: 0,
        previous: p.previous ?? p.user.rating,
        rating: p.rating ?? undefined,
      };
    });
  places.sort((a, b) => b.points - a.points || a.penalty - b.penalty);
  places.forEach((p, i) => {
    const prev = places[i - 1];
    p.rank =
      prev && prev.points === p.points && prev.penalty === p.penalty
        ? prev.rank
        : i + 1;
  });
  return places;
}
export function change(a: Place, all: Place[]) {
  const others = all.filter((b) => a.user !== b.user);
  if (!others.length) return 0;
  return Math.round(
    (32 *
      others.reduce(
        (sum, b) =>
          sum +
          (a.rank < b.rank ? 1 : a.rank === b.rank ? 0.5 : 0) -
          1 / (1 + 10 ** ((b.previous! - a.previous!) / 400)),
        0,
      )) /
      others.length,
  );
}
let settling = false;
export async function settle() {
  if (settling) return;
  settling = true;
  try {
    const rounds = await Contest.find({
      rated: true,
      end: { $lt: new Date(Date.now() - 100000) },
    }).sort({ end: 1 });
    for (const c of rounds) {
      if (!(await Participant.exists({ contest: c.id, rank: null }))) continue;
      const board = await standings(c);
      for (const p of board) {
        const rating = p.previous! + change(p, board);
        const claimed = await Participant.findOneAndUpdate(
          { contest: c.id, user: p.user, rank: null },
          { rank: p.rank, previous: p.previous, rating },
        );
        if (claimed) {
          await User.updateOne(
            { _id: p.user },
            { $inc: { rating: rating - p.previous! } },
          );
          await Notice.create({
            user: p.user,
            body: c.name + " · Rank #" + p.rank + " · Rating " + rating,
            url: "/app/arena",
          });
        }
      }
    }
  } finally {
    settling = false;
  }
}
export async function validateEntry(u: Person, contest: string, slug: string) {
  const c = await Contest.findOne({ _id: id.parse(contest), ...visible(u) });
  if (
    !c ||
    !c.problems.includes(slug) ||
    c.start > new Date() ||
    c.end <= new Date() ||
    !(await Participant.exists({ user: u.id, contest }))
  )
    fail(403, "Join an active contest to submit.");
}
export const arena = Router();
arena.get("/", async (req, res) => {
  const filter = visible(req.person);
  const [upcoming, past] = await Promise.all([
    Contest.find({ ...filter, start: { $gt: new Date() } })
      .sort({ start: 1 })
      .limit(30),
    Contest.find({ ...filter, start: { $lte: new Date() } })
      .sort({ end: -1 })
      .limit(80),
  ]);
  const rounds = [...past, ...upcoming];
  const entries = await Participant.find({
    contest: { $in: rounds.map((c) => c.id) },
  }).lean();
  res.json(
    rounds.map((c) => {
      const members = entries.filter((p) => String(p.contest) === c.id);
      return {
        _id: c.id,
        name: c.name,
        kind: c.kind,
        start: c.start,
        end: c.end,
        own: String(c.owner) === req.person.id,
        problems: c.start <= new Date() ? c.problems : [],
        joined: members.some((p) => String(p.user) === req.person.id),
        participants: members.length,
      };
    }),
  );
});
arena.post("/", limit(8), async (req, res) => {
  const { kind, name, problems, minutes, start } = z
    .object({
      kind: z.enum(["Virtual", "Battle", "Class", "Open"]),
      name: z.string().trim().min(2).max(80),
      problems: selection,
      minutes: z.number().int().min(5).max(300),
      start: z.coerce.date().optional(),
    })
    .parse(req.body);
  const u = req.person;
  if (
    (kind === "Open" && u.role !== "admin") ||
    (kind === "Class" &&
      (!institution(u) || !["admin", "educator"].includes(u.role)))
  )
    return fail(403, "Insufficient privileges.");
  await validateSet(problems);
  const begin = new Date(Math.max(Date.now(), start?.getTime() || 0));
  const c = await Contest.create({
    owner: u.id,
    name,
    problems,
    kind,
    start: begin,
    end: new Date(+begin + minutes * 60000),
    institution: kind === "Class" ? institution(u) : undefined,
    rated: kind === "Open",
  });
  if (kind === "Virtual" || kind === "Battle")
    await Participant.create({ contest: c.id, user: u.id });
  req.app.get("io").emit("arena");
  res.json({ id: c.id });
});
arena.post("/:id/join", async (req, res) => {
  const c = await Contest.findOne({
    _id: id.parse(req.params.id),
    ...visible(req.person),
  });
  if (!c || c.end <= new Date() || c.kind === "Virtual")
    return fail(400, "This contest is closed.");
  if (c.kind === "Battle") {
    const claimed = await Contest.findOneAndUpdate(
      { _id: c.id, key: null, owner: { $ne: req.person.id } },
      { key: "battle" + c.id },
    );
    if (!claimed) return fail(409, "This battle already has two players.");
  }
  await Participant.create({ contest: c.id, user: req.person.id });
  req.app.get("io").emit("arena");
  res.json({});
});
arena.get("/:id", async (req, res) => {
  const c = await Contest.findOne({
    _id: id.parse(req.params.id),
    ...visible(req.person),
  });
  if (!c) return fail(404, "Contest unavailable.");
  res.json(await standings(c));
});
arena.delete("/:id", async (req, res) => {
  if (req.person.role !== "admin") return fail(403, "Administrator required.");
  const c = await Contest.findOneAndDelete({
    _id: id.parse(req.params.id),
    start: { $gt: new Date() },
    kind: { $ne: "Weekly" },
  });
  if (!c) return fail(400, "Only upcoming custom events can be cancelled.");
  await Participant.deleteMany({ contest: c.id });
  req.app.get("io").emit("arena");
  res.json({});
});
