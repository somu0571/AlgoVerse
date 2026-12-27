import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  Settings2,
} from "lucide-react";
import GraphEditor from "./GraphEditor";
import { scaleLinear } from "d3";
import { example, family, families, type Picture, type Tape } from "./engine";
import { Select, Title, Loading } from "./ui";
export function Player({
  index,
  change,
  size,
}: {
  index: number;
  change: (v: number) => void;
  size: number;
}) {
  const [playing, play] = useState(false),
    [speed, set] = useState("1×");
  useEffect(() => {
    if (index >= size - 1) {
      play(false);
      return;
    }
    if (playing) {
      const t = setTimeout(() => change(index + 1), 850 / parseFloat(speed));
      return () => clearTimeout(t);
    }
  }, [index, size, speed, playing, change]);
  function step(v: number) {
    play(false);
    change(v);
  }
  return (
    <div className="controls stack">
      <input
        aria-label="Step"
        type="range"
        min="0"
        max={size - 1}
        value={index}
        onChange={(e) => step(+e.target.value)}
      />
      <div className="between wrap">
        <div className="row">
          <button className="icon" aria-label="Reset" onClick={() => step(0)}>
            <RotateCcw />
          </button>
          <button
            className="icon"
            aria-label="Previous step"
            disabled={!index}
            onClick={() => step(index - 1)}
          >
            <StepBack />
          </button>
          <button
            className="btn primary"
            aria-label={playing ? "Pause" : "Play"}
            disabled={size < 2}
            onClick={() => {
              if (index === size - 1) change(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            className="icon"
            aria-label="Next step"
            disabled={index === size - 1}
            onClick={() => step(index + 1)}
          >
            <StepForward />
          </button>
        </div>
        <span>
          Step {index + 1} / {size}
        </span>
        <Select
          label="Playback speed"
          value={speed}
          items={["0.25×", "0.5×", "1×", "2×", "4×", "8×"]}
          onChange={set}
        />
      </div>
    </div>
  );
}
export function Diagram({ frame: f, name }: { frame: Picture; name: string }) {
  const { grid, values, active, positions, edges, links } = f;
  const color = (i: number) =>
    active.includes(i) ? "var(--green)" : "var(--tint)";
  if (positions && edges) {
    const width = Math.max(620, positions.length * 32),
      height = Math.max(330, Math.max(...positions.map((p) => p[1]), 1) * 1.25);
    const pos = positions.map(([x, y]) => [
      (x * width) / 620,
      (y * height) / 330,
    ]);
    return (
      <div className="network">
        <svg
          style={{ minWidth: width * 0.8 }}
          viewBox={"0 0 " + width + " " + height}
        >
          <defs>
            <marker
              id="arrow"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 6,3 0,6Z" fill="var(--accent)" />
            </marker>
          </defs>
          {edges.map(([a, b, w], i) => {
            const [x, y] = pos[a],
              [u, v] = pos[b],
              d = Math.hypot(u - x, v - y);
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={y}
                  x2={u - ((u - x) * 22) / d}
                  y2={v - ((v - y) * 22) / d}
                  markerEnd={f.directed ? "url(#arrow)" : undefined}
                  stroke={
                    active.includes(a) && active.includes(b)
                      ? "var(--green)"
                      : "var(--accent)"
                  }
                  strokeWidth="2.5"
                />
                {w !== undefined && (
                  <text
                    x={(x + u) / 2}
                    y={(y + v) / 2 - 7}
                    fill="var(--ink)"
                    textAnchor="middle"
                    stroke="var(--base)"
                    strokeWidth="5"
                    paintOrder="stroke"
                  >
                    {w}
                  </text>
                )}
              </g>
            );
          })}
          {pos.map(([x, y], i) => (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={pos.length > 18 ? 14 : 19}
                fill={color(i)}
              />
              <text
                fill="#fff"
                x={x}
                y={y + 5}
                textAnchor="middle"
                fontSize="14"
              >
                {values[i]}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (grid)
    return (
      <div
        className="matrix"
        style={{ gridTemplateColumns: "repeat(" + grid[0].length + ",1fr)" }}
      >
        {grid.flat().map((v, i) => (
          <b key={i} className={active.includes(i) ? "selected" : ""}>
            {name === "N-Queens"
              ? v
                ? "Q"
                : "·"
              : name === "Maze solving"
                ? ["·", "█", "●", "×"][+v]
                : v}
          </b>
        ))}
      </div>
    );
  const bars = family(name) === "Sorting";
  const scale = scaleLinear()
    .domain([
      Math.min(0, ...values.map(Number)),
      Math.max(1, ...values.map(Number)),
    ])
    .range([20, 200]);
  return (
    <div className={"sequence " + (bars ? "bars" : "")}>
      {values.map((v, i) => (
        <div key={i} className="row">
          <div className="cell">
            <b
              style={{
                background: color(i),
                height: bars ? scale(+v) : undefined,
              }}
            >
              {v}
            </b>
            <small>{i}</small>
          </div>
          {links && (i < values.length - 1 || links === "↻") && (
            <span>
              {i === values.length - 1 ? "↻" : links === "↻" ? "→" : links}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
export default function Lab({ preview = false }: { preview?: boolean }) {
  const [params] = useSearchParams();
  const initial = params.get("algorithm") || "";
  const [name, setName] = useState(family(initial) ? initial : "Bubble sort");
  const [input, set] = useState(example(name)[1]),
    [request, run] = useState({ name, input });
  const [tape, load] = useState<Tape>(),
    [index, step] = useState(0),
    [error, err] = useState("");
  useEffect(() => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    load(undefined);
    err("");
    step(0);
    worker.onmessage = ({ data }) => {
      if (data.error) err(data.error);
      else load(data.tape);
    };
    worker.onerror = () => err("Generation failed. Try another example.");
    worker.postMessage(request);
    return () => worker.terminate();
  }, [request]);
  function choose(next: string) {
    const v = example(next)[1];
    setName(next);
    set(v);
    run({ name: next, input: v });
  }
  const f = tape?.frames[index];
  return (
    <div className="stack">
      {!preview && (
        <Title
          title="Algorithm visualizer"
          sub="Choose an algorithm and inspect each change."
        />
      )}
      <div className="card stack">
        <div className="row wrap">
          <Settings2 className="purple" />
          <Select
            label="Family"
            items={Object.keys(families)}
            value={family(name)}
            onChange={(g) => choose(families[g as keyof typeof families][0])}
          />
          <Select
            label="Algorithm"
            items={families[family(name) as keyof typeof families]}
            value={name}
            onChange={choose}
          />
        </div>
        <form
          className="row wrap items-end"
          onSubmit={(e) => {
            e.preventDefault();
            run({ name, input });
          }}
        >
          <label className="grow min-w-0">
            {example(name)[0]}
            <input
              maxLength={500}
              value={input}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button className="btn">Generate steps</button>
        </form>
        {family(name) === "Graphs" && (
          <GraphEditor
            input={input}
            directed={name === "Bellman-Ford"}
            apply={(v) => {
              set(v);
              run({ name, input: v });
            }}
          />
        )}
        {error ? (
          <div className="between wrap">
            <p className="error">{error}</p>
            <button className="btn" onClick={() => choose(name)}>
              Restore example
            </button>
          </div>
        ) : f && tape ? (
          <>
            <div className="stage">
              <Diagram frame={f} name={name} />
            </div>
            <Player
              key={name}
              index={index}
              change={step}
              size={tape.frames.length}
            />
            <div className="between wrap">
              <b aria-live="polite">{f.note}</b>
              <div className="row wrap">
                <span className="pill">Time {tape.time}</span>
                <span className="pill">Space {tape.space}</span>
              </div>
            </div>
            <div className="row wrap">
              <small>Variables</small>
              {Object.entries(f.vars).map(([k, v]) => (
                <code key={k} className="pill">
                  {k} = {String(v) || "∅"}
                </code>
              ))}
            </div>
          </>
        ) : (
          <Loading message="Generating steps" />
        )}
      </div>
    </div>
  );
}
