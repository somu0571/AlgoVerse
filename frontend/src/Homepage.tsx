import { useState, useEffect, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Menu,
  ChartNoAxesCombined,
  Workflow,
  X,
  Trophy,
  Users,
  Sparkles,
  ChevronDown,
  Play,
  Check,
  BrainCircuit,
  Waypoints,
} from "lucide-react";
import { motion } from "framer-motion";
import { Brand, Theme, useApp, Loading, Tabs } from "./ui";
import Art from "./Art";
const Lab = lazy(() => import("./Lab"));
const nav = [
  ["Home", "home"],
  ["Features", "features"],
  ["Learn DSA", "learn"],
  ["Visualizer", "visualizer"],
  ["Compete", "compete"],
  ["About", "about"],
];
const features = [
  [
    BookOpen,
    "Learn DSA",
    "Follow a guided roadmap from arrays to advanced graphs.",
    "learn",
    "#ab83ff",
  ],
  [
    CodeXml,
    "Practice problems",
    "Solve coding challenges in a multi-language editor.",
    "practice",
    "#549bff",
  ],
  [
    Workflow,
    "Algorithm visualizer",
    "Step through each operation and see how data changes.",
    "visualizer",
    "#25d1c3",
  ],
  [
    Trophy,
    "Compete",
    "Enter weekly contests and climb the rankings.",
    "compete",
    "#f7ad50",
  ],
] as const;
const more = [
  [
    BrainCircuit,
    "AI mentor",
    "Ask Gemini for a first hint, a dry run, or feedback on your own code.",
    "mentor",
  ],
  [
    Trophy,
    "Competitive programming",
    "Join a weekly round, face a friend or build a timed contest from your own list.",
    "arena",
  ],
  [
    ChartNoAxesCombined,
    "Student analytics",
    "Track daily practice, acceptance trends and the topics worth revisiting.",
    "analytics",
  ],
  [
    Users,
    "Community",
    "Share a solution, ask for help or study together in a group.",
    "community",
  ],
] as const;
const faq = [
  [
    "Where should I start if I’ve never coded?",
    "Choose Complete Beginner during setup. Start with arrays, try a guided visualization, then solve Running Total.",
  ],
  [
    "Which languages can I use?",
    "The coding workspace supports Python, Java, C++, JavaScript and C. Online runs require an available Judge0 server.",
  ],
  [
    "How does the mentor help?",
    "With Gemini configured, you can ask for hints, work through examples and rehearse interviews. Source code is sent only when you choose to include it.",
  ],
  [
    "Can I change my roadmap?",
    "Yes. Update your experience level, interests, language or daily target in Settings at any time.",
  ],
];
export default function Homepage() {
  const { user } = useApp();
  const [open, set] = useState(false),
    [active, activate] = useState("home"),
    [lesson, choose] = useState("Arrays"),
    [showLab, preview] = useState(false);
  const destination = user ? "/app" : "/signup";
  useEffect(() => {
    const onScroll = () =>
      activate(
        nav
          .filter(
            ([, id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                999) < 180,
          )
          .at(-1)?.[1] || "home",
      );
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="public" id="home">
      <header className="siteHeader">
        <div className="bound between">
          <Brand />
          <nav className={open ? "opened" : ""}>
            {nav.map(([name, id]) => (
              <a
                key={id}
                className={id === active ? "current" : ""}
                href={"#" + id}
                onClick={() => set(false)}
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="row authButtons">
            <Theme />
            {!user && (
              <Link to="/login" className="loginLink">
                Log in
              </Link>
            )}
            <Link className="btn primary" to={destination}>
              {user ? "Dashboard" : "Sign up"}
              <ArrowUpRight />
            </Link>
            <button
              className="icon menu"
              onClick={() => set(!open)}
              aria-label="Navigation"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="sky">
          <div className="bound hero">
            <motion.div
              className="intro"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="tagline">
                <Sparkles size={15} />
                One Platform. Every Algorithm. Unlimited Possibilities.
              </div>
              <h1>
                Master DSA.
                <br />
                <span className="gradient">Visualize Algorithms.</span>
                <br />
                Compete. Grow.
              </h1>
              <p>
                Learn data structures and algorithms with interactive
                visualizations, hands-on coding, AI mentorship, and real-time
                contests.
              </p>
              <div className="row heroActions">
                <Link className="btn primary" to={destination}>
                  {user ? "Open dashboard" : "Get Started"} <ArrowRight />
                </Link>
                <a className="btn secondary" href="#features">
                  <Play />
                  Explore Features
                </a>
              </div>
            </motion.div>
            <div className="illustration">
              <Art />
            </div>
          </div>
        </section>
        <section className="bound features" id="features">
          <div className="eyebrow">Platform features</div>
          <h2>
            Everything you need to <span className="gradient">level up</span>
          </h2>
          <div className="featureGrid">
            {features.map(([Icon, title, desc, path, c]) => (
              <motion.a
                whileHover={{ y: -5 }}
                href={"#" + path}
                key={title}
                style={{ "--tint": c } as React.CSSProperties}
                className="card feature"
              >
                <div className="between">
                  <span className="badgeIcon">
                    <Icon />
                  </span>
                  <ArrowUpRight size={18} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </motion.a>
            ))}
          </div>
        </section>
        <section className="bound publicGrid" id="learn">
          <div>
            <div className="kicker">
              <Waypoints />
              Learning roadmap
            </div>
            <h2>Find your next step.</h2>
            <p>
              Build on what you already know. Each topic pairs a short lesson
              with code, a visualization and a practice assignment.
            </p>
            <Link className="textLink" to={destination}>
              Build my roadmap <ArrowRight />
            </Link>
          </div>
          <div className="card stack">
            <Tabs
              values={["Arrays", "Trees", "Graphs"]}
              value={lesson}
              set={choose}
            />
            {(lesson === "Arrays"
              ? ["Access by index", "Traverse the array", "Solve Running Total"]
              : lesson === "Trees"
                ? [
                    "Explore parent and child nodes",
                    "Trace an inorder traversal",
                    "Solve Tree Height",
                  ]
                : [
                    "Build an adjacency list",
                    "Trace breadth-first search",
                    "Solve Minimum Hops",
                  ]
            ).map((s, i) => (
              <div key={s} className="row">
                <span className="avatar">{i + 1}</span>
                <b>{s}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="bound" id="visualizer">
          <div className="eyebrow">Interactive preview</div>
          <h2>Watch an algorithm in motion.</h2>
          {showLab ? (
            <Suspense fallback={<Loading message="Preparing steps" />}>
              <Lab preview />
            </Suspense>
          ) : (
            <button
              className="card preview"
              onClick={() => preview(true)}
              aria-label="Launch sorting visualizer"
            >
              <span className="demoBars">
                {[
                  44, 77, 38, 100, 65, 30, 50, 92, 56, 36, 83, 47, 75, 60, 35,
                  98, 42,
                ].map((h, i) => (
                  <i key={i} style={{ height: h + "%" }} />
                ))}
              </span>
              <span className="btn primary">
                <Play />
                Try the visualizer
              </span>
            </button>
          )}
        </section>
        <section className="bound publicGrid" id="practice">
          <div className="card stack">
            <div className="between">
              <span>running_total.py</span>
              <span className="pill">Python</span>
            </div>
            <pre>
              <code>
                {"values = map(int, input().split())\nprint(sum(values))"}
              </code>
            </pre>
            <div className="row">
              <Check className="green" /> Example · 1 2 3 → 6
            </div>
          </div>
          <div>
            <div className="kicker">
              <CodeXml />
              Coding workspace
            </div>
            <h2>Write, run, refine.</h2>
            <p>
              Use Monaco to practice in five languages. Try your own input,
              submit to the judge and revisit your past solutions.
            </p>
            <Link className="textLink" to={destination}>
              Start practicing <ArrowRight />
            </Link>
          </div>
        </section>
        <section className="bound grid2" id="compete">
          {more.map(([Icon, title, desc, path]) => (
            <Link
              key={title}
              className="card stack"
              to={user ? "/app/" + path : destination}
            >
              <Icon className="purple" />
              <h3>{title}</h3>
              <p>{desc}</p>
              <ArrowUpRight />
            </Link>
          ))}
        </section>
        <section className="bound publicGrid" id="about">
          <div>
            <div className="kicker">About AlgoVerse</div>
            <h2>Learn by doing.</h2>
            <p>
              AlgoVerse brings lessons, practice and competition into one
              workspace so you can follow an idea from a diagram to working
              code.
            </p>
          </div>
          <div>
            <h3>Frequently asked questions</h3>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={18} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="bound closing">
          <h2>Ready for your first challenge?</h2>
          <Link className="btn primary" to={destination}>
            Get Started <ArrowRight />
          </Link>
        </section>
      </main>
      <footer className="bound between wrap">
        <Brand />
        <div className="row wrap">
          {nav.slice(1).map(([name, id]) => (
            <a key={id} href={"#" + id}>
              {name}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
