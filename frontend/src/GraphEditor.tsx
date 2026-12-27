import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
export default function GraphEditor({
  input,
  apply,
  directed,
}: {
  input: string;
  apply: (input: string) => void;
  directed: boolean;
}) {
  const [a, setA] = useState(0),
    [b, setB] = useState(1),
    [w, weight] = useState(1);
  const [size, ...edges] = input.trim().split(/[\s,]+/);
  const n = Number(size);
  if (!Number.isInteger(n) || n < 1 || n > 12)
    return <p>Enter 1–12 vertices first.</p>;
  function update(links: string[], count = n) {
    apply([count, ...links].join(" "));
  }
  const vertices = Array.from({ length: n }, (_, i) => i);
  const canAdd =
    a !== b &&
    a < n &&
    b < n &&
    edges.length < 31 &&
    !edges.some((e) => {
      const [u, v] = e.split(":").map(Number);
      return (u === a && v === b) || (!directed && u === b && v === a);
    });
  return (
    <details>
      <summary>
        Edit graph · {n} vertices · {edges.length} edges
      </summary>
      <div className="stack">
        <div className="row wrap">
          <button
            className="btn"
            disabled={n === 12}
            onClick={() => update(edges, n + 1)}
          >
            <Plus />
            Add vertex
          </button>
          <button
            className="btn"
            disabled={n === 1}
            onClick={() => {
              update(
                edges.filter(
                  (e) =>
                    !e
                      .split(":")
                      .slice(0, 2)
                      .includes(String(n - 1)),
                ),
                n - 1,
              );
              setA(0);
              setB(n > 2 ? 1 : 0);
            }}
          >
            <Minus />
            Remove vertex {n - 1}
          </button>
        </div>
        <div className="row wrap">
          {edges.map((edge, i) => {
            const [from, to, cost = "1"] = edge.split(":");
            return (
              <button
                className="btn"
                key={i}
                aria-label={"Remove edge " + edge}
                onClick={() => update(edges.filter((_, j) => i !== j))}
              >
                {from}
                {directed ? " → " : " — "}
                {to} ({cost}) <X />
              </button>
            );
          })}
        </div>
        <form
          className="row wrap items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (canAdd) update([...edges, [a, b, w].join(":")]);
          }}
        >
          <label>
            From
            <select value={a} onChange={(e) => setA(+e.target.value)}>
              {vertices.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            To
            <select value={b} onChange={(e) => setB(+e.target.value)}>
              {vertices.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Weight
            <input
              type="number"
              min={directed ? -999 : 0}
              max={999}
              value={w}
              onChange={(e) => weight(+e.target.value)}
            />
          </label>
          <button className="btn" disabled={!canAdd}>
            Add edge
          </button>
        </form>
      </div>
    </details>
  );
}
