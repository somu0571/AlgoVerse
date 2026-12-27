export const families = {
  Arrays: [
    "Initialization",
    "Traversal",
    "Array insertion",
    "Array deletion",
    "Linear search",
    "Binary search",
    "Two pointers",
    "Sliding window",
  ],
  Sorting: [
    "Bubble sort",
    "Selection sort",
    "Insertion sort",
    "Merge sort",
    "Quick sort",
    "Heap sort",
  ],
  "Linked lists": [
    "Singly linked list",
    "Doubly linked list",
    "Circular linked list",
    "List insertion",
    "List deletion",
    "Reversal",
  ],
  Stacks: ["Push", "Pop", "Peek", "Monotonic stack", "Next greater element"],
  Queues: ["Enqueue", "Dequeue", "Circular queue", "Deque", "Priority queue"],
  Trees: [
    "Binary tree",
    "BST insertion",
    "BST deletion",
    "Inorder",
    "Preorder",
    "Postorder",
    "Level order",
  ],
  Graphs: ["BFS", "DFS", "Dijkstra", "Bellman-Ford", "Prim", "Kruskal"],
  "Recursion & backtracking": [
    "Recursion tree",
    "N-Queens",
    "Sudoku solver",
    "Maze solving",
  ],
  "Dynamic programming": [
    "Fibonacci",
    "0/1 knapsack",
    "Longest common subsequence",
    "Longest increasing subsequence",
    "Coin change",
  ],
  Greedy: [
    "Activity selection",
    "Interval scheduling",
    "Fractional knapsack",
    "Minimum platforms",
  ],
};
export const family = (s: string) =>
  Object.keys(families).find((k) =>
    families[k as keyof typeof families].includes(s),
  )!;
export const example = (s: string) => {
  switch (s) {
    case "N-Queens":
      return ["Board size (1–8)", "4"];
    case "Recursion tree":
      return ["Fibonacci argument (0–7)", "5"];
    case "Fibonacci":
      return ["Index (0–30)", "8"];
    case "Sudoku solver":
      return ["Four 4-digit rows, 0 for blanks", "1004 0410 0140 4001"];
    case "Maze solving":
      return ["Square binary grid, 0 for open cells", "0001 1100 0001 0100"];
    case "0/1 knapsack":
    case "Fractional knapsack":
      return ["Capacity, then weight:value pairs", "7 1:1 3:4 4:5 5:7"];
    case "Longest common subsequence":
      return ["Two words (up to 12 characters each)", "stone longest"];
    case "Coin change":
      return ["Amount (0–30), then coins", "11 1 2 5"];
    case "Activity selection":
    case "Interval scheduling":
    case "Minimum platforms":
      return ["Start:end intervals", "1:3 2:6 3:5 6:9 7:8"];
  }
  if (family(s) === "Graphs")
    return [
      "Vertex count, then u:v:weight edges · start at 0",
      "6 0:1:4 0:2:2 1:3:3 2:1:1 2:4:7 3:4:1 4:5:2",
    ];
  if (family(s) === "Trees")
    return [
      "Tree keys" + (s.startsWith("BST") ? " · last key is the operation" : ""),
      s === "BST deletion" ? "8 4 12 2 6 10 15 4" : "8 4 12 2 6 10 15 5",
    ];
  if (["Linear search", "Binary search", "Two pointers"].includes(s))
    return ["Target, then array values", "7 1 3 4 7 9 13"];
  if (["Array insertion", "List insertion"].includes(s))
    return ["Index and value, then initial values", "2 9 3 4 7 1"];
  if (["Array deletion", "List deletion", "Sliding window"].includes(s))
    return [
      (s === "Sliding window" ? "Window size" : "Index") + ", then values",
      "2 3 4 7 1 8",
    ];
  return ["Values separated by spaces", "6 3 9 5 1 8 4 7 2"];
};
export type Edge = [number, number, number?];
export type Picture = {
  values: (number | string)[];
  active: number[];
  note: string;
  vars: Record<string, string | number>;
  edges?: Edge[];
  positions?: number[][];
  grid?: (string | number)[][];
  links?: string;
  directed?: boolean;
};
export type Tape = { frames: Picture[]; time: string; space: string };
function check(
  ok: unknown,
  msg = "Check the input format and allowed range.",
): asserts ok {
  if (!ok) throw Error(msg);
}
export function generate(s: string, raw: string): Tape {
  const frames: Picture[] = [];
  const group = family(s);
  const tokens = raw.trim().split(/[\s,]+/);
  check(!!raw.trim() && tokens.length <= 32 && raw.length <= 500);
  const num = (x: string) => {
    check(/^-?\d+$/.test(x) && Math.abs(+x) <= 999);
    return +x;
  };
  const pairs = () =>
    tokens.map((x) => {
      const p = x.split(":").map(num);
      check(p.length === 2);
      return p;
    });
  let a: number[] = [],
    time = "O(n)",
    space = "O(1)";
  function frame(
    note: string,
    active: number[] = [],
    vars: Picture["vars"] = {},
    extra: Partial<Picture> = {},
  ) {
    check(frames.length < 4000, "Too many steps. Choose a smaller example.");
    frames.push(structuredClone({ values: a, active, note, vars, ...extra }));
  }
  const swap = (i: number, j: number) => {
    [a[i], a[j]] = [a[j], a[i]];
    frame("Swap positions " + i + " and " + j, [i, j], { i, j });
  };
  if (group === "Sorting") {
    a = tokens.map(num);
    frame("Start with the unsorted array.");
    time = "O(n²)";
    if (s === "Bubble sort")
      for (let end = a.length - 1; end > 0; end--) {
        let changed = false;
        for (let i = 0; i < end; i++) {
          frame("Compare neighboring values.", [i, i + 1], { i, end });
          if (a[i] > a[i + 1]) {
            swap(i, i + 1);
            changed = true;
          }
        }
        if (!changed) break;
      }
    if (s === "Selection sort")
      for (let i = 0; i < a.length; i++) {
        let min = i;
        for (let j = i + 1; j < a.length; j++) {
          if (a[j] < a[min]) min = j;
          frame("Identify the smallest remaining value.", [min, j], {
            min,
            i,
            j,
          });
        }
        if (min !== i) swap(i, min);
      }
    if (s === "Insertion sort")
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          frame("Find the insertion point in the sorted prefix.", [j - 1, j], {
            i,
            j,
          });
          if (a[j] >= a[j - 1]) break;
          swap(j, j - 1);
          j--;
        }
      }
    if (s === "Merge sort") {
      time = "O(n log n)";
      space = "O(n)";
      function merge(l: number, r: number) {
        if (r - l <= 1) return;
        const m = (l + r) >> 1;
        frame("Divide at the midpoint.", [l, m, r - 1], { l, m, r });
        merge(l, m);
        merge(m, r);
        const copy = a.slice(l, r);
        let i = 0,
          j = m - l;
        for (let k = l; k < r; k++) {
          a[k] =
            j >= r - l || (i < m - l && copy[i] <= copy[j])
              ? copy[i++]
              : copy[j++];
          frame("Write the smaller remaining value.", [k], {
            left: l,
            right: r - 1,
            write: k,
          });
        }
      }
      merge(0, a.length);
    }
    if (s === "Quick sort") {
      time = "O(n log n) average · O(n²) worst";
      space = "O(n) worst";
      function quick(l: number, r: number) {
        if (l >= r) return;
        const pivot = a[r];
        let i = l;
        for (let j = l; j < r; j++) {
          frame("Compare with the pivot.", [j, r], { pivot, i, j });
          if (a[j] < pivot) swap(i++, j);
        }
        swap(i, r);
        quick(l, i - 1);
        quick(i + 1, r);
      }
      quick(0, a.length - 1);
    }
    if (s === "Heap sort") {
      time = "O(n log n)";
      const down = (root: number, end: number) => {
        while (root * 2 + 1 < end) {
          let child = root * 2 + 1;
          if (child + 1 < end && a[child + 1] > a[child]) child++;
          frame("Compare parent with larger child.", [root, child], {
            root,
            child,
            end,
          });
          if (a[root] >= a[child]) break;
          swap(root, child);
          root = child;
        }
      };
      for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) down(i, a.length);
      for (let i = a.length - 1; i > 0; i--) {
        swap(0, i);
        down(0, i);
      }
    }
    frame("Sorted in ascending order.");
  } else if (group === "Graphs") {
    const n = num(tokens.shift()!);
    check(n >= 1 && n <= 12);
    const weighted = ["Prim", "Kruskal"].includes(s);
    const directed = s === "Bellman-Ford";
    const edges: Edge[] = tokens.map((t) => {
      const [u, v, w = 1, ...ex] = t.split(":").map(num);
      check(
        !ex.length &&
          u >= 0 &&
          v >= 0 &&
          u < n &&
          v < n &&
          u !== v &&
          (directed || w >= 0),
        "Check the edge endpoints. Negative weights require Bellman-Ford.",
      );
      return [u, v, w];
    });
    a = Array.from({ length: n }, (_, i) => i);
    const positions = a.map((i) => [
      310 + 210 * Math.sin((i * 2 * Math.PI) / n),
      164 - 122 * Math.cos((i * 2 * Math.PI) / n),
    ]);
    const arc = directed
      ? edges
      : edges.flatMap(([u, v, w]): Edge[] => [
          [u, v, w],
          [v, u, w],
        ]);
    const show = (note: string, active: number[], vars: Picture["vars"]) =>
      frame(note, active, vars, { positions, edges, directed });
    space = "O(V + E)";
    time = "O(V + E)";
    show(directed ? "Directed weighted edges." : "Undirected graph.", [], {
      vertices: n,
      edges: edges.length,
    });
    if (s === "BFS" || s === "DFS") {
      const adj = a.map(() => [] as number[]);
      for (const [u, v] of arc) adj[u].push(v);
      const pending = [0],
        seen = new Set<number>();
      while (pending.length) {
        const u = s === "DFS" ? pending.pop()! : pending.shift()!;
        if (seen.has(u)) continue;
        seen.add(u);
        for (const v of adj[u]) if (!seen.has(v)) pending.push(v);
        show("Visit vertex " + u, [u], {
          frontier: pending.join(", "),
          visited: [...seen].join(" → "),
        });
      }
    } else if (weighted) {
      const sorted = [...edges].sort((a, b) => a[2]! - b[2]!);
      const reps = [...a],
        tree = new Set([0]),
        chosen: string[] = [];
      let cost = 0;
      time = s === "Prim" ? "O(VE + E log E)" : "O(E log E + V²)";
      for (let i = 1; i < n; i++) {
        const edge = sorted.find(([u, v]) =>
          s === "Prim" ? tree.has(u) !== tree.has(v) : reps[u] !== reps[v],
        );
        if (!edge) {
          show("Disconnected graph. No spanning tree exists.", [], {});
          break;
        }
        const [u, v, w] = edge;
        tree.add(u);
        tree.add(v);
        const old = reps[v];
        for (const j of a) if (reps[j] === old) reps[j] = reps[u];
        cost += w!;
        chosen.push(u + "–" + v);
        show("Add the lightest eligible edge.", [u, v], {
          cost,
          chosen: chosen.join(", "),
        });
      }
    } else {
      const dist = a.map(() => Infinity),
        done = new Set<number>();
      dist[0] = 0;
      time = "O(VE + V²)";
      function relax([u, v, w]: Edge) {
        if (dist[u] + w! < dist[v]) {
          dist[v] = dist[u] + w!;
          show("Improve the distance to " + v, [u, v], {
            distance: dist.join(", "),
          });
        }
      }
      if (directed) {
        time = "O(VE + V)";
        for (let k = 1; k < n; k++) for (const e of arc) relax(e);
        if (arc.some(([u, v, w]) => dist[u] + w! < dist[v])) {
          show("Reachable negative cycle.", [], {});
          return { frames, time, space };
        }
      } else
        for (let k = 0; k < n; k++) {
          const u = a.reduce(
            (best, i) =>
              !done.has(i) && dist[i] < (best < 0 ? Infinity : dist[best])
                ? i
                : best,
            -1,
          );
          if (u < 0) break;
          done.add(u);
          show("Finalize vertex " + u, [u], { distance: dist.join(", ") });
          for (const e of arc) if (e[0] === u) relax(e);
        }
      show("Shortest distances from vertex 0.", [], {
        distance: dist.join(", "),
      });
    }
  } else if (group === "Trees" || s === "Recursion tree") {
    type Node = { key: number; left?: Node; right?: Node };
    let root: Node | undefined;
    const visits: number[] = [],
      stack: number[] = [];
    function draw(note: string, active?: Node) {
      const positions: number[][] = [],
        edges: Edge[] = [],
        values: number[] = [],
        marked: number[] = [];
      let x = 0,
        height = 0;
      function walk(t: Node | undefined, depth: number, parent?: number) {
        if (!t) return;
        const i = values.push(t.key) - 1;
        if (t === active) marked.push(i);
        if (parent !== undefined) edges.push([parent, i]);
        walk(t.left, depth + 1, i);
        positions[i] = [++x, depth];
        height = Math.max(height, depth);
        walk(t.right, depth + 1, i);
      }
      walk(root, 0);
      frame(
        note,
        marked,
        { order: visits.join(" → "), stack: stack.join(" → ") },
        {
          positions: positions.map(([x, y]) => [
            (x * 620) / (values.length + 1),
            30 + (y * 260) / (height || 1),
          ]),
          edges,
          values,
        },
      );
    }
    space = "O(n)";
    if (s === "Recursion tree") {
      const n = num(raw.trim());
      check(n >= 0 && n <= 7);
      time = "O(2ⁿ)";
      space = "O(n) call stack";
      function fib(t: Node): number {
        const k = t.key;
        stack.push(k);
        draw("Call fib(" + k + ")", t);
        const answer =
          k < 2
            ? k
            : fib((t.left = { key: k - 1 })) + fib((t.right = { key: k - 2 }));
        draw("Return " + answer, t);
        stack.pop();
        return answer;
      }
      fib((root = { key: n }));
    } else {
      const keys = tokens.map(num);
      const target = s === "BST deletion" ? keys.pop() : undefined;
      check(
        keys.length <= 15 && new Set(keys).size === keys.length,
        "Use up to 15 distinct tree keys followed by a deletion target when applicable.",
      );
      check(keys.length > 0);
      const tree: Node[] = [];
      function insert(t: Node | undefined, k: number): Node {
        if (!t) return { key: k };
        draw("Compare " + k + " to " + t.key, t);
        const side = k < t.key ? "left" : "right";
        t[side] = insert(t[side], k);
        return t;
      }
      for (const key of keys) {
        if (s.startsWith("BST")) root = insert(root, key);
        else {
          const i = tree.push({ key }) - 1;
          if (i) tree[(i - 1) >> 1][i % 2 ? "left" : "right"] = tree[i];
          else root = tree[0];
        }
        draw("Insert " + key, tree.at(-1));
      }
      if (s.startsWith("BST")) time = "O(h) per operation";
      function remove(t: Node | undefined, k: number): Node | undefined {
        if (!t) return;
        draw("Locate key " + k, t);
        if (t.key === k) {
          if (!t.left) return t.right;
          if (!t.right) return t.left;
          let next = t.right;
          while (next.left) next = next.left;
          t.key = next.key;
          t.right = remove(t.right, next.key);
        } else if (k < t.key) t.left = remove(t.left, k);
        else t.right = remove(t.right, k);
        return t;
      }
      if (target !== undefined) {
        root = remove(root, target);
        draw(keys.includes(target) ? "Deletion complete." : "Key absent.");
      }
      function visit(t: Node) {
        visits.push(t.key);
        draw("Visit " + t.key, t);
      }
      function dfs(t?: Node) {
        if (!t) return;
        stack.push(t.key);
        if (s === "Preorder") visit(t);
        dfs(t.left);
        if (s === "Inorder") visit(t);
        dfs(t.right);
        if (s === "Postorder") visit(t);
        stack.pop();
      }
      if (s === "Level order") tree.forEach(visit);
      else dfs(root);
    }
  } else if (group === "Recursion & backtracking") {
    space = "O(n²)";
    const queens = s === "N-Queens",
      sudoku = s === "Sudoku solver";
    const n = queens ? num(raw.trim()) : tokens.length;
    check(n > 0 && n <= 8 && (!sudoku || n === 4));
    const grid = queens
      ? Array.from({ length: n }, () => Array(n).fill(0))
      : tokens.map((t) => {
          check(t.length === n && (sudoku ? /^[0-4]+$/ : /^[01]+$/).test(t));
          return Array.from(t, Number);
        });
    const valid = (r: number, c: number, k: number) =>
      !grid.some(
        (row, i) =>
          row[c] === k ||
          grid[r][i] === k ||
          (sudoku &&
            row.some(
              (x, j) => x === k && i >> 1 === r >> 1 && j >> 1 === c >> 1,
            )) ||
          (queens &&
            row.some((x, j) => x && Math.abs(r - i) === Math.abs(c - j))),
      );
    if (sudoku)
      grid.forEach((row, i) =>
        row.forEach((k, j) => {
          if (k) {
            grid[i][j] = 0;
            check(valid(i, j, k), "Conflicting givens.");
            grid[i][j] = k;
          }
        }),
      );
    function mark(note: string, r: number, c: number) {
      frame(note, [r * n + c], { row: r, column: c }, { grid });
    }
    mark("Initial board.", 0, 0);
    time = queens ? "O(n! · n²)" : sudoku ? "O(4^blanks)" : "O(n²)";
    function solve(pos: number): boolean {
      if (pos === n * n) return true;
      const r = Math.floor(pos / n),
        c = pos % n;
      if (grid[r][c]) return solve(pos + 1);
      for (let i = 0; i < (queens ? n : 4); i++) {
        const col = queens ? i : c,
          k = queens ? 1 : i + 1;
        if (!valid(r, col, k)) continue;
        grid[r][col] = k;
        mark(queens ? "Place a queen." : "Try " + k, r, col);
        if (solve(pos + (queens ? n : 1))) return true;
        grid[r][col] = 0;
        mark("Backtrack.", r, col);
      }
      return false;
    }
    function maze(r: number, c: number): boolean {
      if (grid[r]?.[c] !== 0) return false;
      grid[r][c] = 2;
      mark("Follow an open cell.", r, c);
      if (
        (r === n - 1 && c === n - 1) ||
        maze(r + 1, c) ||
        maze(r, c + 1) ||
        maze(r - 1, c) ||
        maze(r, c - 1)
      )
        return true;
      grid[r][c] = 3;
      mark("Dead end.", r, c);
      return false;
    }
    const solved = queens || sudoku ? solve(0) : maze(0, 0);
    frame(solved ? "Board solved." : "No solution.", [], {}, { grid });
  } else if (group === "Dynamic programming") {
    space = "O(n)";
    if (s === "Longest common subsequence") {
      const [x, y] = tokens;
      check(tokens.length === 2 && x.length <= 12 && y.length <= 12);
      time = space = "O(mn)";
      const grid = Array.from({ length: x.length + 1 }, () =>
        Array(y.length + 1).fill(0),
      );
      for (let i = 1; i <= x.length; i++)
        for (let j = 1; j <= y.length; j++) {
          grid[i][j] =
            x[i - 1] === y[j - 1]
              ? grid[i - 1][j - 1] + 1
              : Math.max(grid[i - 1][j], grid[i][j - 1]);
          frame(
            x[i - 1] === y[j - 1]
              ? "Extend a match."
              : "Keep the longer prefix.",
            [i * (y.length + 1) + j],
            { i, j, length: grid[i][j] },
            { grid },
          );
        }
    } else if (s === "Longest increasing subsequence") {
      const input = tokens.map(num);
      a = input.map(() => 1);
      time = "O(n²)";
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < i; j++)
          if (input[j] < input[i]) a[i] = Math.max(a[i], a[j] + 1);
        frame("Best increasing subsequence ending here.", [i], {
          i,
          value: input[i],
          best: Math.max(...a),
        });
      }
    } else {
      const n = num(tokens.shift()!);
      check(n >= 0 && n <= 30);
      a = Array(n + 1).fill(s === "Coin change" ? Infinity : 0);
      a[0] = 0;
      frame("Initialize the table.", [0]);
      if (s === "Fibonacci")
        for (let i = 1; i <= n; i++) {
          a[i] = i === 1 ? 1 : a[i - 1] + a[i - 2];
          frame("Compute Fibonacci number " + i, [i], { i, value: a[i] });
        }
      else {
        check(tokens.length);
        time = "O(n × items)";
        if (s === "Coin change") {
          const coins = tokens.map(num);
          check(coins.every((x) => x > 0));
          for (let i = 1; i <= n; i++) {
            for (const c of coins)
              if (i >= c) a[i] = Math.min(a[i], 1 + a[i - c]);
            frame("Minimum coins for amount " + i, [i], {
              amount: i,
              best: a[i],
            });
          }
        } else
          for (const [w, v] of pairs()) {
            check(w > 0);
            for (let j = n; j >= w; j--) {
              a[j] = Math.max(a[j], a[j - w] + v);
              frame("Compare skipping and including this item.", [j, j - w], {
                weight: w,
                value: v,
                capacity: j,
              });
            }
          }
      }
      frame("Result: " + (Number.isFinite(a[n]) ? a[n] : "unreachable"), [n]);
    }
  } else if (group === "Greedy") {
    time = "O(n log n)";
    space = "O(n)";
    if (s === "Fractional knapsack") {
      let capacity = num(tokens.shift()!),
        total = 0;
      const data = pairs();
      check(
        capacity > 0 && data.length && data.every(([w, v]) => w > 0 && v >= 0),
      );
      data.sort(([w, v], [x, y]) => y / x - v / w);
      a = data.map(([w, v]) => Number((v / w).toFixed(2)));
      for (const [i, [w, v]] of data.entries()) {
        const part = Math.min(capacity / w, 1);
        total += part * v;
        capacity = Math.max(0, capacity - w);
        frame("Take the best value per unit of weight.", [i], {
          part: +part.toFixed(3),
          capacity,
          total: +total.toFixed(3),
        });
        if (!capacity) break;
      }
    } else {
      const intervals = pairs();
      check(intervals.every(([x, y]) => x < y));
      if (s === "Minimum platforms") {
        const events = intervals
          .flatMap(([l, r]) => [
            [l, 1],
            [r, -1],
          ])
          .sort(([t, a], [v, b]) => t - v || a - b);
        let count = 0,
          max = 0;
        for (const [at, d] of events) {
          count += d;
          max = Math.max(count, max);
          a.push(count);
          frame(d > 0 ? "Arrival." : "Departure.", [a.length - 1], {
            at,
            count,
            max,
          });
        }
      } else {
        intervals.sort((a, b) => a[1] - b[1]);
        let end = -Infinity,
          count = 0;
        for (const [i, [l, r]] of intervals.entries()) {
          const ok = l >= end;
          if (ok) {
            count++;
            end = r;
          }
          frame(
            ok ? "Accept this interval." : "Skip the overlap.",
            [i],
            { end, count },
            { values: intervals.map((v) => v.join("–")) },
          );
        }
      }
    }
  } else {
    a = tokens.map(num);
    const list = group === "Linked lists";
    const show = (
      note: string,
      active: number[] = [],
      vars: Picture["vars"] = {},
    ) =>
      frame(note, active, vars, {
        links: list
          ? s.startsWith("Doubly")
            ? "↔"
            : s.startsWith("Circular")
              ? "↻"
              : "→"
          : group === "Queues"
            ? "→"
            : undefined,
      });
    if (s.includes("insertion") || s.includes("deletion")) {
      const index = a.shift()!,
        add = s.includes("insertion"),
        value = add ? a.shift() : 0;
      check(
        index >= 0 && index <= a.length - (add ? 0 : 1) && value !== undefined,
      );
      show("Initial sequence.");
      for (let i = 0; i < index; i++)
        show("Advance to the operation index.", [i], { i });
      if (add) a.splice(index, 0, value!);
      else a.splice(index, 1);
      show(
        add
          ? "Insert value at index " + index
          : "Remove value at index " + index,
        [index],
        { index },
      );
    } else if (s === "Reversal") {
      const input = [...a];
      for (let i = 0; i < a.length; i++) {
        a = [...input.slice(0, i + 1).reverse(), ...input.slice(i + 1)];
        show("Reverse the processed prefix.", [0, i], {
          head: a[0],
          next: a[i + 1] ?? "null",
        });
      }
    } else if (s === "Two pointers" || s.endsWith("search")) {
      const target = a.shift()!;
      check(a.length);
      if (s !== "Linear search") {
        a.sort((a, b) => a - b);
        show("Sorted input. Complexity excludes sorting.");
      }
      let lo = 0,
        hi = a.length - 1,
        found = false;
      if (s === "Binary search") time = "O(log n)";
      while (lo <= hi && (s !== "Two pointers" || lo < hi)) {
        const m = s === "Binary search" ? (lo + hi) >> 1 : lo;
        const value = s === "Two pointers" ? a[lo] + a[hi] : a[m];
        const pos = s === "Two pointers" ? [lo, hi] : [m];
        show("Compare " + value + " to " + target, pos, {
          lo,
          hi,
          target,
          value,
        });
        if (value === target) {
          found = true;
          show("Target found.", pos, { indices: pos.join(", ") });
          break;
        }
        if (s === "Linear search" || value < target) lo = m + 1;
        else hi = s === "Two pointers" ? hi - 1 : m - 1;
      }
      if (!found) show("No match.");
    } else if (s === "Sliding window") {
      const k = a.shift()!;
      check(k > 0 && k <= a.length);
      let sum = 0;
      for (let i = 0; i < a.length; i++) {
        sum += a[i] - (a[i - k] || 0);
        if (i >= k - 1)
          show(
            "Window sum is " + sum,
            Array.from({ length: k }, (_, j) => i - j),
            { left: i - k + 1, right: i, sum },
          );
      }
    } else if (s === "Next greater element" || s === "Monotonic stack") {
      const stack: number[] = [],
        answer = a.map(() => -1);
      space = "O(n)";
      a.forEach((x, i) => {
        while (stack.length && a[stack.at(-1)!] < x) {
          const j = stack.pop()!;
          answer[j] = x;
          show("Resolve index " + j, [j, i], {
            stack: stack.join(", "),
            next: answer.join(", "),
          });
        }
        stack.push(i);
        show("Push unresolved index " + i, [i], {
          stack: stack.join(", "),
          next: answer.join(", "),
        });
      });
    } else if (group === "Queues" || group === "Stacks") {
      const input = a;
      a = [];
      space = "O(n)";
      if (s === "Priority queue") time = "O(n²)";
      for (const [i, x] of input.entries()) {
        if (s === "Deque" && i % 2) a.unshift(x);
        else if (s === "Priority queue") {
          const index = a.findIndex((y) => y > x);
          a.splice(index < 0 ? a.length : index, 0, x);
        } else a.push(x);
        show("Add " + x, [a.indexOf(x)], { front: a[0], back: a.at(-1)! });
      }
      if (s === "Peek")
        show("Read the top.", [a.length - 1], { top: a.at(-1)! });
      if (s === "Pop") show("Pop the top.", [], { removed: a.pop()! });
      if (["Dequeue", "Deque", "Priority queue"].includes(s))
        show("Remove the front.", [0], { removed: a.shift()! });
      if (s === "Circular queue")
        for (let i = 1; i <= a.length; i++)
          show("Advance the front and wrap at capacity.", [i % a.length], {
            front: i % a.length,
            rear: (i - 1) % a.length,
          });
    } else {
      show("Initialize the sequence.");
      if (s !== "Initialization")
        a.forEach((x, i) =>
          show("Visit " + x, [i], {
            index: i,
            value: x,
            next: s.startsWith("Circular")
              ? (i + 1) % a.length
              : a[i + 1] === undefined
                ? "null"
                : i + 1,
          }),
        );
    }
  }
  check(frames.length);
  return { frames, time, space };
}
