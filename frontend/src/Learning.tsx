import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Bookmark,
  Flame,
  BookOpen,
  Trophy,
  Target,
  CalendarClock,
  ChartSpline,
  Star,
  BrainCircuit,
  Check,
} from "lucide-react";
import {
  AreaChart,
  ResponsiveContainer,
  YAxis,
  XAxis,
  Tooltip,
  Area,
  BarChart,
  Bar,
} from "recharts";
import { motion } from "framer-motion";
import {
  Avatar,
  useStudy,
  Title,
  Empty,
  Meter,
  api,
  useAction,
  Select,
  Tabs,
  dateText,
} from "./ui";
import {
  minutes,
  defaultLang,
  level,
  topics,
  recommendations,
  weakTopics,
  type Problem,
} from "../../shared/src";
const to = (slug: string) => "/app/practice/" + slug;
export function ProblemList({
  list,
  event,
}: {
  list: Problem[];
  event?: string;
}) {
  const { h, refresh } = useStudy(),
    { act } = useAction();
  return (
    <div className="problemList">
      {list.length ? (
        list.map((q) => {
          const marked = h.bookmarks.includes(q.slug),
            solved = h.solved.includes(q.slug);
          return (
            <div className="row" key={q.slug}>
              <button
                className="icon"
                aria-label={"Bookmark " + q.title}
                aria-pressed={marked}
                onClick={() =>
                  act(async () => {
                    await api("save", { slug: q.slug, bookmark: !marked });
                    await refresh();
                  })
                }
              >
                <Bookmark
                  fill={marked ? "currentColor" : "none"}
                  className={marked ? "purple" : ""}
                />
              </button>
              <Link
                className="between grow"
                to={to(q.slug) + (event ? "?contest=" + event : "")}
              >
                <div>
                  <b>{q.title}</b>
                  {solved && <Check size={16} className="green inline ml-2" />}
                  <small className="block">
                    {q.topic}{" "}
                    {q.attempts
                      ? "· " +
                        Math.round((q.accepted! * 100) / q.attempts) +
                        "% accepted"
                      : ""}
                  </small>
                </div>
                <span className={"pill " + q.difficulty}>{q.difficulty}</span>
              </Link>
            </div>
          );
        })
      ) : (
        <Empty>No matching problems</Empty>
      )}
    </div>
  );
}
function Stats() {
  const { h } = useStudy();
  const values = [
    ["Solved", h.solved.length, Target],
    ["Day streak", h.streak, Flame],
    [
      "Acceptance",
      h.attempts ? Math.round((h.accepted * 100) / h.attempts) + "%" : "—",
      CheckCircle2,
    ],
    ["Rating", h.profile.rating, Trophy],
  ] as const;
  return (
    <div className="grid4">
      {values.map(([label, value, Icon], i) => (
        <motion.div
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="card stat"
          key={label}
        >
          <div className="between">
            <small>{label}</small>
            <Icon className="purple" size={19} />
          </div>
          <h1>{value}</h1>
        </motion.div>
      ))}
    </div>
  );
}
function Calendar() {
  const { h } = useStudy(),
    [focus, set] = useState("");
  const dates = Array.from({ length: 140 }, (_, i) =>
    new Date(Date.now() - (139 - i) * 86400000).toISOString().slice(0, 10),
  );
  return (
    <div className="card stack">
      <h2>Submission calendar</h2>
      <div className="calendar">
        {dates.map((date) => {
          const count = h.calendar[date] || 0;
          const label = date + " · " + count + " submissions";
          return (
            <button
              key={date}
              style={{
                background: count ? "var(--tint)" : "var(--raised)",
                opacity: count ? Math.min(0.35 + count * 0.16, 1) : 1,
              }}
              title={label}
              aria-label={label}
              onMouseEnter={() => set(label)}
              onFocus={() => set(label)}
              onClick={() => set(label)}
            />
          );
        })}
      </div>
      <small>{focus || "20 weeks · Select a day to see activity"}</small>
    </div>
  );
}
function Submissions() {
  const { h } = useStudy();
  return (
    <div className="card stack">
      <h2>Recent submissions</h2>
      {h.submissions.length ? (
        h.submissions.slice(0, 6).map((s) => (
          <Link
            key={s._id}
            to={to(s.slug) + "?tab=History"}
            className="between wrap"
          >
            <div>
              {h.problems.find((q) => q.slug === s.slug)?.title || s.slug}
              <small className="block">
                {s.language} · {dateText(s.createdAt)}
              </small>
            </div>
            <small className={s.status === "Accepted" ? "green" : "error"}>
              {s.status}
            </small>
          </Link>
        ))
      ) : (
        <Empty>Your submissions will appear here.</Empty>
      )}
    </div>
  );
}
function Levels() {
  const { h } = useStudy(),
    { xp, badges } = h.profile;
  return (
    <div className="card stack">
      <div className="between">
        <h2>Level {1 + Math.floor(xp / 250)}</h2>
        <span className="pill purple">{xp} XP</span>
      </div>
      <Meter value={xp % 250} max={250} />
      <p>
        {h.completed.length} / {h.lessons.length} lessons ·{" "}
        {5 - (h.completed.length % 5)} to the next five-lesson milestone
      </p>
      <div className="row wrap">
        {badges.length ? (
          badges.map((b) => (
            <span className="pill" key={b}>
              <Star size={15} />
              {b}
            </span>
          ))
        ) : (
          <small>Complete a lesson to earn your first badge.</small>
        )}
      </div>
    </div>
  );
}
export function Dashboard() {
  const {
    h,
    user: { prefs: p },
  } = useStudy();
  const today = new Date().toISOString().slice(0, 10),
    study = h.study[today] || 0;
  const next = recommendations(h, p),
    weak = weakTopics(h);
  const topic =
    next[0]?.topic ||
    h.lessons.find((l) => !h.completed.includes(l.topic))?.topic ||
    "Arrays";
  const link = p.learningPreferences.startsWith("Visual")
    ? "/app/lab?algorithm=" +
      h.lessons.find((l) => l.topic === topic)?.algorithm
    : p.learningPreferences.startsWith("Hands") && next.length
      ? to(next[0].slug)
      : p.learningPreferences.startsWith("AI")
        ? "/app/mentor"
        : "/app/learn?topic=" + topic;
  return (
    <div className="stack">
      <Title
        title={"Welcome, " + p.displayName}
        sub={p.learningGoals.join(" · ")}
      >
        <Avatar name={p.avatar} size={54} />
      </Title>
      <div className="card banner between wrap">
        <div className="stack">
          <b className="kicker">
            <BookOpen />
            Recommended next
          </b>
          <h1>{topic}</h1>
          <p>
            {level(p)} · {defaultLang(p)} · {p.dailyLearningTarget} a day
          </p>
        </div>
        <Link className="btn primary" to={link}>
          Continue learning <ArrowRight />
        </Link>
      </div>
      <Stats />
      <div className="grid2">
        <div className="stack">
          <div className="card">
            <div className="between">
              <h2>For you</h2>
              <Link className="textLink" to="/app/practice">
                All problems <ArrowRight />
              </Link>
            </div>
            <ProblemList list={next.slice(0, 4)} />
          </div>
          <Calendar />
          <Submissions />
        </div>
        <div className="stack">
          <div className="card stack">
            <div className="between">
              <h2>Today’s mission</h2>
              <small>
                {study} / {minutes(p)} min
              </small>
            </div>
            <Meter value={study} max={minutes(p)} />
            <ProblemList list={h.problems.filter((q) => q.slug === h.daily)} />
            <h3>Weekly challenge</h3>
            <ProblemList
              list={h.problems.filter((q) => h.weekly.includes(q.slug))}
            />
          </div>
          <Levels />
          <Difficulty />
          <div className="card stack">
            <b className="kicker">
              <BrainCircuit />
              Mentor suggestion
            </b>
            <p>
              {weak.length
                ? "Revisit " + weak.slice(0, 3).join(", ") + "."
                : "Explore " + topic + " with a worked example."}
            </p>
            <Link
              className="textLink"
              to={
                "/app/mentor?q=" +
                encodeURIComponent(
                  "Walk me through " +
                    (weak[0] || topic) +
                    " using a small example in " +
                    defaultLang(p),
                )
              }
            >
              Ask your mentor <ArrowRight />
            </Link>
          </div>
        </div>
      </div>
      {h.assignments.map((a) => (
        <div key={a._id} className="card">
          <h2>{a.name}</h2>
          <p>Due {dateText(a.due)}</p>
          <ProblemList
            list={h.problems.filter((q) => a.problems.includes(q.slug))}
          />
        </div>
      ))}
      <Completion />
    </div>
  );
}
function Difficulty() {
  const { h } = useStudy();
  return (
    <div className="card stack">
      <h2>Difficulty breakdown</h2>
      {["Easy", "Medium", "Hard"].map((d) => {
        const qs = h.problems.filter((p) => p.difficulty === d),
          n = qs.filter((p) => h.solved.includes(p.slug)).length;
        return (
          <div key={d}>
            <div className="between mb-2">
              <b className={d}>{d}</b>
              <small>
                {n} / {qs.length}
              </small>
            </div>
            <Meter value={n} max={qs.length} />
          </div>
        );
      })}
    </div>
  );
}
function Completion() {
  const { h } = useStudy();
  return (
    <div className="card stack">
      <div className="between">
        <h2>Topic progress</h2>
        <Link className="textLink" to="/app/learn">
          Roadmap <ArrowRight />
        </Link>
      </div>
      <Meter value={h.completed.length} max={h.lessons.length} />
      <div className="row wrap">
        {h.lessons.map((l) => (
          <Link
            key={l.topic}
            to={"/app/learn?topic=" + l.topic}
            className={"pill " + (h.completed.includes(l.topic) ? "green" : "")}
          >
            {h.completed.includes(l.topic) && <Check size={14} />}
            {l.topic}
          </Link>
        ))}
      </div>
    </div>
  );
}
export function Analytics() {
  const { h } = useStudy();
  const [range, choose] = useState("14 days"),
    days = parseInt(range);
  const total = (offset: number) =>
    Array.from({ length: days }, (_, i) => {
      const date = new Date(Date.now() - (offset + days - 1 - i) * 86400000)
        .toISOString()
        .slice(0, 10);
      return {
        date: date.slice(5),
        attempts: h.calendar[date] || 0,
        accepted: h.success[date] || 0,
      };
    });
  const points = total(0),
    prior = total(days),
    sum = (arr: typeof points) => arr.reduce((s, x) => s + x.attempts, 0);
  return (
    <div className="stack">
      <Title title="Learning analytics" sub="Activity is grouped by UTC day." />
      <Stats />
      <div className="card stack">
        <div className="between wrap">
          <h2>Submission trends</h2>
          <Tabs
            values={["7 days", "14 days", "30 days"]}
            value={range}
            set={choose}
          />
        </div>
        <p>
          {sum(points)} attempts this period · {sum(prior)} in the previous{" "}
          {days} days
        </p>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={points}>
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar name="Attempts" dataKey="attempts" radius={4} fill="#8b68ff" />
            <Bar name="Accepted" dataKey="accepted" radius={4} fill="#28c5a5" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid2">
        <div className="stack">
          <Difficulty />
          <Calendar />
          <Levels />
        </div>
        <div className="stack">
          <div className="card stack">
            <h2>Contest rating</h2>
            {h.ratings.length ? (
              <>
                <ResponsiveContainer width="100%" height={165}>
                  <AreaChart
                    data={[{ name: "Start", rating: 1200 }, ...h.ratings]}
                  >
                    <YAxis domain={["auto", "auto"]} />
                    <XAxis dataKey="name" hide />
                    <Tooltip />
                    <Area dataKey="rating" stroke="#9071ff" fill="#8866ff42" />
                  </AreaChart>
                </ResponsiveContainer>
                {h.ratings.slice(-5).map((r, i) => (
                  <div key={i}>
                    {r.name} · #{r.rank} · {r.previous} → {r.rating}
                  </div>
                ))}
              </>
            ) : (
              <Empty>Finish a rated contest to start your history.</Empty>
            )}
          </div>
          <Submissions />
        </div>
      </div>
      <Completion />
    </div>
  );
}
export function Learn() {
  const { h, user, refresh } = useStudy(),
    { act, busy } = useAction();
  const [params, set] = useSearchParams();
  const selected =
    params.get("topic") || recommendations(h, user.prefs)[0]?.topic;
  const lesson = h.lessons.find((l) => l.topic === selected) || h.lessons[0];
  const i = h.lessons.indexOf(lesson),
    done = h.completed.includes(lesson.topic);
  return (
    <div className="stack">
      <Title
        title="Learn DSA"
        sub={
          h.completed.length + " of " + h.lessons.length + " topics completed"
        }
      />
      <Meter value={h.completed.length} max={h.lessons.length} />
      <div className="roadmap">
        <div className="card topics">
          {h.lessons.map((l, index) => (
            <button
              key={l.topic}
              onClick={() => set({ topic: l.topic })}
              className={"row " + (l === lesson ? "selected" : "")}
            >
              {h.completed.includes(l.topic) ? (
                <CheckCircle2 size={18} className="green" />
              ) : (
                <small>{String(index + 1).padStart(2, "0")}</small>
              )}
              {l.topic}
            </button>
          ))}
        </div>
        <div className="card stack">
          <div className="kicker">Lesson {i + 1}</div>
          <h1>{lesson.topic}</h1>
          {lesson.prerequisite && (
            <p>
              Prerequisite ·{" "}
              <button
                className="purple"
                onClick={() => set({ topic: lesson.prerequisite })}
              >
                {lesson.prerequisite}
              </button>
            </p>
          )}
          <p>{lesson.concept}</p>
          <small>Python example</small>
          <pre>{lesson.code}</pre>
          <Link
            className="textLink"
            to={"/app/lab?algorithm=" + encodeURIComponent(lesson.algorithm)}
          >
            Visualize {lesson.algorithm} <ArrowRight />
          </Link>
          <h3>Practice assignment</h3>
          <ProblemList
            list={h.problems.filter((p) => p.topic === lesson.topic)}
          />
          <div className="between wrap">
            <button
              className="btn primary"
              disabled={done || busy}
              onClick={() =>
                act(async () => {
                  await api("lesson", { topic: lesson.topic });
                  await refresh();
                }, "Lesson complete · +20 XP")
              }
            >
              <Check />
              {done ? "Completed" : "Mark complete"}
            </button>
            {i < h.lessons.length - 1 && (
              <button
                className="btn"
                onClick={() => set({ topic: h.lessons[i + 1].topic })}
              >
                Next topic <ChevronRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
const sets: Record<string, string[]> = {
  "Blind 75 · matched topics": [
    "two-sum",
    "maximum-subarray",
    "valid-parentheses",
    "longest-unique-substring",
    "reverse-chain",
    "coin-change",
    "common-subsequence",
    "connected-components",
  ],
  "NeetCode 150 · matched topics": [
    "two-sum",
    "maximum-subarray",
    "valid-parentheses",
    "longest-unique-substring",
    "reverse-chain",
    "coin-change",
    "common-subsequence",
    "connected-components",
    "kth-largest",
    "queens-on-a-board",
    "sorted-pair",
  ],
};
export function Practice({ prep = false }: { prep?: boolean }) {
  const { h } = useStudy();
  const [search, query] = useState(""),
    [topic, filter] = useState("All topics"),
    [difficulty, rate] = useState("Any difficulty"),
    [company, pick] = useState("All collections"),
    [view, change] = useState("All");
  const filtered = h.problems.filter(
    (p) =>
      (topic === "All topics" || p.topic === topic) &&
      (difficulty === "Any difficulty" || difficulty === p.difficulty) &&
      (company === "All collections" ||
        (sets[company]
          ? sets[company].includes(p.slug)
          : p.companies.includes(company))) &&
      (p.title + " " + p.topic).toLowerCase().includes(search.toLowerCase()) &&
      (view === "All" ||
        (view === "Bookmarks" && h.bookmarks.includes(p.slug)) ||
        (view === "Solved" && h.solved.includes(p.slug)) ||
        (view === "Unsolved" && !h.solved.includes(p.slug))),
  );
  return (
    <div className="stack">
      {!prep && (
        <Title
          title="Practice problems"
          sub={
            h.solved.length + " solved · " + h.problems.length + " available"
          }
        >
          <Link className="btn" to={to(h.daily)}>
            <CalendarClock />
            Daily challenge
          </Link>
        </Title>
      )}
      <div className="card stack">
        <input
          aria-label="Search problems"
          placeholder="Search problems or topics"
          value={search}
          onChange={(e) => query(e.target.value)}
        />
        <div className="row wrap">
          <Select
            label="Topic"
            items={["All topics", ...topics]}
            value={topic}
            onChange={filter}
          />
          <Select
            label="Difficulty"
            items={["Any difficulty", "Easy", "Medium", "Hard"]}
            value={difficulty}
            onChange={rate}
          />
          <Select
            label="Collection"
            items={[
              "All collections",
              ...new Set(h.problems.flatMap((p) => p.companies)),
              ...Object.keys(sets),
            ]}
            value={company}
            onChange={pick}
          />
        </div>
        <small>
          Company tags are practice themes. Collection filters show matching
          exercises from this bank only. No affiliation or endorsement.
        </small>
        <Tabs
          value={view}
          set={change}
          values={["All", "Bookmarks", "Solved", "Unsolved"]}
        />
        <ProblemList list={filtered} />
      </div>
    </div>
  );
}
export function Prep() {
  const { h, user } = useStudy();
  const medium = h.problems.filter((p) => p.difficulty !== "Easy");
  return (
    <div className="stack">
      <Title
        title="Interview preparation"
        sub="Build pattern fluency, rehearse answers and practice under a time limit."
      />
      <div className="grid2">
        <div className="card stack">
          <h2 className="row">
            <ChartSpline />
            Readiness
          </h2>
          <p>
            {medium.filter((p) => h.solved.includes(p.slug)).length} /{" "}
            {medium.length} medium and hard problems solved
          </p>
          <Meter
            value={medium.filter((p) => h.solved.includes(p.slug)).length}
            max={medium.length}
          />
          <h3>Next on your plan</h3>
          <ProblemList list={recommendations(h, user.prefs).slice(0, 3)} />
        </div>
        <div className="card stack">
          <h2>Mock interviews</h2>
          {["Coding", "Behavioral"].map((t) => (
            <Link
              className="btn"
              key={t}
              to={
                "/app/mentor?q=" +
                encodeURIComponent(
                  "Start a mock " +
                    t.toLowerCase() +
                    " interview. Ask me one question, then wait for my answer.",
                )
              }
            >
              {t} interview <ArrowRight />
            </Link>
          ))}
          <Link className="btn primary" to="/app/arena?assessment=1">
            Timed assessment
          </Link>
          <p>
            Behavioral practice · Describe a technical disagreement, your role,
            what you did, and how you measured the outcome.
          </p>
        </div>
      </div>
      <h2>Practice by pattern or company</h2>
      <div className="row wrap">
        <small>Full external study lists</small>
        {["Blind 75", "NeetCode 150"].map((name, i) => (
          <a
            key={name}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            href={
              "https://neetcode.io/practice/practice/" +
              (i ? "neetcode150" : "blind75")
            }
          >
            {name} <ArrowRight />
          </a>
        ))}
      </div>
      <Practice prep />
    </div>
  );
}
