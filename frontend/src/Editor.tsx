import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api.js";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import "monaco-editor/languages/definitions/java/register.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import "monaco-editor/languages/definitions/javascript/register.js";
import "monaco-editor/languages/definitions/python/register.js";
import { ArrowLeft, Bookmark, Play, Send, BugPlay } from "lucide-react";
import {
  api,
  useStudy,
  useApp,
  useAction,
  Select,
  Tabs,
  useLoad,
  Skeleton,
  Empty,
  dateText,
} from "./ui";
import {
  languages,
  defaultLang,
  type Language,
  type Verdict,
  type Submission,
} from "../../shared/src";
import Mentor from "./Mentor";
import { ProblemList } from "./Learning";
self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });
const starter: Record<Language, string> = {
  Python:
    "import sys\n\ndata = sys.stdin.read().strip().split()\n# Write your solution here\n",
  Java: "import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        // Write your solution here\n    }\n}",
  "C++":
    "#include <iostream>\nusing namespace std;\nint main() {\n    // Write your solution here\n    return 0;\n}",
  JavaScript:
    "const input = require('fs').readFileSync(0, 'utf8').trim();\n// Write your solution here\n",
  C: "#include <stdio.h>\nint main(void) {\n    // Write your solution here\n    return 0;\n}",
};
const langId = {
  Python: "python",
  Java: "java",
  "C++": "cpp",
  JavaScript: "javascript",
  C: "c",
};
function VerdictView({ result: r }: { result: Verdict }) {
  return (
    <div>
      <div className="between wrap">
        <b
          className={
            ["Completed", "Accepted"].includes(r.status) ? "green" : "error"
          }
        >
          {r.status}
        </b>
        <small>
          {r.time}s · {r.memory} KB
        </small>
      </div>
      {r.tests.map((t, i) =>
        t.hidden ? (
          <p key={i}>
            Hidden case {i + 1} · {t.status}
          </p>
        ) : (
          <details key={i} open={i === 0 || t.status !== "Accepted"}>
            <summary>
              Case {i + 1} · {t.status}
            </summary>
            <pre>
              {"Input\n" +
                t.input +
                "\n\nOutput\n" +
                (t.output || "—") +
                (t.expected === undefined
                  ? ""
                  : "\n\nExpected\n" + t.expected) +
                (t.error ? "\n\n" + t.error : "")}
            </pre>
          </details>
        ),
      )}
    </div>
  );
}
function History({
  slug,
  restore,
}: {
  slug: string;
  restore: (s: Submission) => void;
}) {
  const [page, set] = useState(1);
  const { data, error, retry } = useLoad<Submission[]>(
    "history?slug=" + slug + "&page=" + page,
  );
  return data ? (
    <div className="stack">
      {!data.length && <Empty>No more submissions</Empty>}
      {data.map((s) => (
        <details key={s._id}>
          <summary>
            {s.status} · {s.language} · {dateText(s.createdAt)}
          </summary>
          <pre>{s.code}</pre>
          <button className="btn my-3" onClick={() => restore(s)}>
            Restore in editor
          </button>
          <VerdictView result={s} />
        </details>
      ))}
      <div className="between">
        <button
          className="btn"
          disabled={page === 1}
          onClick={() => set(page - 1)}
        >
          Previous
        </button>
        <button
          className="btn"
          disabled={data.length < 10}
          onClick={() => set(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  ) : (
    <Skeleton error={error} retry={retry} />
  );
}
export default function Coding() {
  const { user, h, refresh, socket } = useStudy(),
    { light } = useApp(),
    { act } = useAction();
  const { slug } = useParams(),
    [params] = useSearchParams(),
    nav = useNavigate();
  const event = params.get("contest") || undefined;
  const q = h.problems.find((p) => p.slug === slug);
  const [tab, choose] = useState(params.get("tab") || "Problem"),
    [note, write] = useState(h.notes[slug!] || "");
  const [language, lang] = useState(defaultLang(user.prefs));
  const key = (l: Language) => [user.id, slug, l].join(":");
  const get = (l: Language) => localStorage.getItem(key(l)) ?? starter[l];
  const [code, set] = useState(() => get(language)),
    [custom, customize] = useState(false),
    [input, edit] = useState(q?.tests[0]?.input || "");
  const [result, load] = useState<Verdict>(),
    [error, err] = useState(""),
    [state, progress] = useState("");
  useEffect(() => {
    socket.on("judge", progress);
    return () => {
      socket.off("judge", progress);
    };
  }, [socket]);
  if (!q)
    return (
      <Empty>
        Problem unavailable. <Link to="/app/practice">Browse problems</Link>
      </Empty>
    );
  const marked = h.bookmarks.includes(q.slug);
  const similar = h.problems
    .filter(
      (p) =>
        p.slug !== slug &&
        (p.topic === q.topic || p.difficulty === q.difficulty),
    )
    .sort((a, b) => Number(b.topic === q.topic) - Number(a.topic === q.topic))
    .slice(0, 3);
  function change(l: Language) {
    lang(l);
    set(get(l));
    load(undefined);
    err("");
  }
  function save(v: string) {
    set(v);
    localStorage.setItem(key(language), v);
  }
  async function run(submit: boolean) {
    progress("Queued");
    err("");
    load(undefined);
    try {
      const data = await api<Verdict>("judge", {
        slug,
        code,
        language,
        submit,
        contest: event,
        custom: custom ? input : undefined,
      });
      load(data);
      if (submit) await refresh();
    } catch (e) {
      err((e as Error).message);
    } finally {
      progress("");
    }
  }
  return (
    <div className="stack">
      <Link
        className="textLink"
        to={event ? "/app/arena?id=" + event : "/app/practice"}
      >
        <ArrowLeft />
        {event ? "Contest standings" : "Problems"}
      </Link>
      <div className="split">
        <div className="card stack problemPanel">
          <div className="between">
            <h2>{q.title}</h2>
            <button
              className="icon"
              aria-label="Bookmark"
              onClick={() =>
                act(async () => {
                  await api("save", { slug, bookmark: !marked });
                  await refresh();
                })
              }
            >
              <Bookmark fill={marked ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="row wrap">
            <span className={"pill " + q.difficulty}>{q.difficulty}</span>
            <span className="pill">{q.topic}</span>
            <small>
              {q.accepted} / {q.attempts} accepted
            </small>
          </div>
          <Tabs
            values={["Problem", "Editorial", "Notes", "History", "AI mentor"]}
            value={tab}
            set={choose}
          />
          {tab === "Problem" && (
            <>
              <h3>Task and input</h3>
              <p>{q.statement}</p>
              <h3>Constraints</h3>
              <p>{q.constraints}</p>
              {q.tests.map((t, i) => (
                <div key={i}>
                  <b>Example {i + 1}</b>
                  <pre className="mt-2">
                    {"Input\n" + t.input + "\n\nOutput\n" + t.output}
                  </pre>
                  <button
                    className="textLink mt-2"
                    onClick={() => {
                      customize(true);
                      edit(t.input);
                    }}
                  >
                    Use as custom input
                  </button>
                </div>
              ))}
              {q.hints.map((hint, i) => (
                <details key={i}>
                  <summary>Hint {i + 1}</summary>
                  <p>{hint}</p>
                </details>
              ))}
              <h3>Related problems</h3>
              <ProblemList list={similar} />
            </>
          )}
          {tab === "Editorial" && (
            <>
              <h3>Approaches</h3>
              <p>{q.editorial}</p>
              <Link className="textLink" to={"/app/learn?topic=" + q.topic}>
                Review {q.topic}
              </Link>
            </>
          )}
          {tab === "Notes" && (
            <>
              <textarea
                aria-label="Private notes"
                rows={9}
                maxLength={5000}
                value={note}
                onChange={(e) => write(e.target.value)}
              />
              <button
                className="btn primary"
                onClick={() =>
                  act(async () => {
                    await api("save", { slug, note });
                    await refresh();
                  }, "Private note saved")
                }
              >
                Save note
              </button>
            </>
          )}
          {tab === "History" && (
            <History
              slug={q.slug}
              restore={(s) => {
                change(s.language);
                set(s.code!);
                localStorage.setItem(key(s.language), s.code!);
              }}
            />
          )}
          {tab === "AI mentor" && <Mentor code={code} room={q.slug} />}
        </div>
        <div className="card stack">
          <div className="between wrap">
            <Select
              label="Language"
              items={languages}
              value={language}
              onChange={(v) => change(v as Language)}
            />
            {language === "Java" && (
              <button
                className="btn"
                onClick={() => nav("/app/trace", { state: { code } })}
              >
                <BugPlay />
                Trace Java
              </button>
            )}
          </div>
          <Editor
            height="390px"
            loading={<Skeleton />}
            path={key(language).replaceAll(":", "/")}
            language={langId[language]}
            theme={light ? "vs" : "vs-dark"}
            value={code}
            onChange={(v) => save(v ?? "")}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 16 },
              wordWrap: "on",
              tabSize: 4,
            }}
          />
          <div className="between wrap">
            <label className="row whitespace-nowrap">
              <input
                type="checkbox"
                checked={custom}
                onChange={(e) => customize(e.target.checked)}
              />
              Custom input
            </label>
            <div className="row">
              <button
                className="btn"
                disabled={!!state}
                onClick={() => run(false)}
              >
                <Play />
                Run
              </button>
              <button
                className="btn primary"
                disabled={!!state}
                onClick={() => run(true)}
              >
                <Send />
                Submit
              </button>
            </div>
          </div>
          {custom && (
            <textarea
              aria-label="Custom input"
              value={input}
              onChange={(e) => edit(e.target.value)}
            />
          )}
          <small>
            Run checks {custom ? "custom input" : "sample cases"}. Submit checks
            all cases{event ? " for this contest" : ""}. Limits 2s CPU · 256 MB.
          </small>
          {state && (
            <b className="typing">
              {state} <b>•••</b>
            </b>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {result && <VerdictView result={result} />}
        </div>
      </div>
    </div>
  );
}
