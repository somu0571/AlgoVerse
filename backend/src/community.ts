import { Router } from "express";
import { z } from "zod";
import {
  User,
  Submission,
  Participant,
  Notice,
  Group,
  Post,
  Report,
  Problem,
  Lesson,
  Assignment,
  Contest,
  Session,
} from "./db";
import { id, institution, selection, validateSet } from "./arena";
import { account, fail, requireRole, limit } from "./auth";
import { game } from "./learning";
import { problemSchema, topics } from "../../shared/src/index";
export const community = Router();
const name = z.string().trim().min(2).max(80);
async function summary(u: InstanceType<typeof User>) {
  const [solves, events] = await Promise.all([
    Submission.distinct("slug", { user: u.id, status: "Accepted" }),
    Participant.countDocuments({ user: u.id, rank: { $exists: true } }),
  ]);
  return game(u, solves.length, events);
}
community.get("/people/:id", async (req, res) => {
  const person = await User.findOne({
    _id: id.parse(req.params.id),
    disabled: { $ne: true },
    onboardingCompleted: true,
  });
  if (!person) return fail(404, "Profile unavailable.");
  res.json({
    ...(await summary(person)),
    following: req.person.following.some((p) => String(p) === person.id),
  });
});
community.post("/follow", async (req, res) => {
  const person = id.parse(req.body.id);
  if (
    person === req.person.id ||
    !(await User.exists({ _id: person, onboardingCompleted: true }))
  )
    return fail(400, "Choose another learner.");
  const add = z.boolean().parse(req.body.follow);
  const result = await User.updateOne(
    { _id: req.person.id },
    add
      ? { $addToSet: { following: person } }
      : { $pull: { following: person } },
  );
  if (add && result.modifiedCount)
    await Notice.create({
      user: person,
      body: account(req.person).prefs.displayName + " followed you.",
      url: "/app/people/" + req.person.id,
    });
  res.json({});
});
community.post("/read", async (req, res) => {
  await Notice.updateMany({ user: req.person.id }, { read: true });
  res.json({});
});
community.get("/groups", async (req, res) => {
  const groups = await Group.find().sort({ createdAt: -1 }).limit(100);
  res.json(
    groups.map((g) => ({
      name: g.name,
      id: g.id,
      count: g.members.length,
      joined: g.members.some((m) => String(m) === req.person.id),
    })),
  );
});
community.post("/groups", limit(8), async (req, res) => {
  if (req.body.id)
    await Group.updateOne(
      { _id: id.parse(req.body.id) },
      req.body.leave
        ? { $pull: { members: req.person._id } }
        : { $addToSet: { members: req.person._id } },
    );
  else
    await Group.create({
      name: name.parse(req.body.name),
      members: [req.person.id],
    });
  res.json({});
});
community.get("/posts", async (req, res) => {
  const group = req.query.group ? id.parse(req.query.group) : null;
  if (group && !(await Group.exists({ _id: group, members: req.person._id })))
    return fail(403, "Join this group to read its posts.");
  const page = z.coerce
    .number()
    .int()
    .positive()
    .max(10000)
    .parse(req.query.page || 1);
  const filter = { group, removed: { $ne: true } };
  const roots = await Post.find({
    ...filter,
    parent: null,
    ...(req.query.following === "true"
      ? { author: { $in: req.person.following } }
      : {}),
  })
    .sort({ createdAt: -1 })
    .skip((page - 1) * 15)
    .limit(15);
  const children = await Post.find({
    ...filter,
    parent: { $in: roots.map((p) => p.id) },
  })
    .sort({ createdAt: 1 })
    .limit(500);
  const posts = [...roots, ...children];
  const people = await User.find({ _id: { $in: posts.map((p) => p.author) } });
  const names = new Map(
    people.map((p) => [p.id, account(p).prefs.displayName]),
  );
  res.json(
    posts.map((p) => ({ ...p.toObject(), name: names.get(String(p.author)) })),
  );
});
community.post("/posts", limit(10), async (req, res) => {
  const data = z
    .object({
      kind: z.enum(["Discussion", "Solution", "Challenge", "Reply"]),
      group: id.optional(),
      parent: id.optional(),
      problem: z.string().max(60).optional(),
      body: z.string().trim().min(1).max(6000),
    })
    .parse(req.body);
  if (
    data.group &&
    !(await Group.exists({ _id: data.group, members: req.person._id }))
  )
    return fail(403, "Join the study group first.");
  if (data.problem) await validateSet([data.problem]);
  if (data.parent) {
    const root = await Post.findOne({
      _id: data.parent,
      group: data.group || null,
      parent: null,
      removed: { $ne: true },
    });
    if (!root) return fail(404, "Discussion unavailable.");
    if (String(root.author) !== req.person.id)
      await Notice.create({
        user: root.author,
        body: account(req.person).prefs.displayName + " replied to your post.",
        url: "/app/community" + (data.group ? "?group=" + data.group : ""),
      });
  }
  await Post.create({ ...data, author: req.person.id });
  res.json({});
});
community.post("/report", limit(6), async (req, res) => {
  const post = await Post.findById(id.parse(req.body.post));
  if (
    !post ||
    (post.group &&
      !(await Group.exists({ _id: post.group, members: req.person._id })))
  )
    return fail(404, "Post unavailable.");
  await Report.create({
    user: req.person.id,
    post: post.id,
    reason: name.parse(req.body.reason),
  });
  res.json({});
});
community.delete("/posts/:id", async (req, res) => {
  await Post.updateOne(
    {
      _id: id.parse(req.params.id),
      ...(req.person.role === "admin" ? {} : { author: req.person.id }),
    },
    { removed: true },
  );
  res.json({});
});
community.get("/teachers", async (req, res) => {
  const school = institution(req.person);
  const list = school
    ? await User.find({
        role: "educator",
        "prefs.institution": school,
        disabled: { $ne: true },
      })
    : [];
  res.json(
    list.map((u) => ({
      id: u.id,
      name: account(u).prefs.displayName,
      shared: req.person.teachers.some((t) => String(t) === u.id),
    })),
  );
});
community.post("/teachers", async (req, res) => {
  const teacher = id.parse(req.body.id);
  if (
    !institution(req.person) ||
    !(await User.exists({
      _id: teacher,
      role: "educator",
      "prefs.institution": institution(req.person),
    }))
  )
    return fail(403, "Educator outside your institution.");
  await User.updateOne(
    { _id: req.person.id },
    req.body.share
      ? { $addToSet: { teachers: teacher } }
      : { $pull: { teachers: teacher } },
  );
  res.json({});
});
community.use("/class", requireRole("educator", "admin"));
community.get("/class", async (req, res) => {
  const learners = await User.find({
    teachers: req.person._id,
    "prefs.institution": institution(req.person),
    role: "student",
  }).limit(100);
  res.json(
    await Promise.all(
      learners.map(async (u) => ({
        ...(await summary(u)),
        completed: u.completed,
        solves: await Submission.distinct("slug", {
          user: u.id,
          status: "Accepted",
        }),
      })),
    ),
  );
});
community.post("/class", async (req, res) => {
  const school = institution(req.person);
  if (!school) return fail(400, "Set an institution first.");
  const data = z
    .object({ name, problems: selection, due: z.coerce.date().min(new Date()) })
    .parse(req.body);
  await validateSet(data.problems);
  await Assignment.create({
    ...data,
    institution: school,
    user: req.person.id,
  });
  res.json({});
});
community.use("/admin", requireRole("admin"));
community.get("/admin", async (req, res) => {
  const page = z.coerce
    .number()
    .int()
    .positive()
    .parse(req.query.page || 1);
  const [users, problems, reports, students, submissions, events] =
    await Promise.all([
      User.find()
        .select("email role disabled")
        .sort({ createdAt: -1 })
        .skip((page - 1) * 30)
        .limit(30),
      Problem.find().lean(),
      Report.find({ resolved: { $ne: true } })
        .populate("post")
        .limit(100),
      User.countDocuments(),
      Submission.countDocuments(),
      Contest.countDocuments(),
    ]);
  res.json({ users, problems, reports, students, submissions, events });
});
community.post("/admin/user", async (req, res) => {
  const data = z
    .object({
      id,
      role: z.enum(["admin", "educator", "student"]),
      disabled: z.boolean(),
    })
    .parse(req.body);
  if (data.id === req.person.id)
    return fail(400, "You cannot change your own role.");
  await User.updateOne(
    { _id: data.id },
    { role: data.role, disabled: data.disabled },
  );
  await Session.deleteMany({ user: data.id });
  res.json({});
});
community.post("/admin/problem", async (req, res) => {
  const p = problemSchema.parse(req.body);
  await Problem.updateOne(
    { slug: p.slug },
    { $set: { ...p, archived: false } },
    { upsert: true, runValidators: true },
  );
  res.json({});
});
community.post("/admin/archive", async (req, res) => {
  const slug = z.string().parse(req.body.slug);
  if (
    (await Contest.exists({ end: { $gt: new Date() }, problems: slug })) ||
    (await Assignment.exists({ due: { $gt: new Date() }, problems: slug }))
  )
    return fail(409, "An active event or assignment uses this problem.");
  await Problem.updateOne({ slug }, { archived: true });
  res.json({});
});
community.post("/admin/lesson", async (req, res) => {
  const { topic, concept, code } = z
    .object({
      topic: z.enum(topics),
      concept: z.string().min(10).max(10000),
      code: z.string().min(1).max(4000),
    })
    .parse(req.body);
  await Lesson.updateOne({ topic }, { concept, code });
  res.json({});
});
community.post("/admin/report", async (req, res) => {
  const report = await Report.findByIdAndUpdate(id.parse(req.body.id), {
    resolved: true,
  });
  if (report && req.body.remove)
    await Post.updateOne({ _id: report.post }, { removed: true });
  res.json({});
});
