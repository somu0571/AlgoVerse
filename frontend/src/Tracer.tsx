import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { exampleCode, trace, type Snapshot } from "./trace";
import { Title } from "./ui";
import { Diagram, Player } from "./Lab";
export default function Tracer() {
  const state = useLocation().state;
  const [code, set] = useState<string>(state?.code || exampleCode),
    [input, custom] = useState(""),
    [error, err] = useState("");
  const [tape, load] = useState<Snapshot[]>(
      state?.code ? [] : trace(exampleCode, ""),
    ),
    [i, seek] = useState(0);
  const f = tape[i],
    prev = tape[i - 1];
  const n = tape.at(-1)?.values.length || 0;
  const loopStart = tape.findIndex((s) => s.index === 0);
  const perIteration = tape.findIndex((s) => s.index === 1) - loopStart;
  const growth = Array.from({ length: n + 1 }, (_, length) => ({
    n: length,
    steps: tape.length - (n - length) * perIteration,
  }));
  function parse() {
    try {
      load(trace(code, input));
      seek(0);
      err("");
    } catch (e) {
      err((e as Error).message);
      load([]);
    }
  }
  return (
    <div className="stack">
      <Title
        title="Code tracer"
        sub="Inspect Java array traversal with a restricted parser. No source code executes here."
      />
      <div className="grid2">
        <div className="card stack">
          <div className="between">
            <h2>Java · Main</h2>
            <button
              className="btn"
              onClick={() => {
                set(exampleCode);
                custom("");
                load([]);
                err("");
              }}
            >
              Load example
            </button>
          </div>
          <p>
            Use a literal int array, an optional integer accumulator and one
            forward for loop. Inside, assign, add or subtract the current
            element, or print a variable or element with println. Put each
            statement and closing brace on its own line.
          </p>
          <textarea
            className="code"
            rows={13}
            value={code}
            aria-label="Java source"
            onChange={(e) => {
              set(e.target.value);
              load([]);
            }}
          />
          <label>
            Optional array override
            <input
              value={input}
              placeholder="2 4 6"
              onChange={(e) => {
                custom(e.target.value);
                load([]);
              }}
            />
          </label>
          <button className="btn primary" onClick={parse}>
            Build trace
          </button>
          {error && <p className="error">{error}</p>}
        </div>
        {f && (
          <div className="card stack">
            <h2>Execution timeline</h2>
            <pre>
              Line {f.line} · {code.split("\n")[f.line - 1].trim()}
            </pre>
            <b>{f.note}</b>
            <Player size={tape.length} index={i} change={seek} />
            <h3>Heap · array</h3>
            <Diagram
              frame={{
                values: f.values,
                active: [f.index],
                note: "",
                vars: {},
              }}
              name="Traversal"
            />
            <h3>Stack · {f.stack.join(" → ")}</h3>
            <div className="row wrap">
              {Object.entries(f.variables).map(([k, v]) => (
                <span className="pill" key={k}>
                  {k} ={" "}
                  {prev?.variables[k] !== v
                    ? (prev?.variables[k] ?? "∅") + " → "
                    : ""}
                  {v}
                </span>
              ))}
            </div>
            <h3>Standard output</h3>
            <pre>{f.output.join("\n") || "—"}</pre>
          </div>
        )}
      </div>
      {f && (
        <div className="card stack">
          <h2>Operation growth · O(n) time</h2>
          <p>
            Statement steps for each prefix length. The array uses O(n) heap
            space and the loop uses O(1) extra space, excluding the output and
            trace.
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={growth}>
              <XAxis dataKey="n" />
              <YAxis />
              <Tooltip />
              <Line dataKey="steps" stroke="#9670ff" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
