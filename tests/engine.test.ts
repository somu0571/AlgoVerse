import { test } from "node:test";
import assert from "node:assert/strict";
import { families, example, generate } from "../frontend/src/engine";
for (const name of Object.values(families).flat())
  test(name + " produces a replayable sequence", () => {
    const input = example(name)[1];
    const { frames } = generate(name, input);
    assert.ok(frames.length && frames.every((f) => f.note.length));
    assert.deepEqual(frames, generate(name, input).frames);
    if (families.Sorting.includes(name))
      assert.deepEqual(frames.at(-1)!.values, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    if (["Sudoku solver", "Maze solving", "N-Queens"].includes(name))
      assert.equal(frames.at(-1)!.note, "Board solved.");
    if (["Dijkstra", "Bellman-Ford"].includes(name))
      assert.equal(frames.at(-1)!.vars.distance, "0, 3, 2, 6, 7, 9");
    if (name === "BST deletion") {
      assert.equal(frames.at(-1)!.values.length, 6);
      assert.ok(!frames.at(-1)!.values.includes(4));
    }
    if (name === "0/1 knapsack") assert.equal(frames.at(-1)!.values.at(-1), 9);
  });
test("bad input is bounded", () => {
  assert.throws(() => generate("BFS", "3 0:7:8"));
  assert.throws(() => generate("Recursion tree", "-5"));
  assert.throws(() => generate("N-Queens", "42"));
});
