import { Lesson, Problem } from "./db";
import {
  problemSchema,
  topics,
  type Problem as Task,
} from "../../shared/src/index";
const lessons: [string, string, string, number?][] = [
  [
    "Traversal",
    "An array stores elements in index order. Reading an index costs O(1). Scan once to compute a total in O(n), keeping a running sum of the prefix already visited.",
    "total = 0\nfor value in a:\n    total += value",
  ],
  [
    "Two pointers",
    "A string is a sequence of characters. For a palindrome, compare the two ends, then shrink the unchecked interval. Avoid repeatedly copying substrings.",
    "def palindrome(s):\n    return all(s[i] == s[-1-i] for i in range(len(s)//2))",
    0,
  ],
  [
    "Two pointers",
    "On sorted input the end values bound possible pair sums. If the sum is too small, no pair starting at the left endpoint can work. Move that endpoint and test again.",
    "while lo < hi:\n    s = a[lo] + a[hi]\n    if s == target: break\n    if s < target: lo += 1\n    else: hi -= 1",
    0,
  ],
  [
    "Sliding window",
    "Neighboring windows overlap. Subtract the outgoing element and add the new one to maintain a fixed-size sum in constant time per shift.",
    "s = sum(a[:k])\nfor i in range(k, len(a)):\n    s += a[i] - a[i-k]",
    2,
  ],
  [
    "Linear search",
    "A hash table maps keys to buckets. Store counts to answer frequency queries in expected constant time. Worst-case collisions can slow lookups.",
    "counts = {}\nfor x in a:\n    counts[x] = counts.get(x, 0) + 1",
    0,
  ],
  [
    "Reversal",
    "A node holds a value and a reference to its successor. Save the successor before rewiring next. The processed prefix forms a reversed list headed by prev.",
    "prev = None\nwhile head:\n    nxt = head.next\n    head.next = prev\n    prev, head = head, nxt",
    0,
  ],
  [
    "Next greater element",
    "A stack removes the most recent item first. Keep unresolved indices with decreasing values. A larger incoming value resolves every smaller index on top. Each index enters and leaves once.",
    "for i,x in enumerate(a):\n    while stack and a[stack[-1]] < x:\n        ans[stack.pop()] = x\n    stack.append(i)",
    0,
  ],
  [
    "Deque",
    "A queue processes items in arrival order. A double-ended queue supports adding and removing from both ends in constant time. This makes it a useful frontier for breadth-first search.",
    "from collections import deque\nq = deque([start])\nwhile q:\n    node = q.popleft()",
    5,
  ],
  [
    "Binary search",
    "Binary search halves a sorted interval each iteration. In a half-open interval [lo, hi), discard the midpoint only when it is strictly below the target to find the first match.",
    "lo, hi = 0, len(a)\nwhile lo < hi:\n    m = (lo+hi)//2\n    if a[m] < x: lo = m+1\n    else: hi = m",
    0,
  ],
  [
    "Merge sort",
    "Merge sort divides the input into halves. Merge two sorted runs by repeatedly taking the smaller head. Each level costs O(n) and there are O(log n) levels.",
    "def sort(a):\n    from heapq import merge\n    if len(a) < 2: return a\n    m = len(a)//2\n    return list(merge(sort(a[:m]),sort(a[m:])))",
    0,
  ],
  [
    "Recursion tree",
    "A recursive function reduces a problem until reaching a base case. Each pending invocation has a stack frame. Consider the maximum stack depth separately from the total number of calls.",
    "def factorial(n):\n    if n < 2: return 1\n    return n * factorial(n-1)",
    6,
  ],
  [
    "N-Queens",
    "Try a choice, explore its consequences and undo it before trying a sibling. Prune when no extension can be valid. In N-Queens a used column or diagonal rules out the next square.",
    "def search(path):\n    if done(path): yield path[:]\n    for x in choices(path):\n        path.append(x)\n        yield from search(path)\n        path.pop()",
    10,
  ],
  [
    "Activity selection",
    "A greedy method commits to a local choice. For interval selection the earliest finish leaves at least as much room as any other first choice. Exchanging the first interval proves optimality.",
    'end = float("-inf")\nfor s,e in sorted(jobs, key=lambda p:p[1]):\n    if s >= end:\n        take(s,e)\n        end = e',
    9,
  ],
  [
    "Inorder",
    "A rooted tree has one path from its root to each node. Combine subtree results recursively. In a binary tree the height in nodes is one plus the larger child height.",
    "def height(t):\n    if not t: return 0\n    return 1 + max(height(t.left), height(t.right))",
    10,
  ],
  [
    "BST insertion",
    "A binary search tree keeps smaller keys on the left and larger ones on the right. Search follows one path and costs O(height), which can become linear on ordered insertions.",
    "while root and root.key != x:\n    root = root.left if x < root.key else root.right",
    13,
  ],
  [
    "Heap sort",
    "A binary heap stores a complete tree in an array. Parent i has children 2i+1 and 2i+2. A min-heap keeps its smallest item at the root. Restore order along one path after deletion.",
    "from heapq import heapify, heappop\nheapify(a)\nwhile a:\n    print(heappop(a))",
    13,
  ],
  [
    "BFS",
    "An adjacency list stores outgoing neighbors. Explore vertices in layers with a queue to get shortest hop counts in an unweighted graph. Mark at enqueue time to avoid duplicate work.",
    "while q:\n    v = q.popleft()\n    for w in graph[v]:\n        if w not in dist:\n            dist[w] = dist[v]+1\n            q.append(w)",
    7,
  ],
  [
    "0/1 knapsack",
    "Define a state that summarizes a smaller problem. For each item update achievable values in descending capacity order so the same item cannot be taken twice.",
    "dp = [0]*(cap+1)\nfor w,v in items:\n    for c in range(cap,w-1,-1):\n        dp[c] = max(dp[c],dp[c-w]+v)",
    10,
  ],
  [
    "Traversal",
    "Binary flags fit many Boolean values into a single integer. The expression x & (x-1) clears the lowest set bit of a positive x. Repeating counts ones.",
    "count = 0\nwhile x:\n    x &= x-1\n    count += 1",
    0,
  ],
  [
    "DFS",
    "A trie shares common prefixes. Each edge consumes one character and a terminal marker separates a complete key from a prefix. Lookup costs O(length) with constant time child access.",
    "node = root\nfor char in word:\n    node = node.setdefault(char, {})\nnode[None] = True",
    13,
  ],
  [
    "Level order",
    "A segment tree stores aggregates of intervals. Store n leaves in positions n through 2n-1. A point update changes just one path. Combine disjoint intervals for logarithmic range queries.",
    "i = n + index\ntree[i] = value\nwhile i > 1:\n    i //= 2\n    tree[i] = tree[2*i] + tree[2*i+1]",
    13,
  ],
  [
    "Kruskal",
    "Disjoint sets track components by representative roots. Union smaller sets into larger ones. Compress paths on lookup so repeated queries become almost constant time amortized.",
    "def find(x):\n    while p[x] != x:\n        p[x] = p[p[x]]\n        x = p[x]\n    return x",
    16,
  ],
  [
    "Dijkstra",
    "For nonnegative weights the smallest tentative distance is final when removed from the priority queue. Relax each outgoing edge. With negative edges choose Bellman-Ford and check for negative cycles.",
    "while heap:\n    d,u = heappop(heap)\n    if d != dist[u]: continue\n    for v,w in g[u]:\n        if d+w < dist[v]:\n            dist[v] = d+w\n            heappush(heap,(d+w,v))",
    16,
  ],
];
const tasks: Task[] = [];
function task(
  t: number,
  d: number,
  title: string,
  statement: string,
  limits: string,
  hint: string,
  editorial: string,
  cases: string,
  companies: string,
) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  tasks.push(
    problemSchema.parse({
      slug,
      title,
      statement,
      topic: topics[t],
      difficulty: ["Easy", "Medium", "Hard"][d],
      constraints: limits,
      hints: [hint, editorial.split(". ")[0] + "."],
      editorial,
      companies: companies.split(" "),
      tests: cases.split("|").map((item, i) => {
        const [input, output] = item.split("=");
        return { input: input.replaceAll("/", "\n"), output, hidden: i >= 2 };
      }),
    }),
  );
}
const nums = "1–100000 integers, each from -10000 to 10000. Use 64-bit sums.";
const word = "1–100000 lowercase English letters.";
task(
  0,
  0,
  "Running Total",
  "Read a line of space-separated integers. Print their sum.",
  nums,
  "What information must survive each iteration?",
  "Accumulate a running sum in O(n) time and O(1) auxiliary space. Alternatively reduce pairs recursively, using more stack space.",
  "1 2 3=6|-2 7=5|0=0|-4 -2 -8=-14|5 5 -10=0",
  "Amazon",
);
task(
  1,
  0,
  "Mirror Word",
  "Read a word. Print YES if it reads the same backward, otherwise NO.",
  word,
  "Compare characters equally far from either end.",
  "Compare opposite characters until the pointers meet in O(n) time. Reversing the entire word and comparing it costs O(n) extra storage.",
  "level=YES|apple=NO|abca=NO|x=YES|abba=YES",
  "Google Microsoft Meta",
);
task(
  2,
  0,
  "Sorted Pair",
  "Read a target on line one and sorted integers on line two. Print YES if two distinct positions sum to the target, else NO.",
  nums,
  "Start at opposite ends.",
  "Move the smaller end forward when the sum is too small and the larger end backward otherwise. This linear scan replaces O(n²) pair checks.",
  "9/1 2 7 10=YES|8/1 4 9=NO|0/-4 4=YES|6/3 3=YES|10/5=NO",
  "Amazon Google",
);
task(
  3,
  1,
  "Best Window",
  "Read k then a line of integers. Print the maximum sum of exactly k consecutive values.",
  nums + " 1 ≤ k ≤ length.",
  "Keep the contribution of overlapping elements.",
  "Roll the sum by adding the new value and removing the expired one. This takes O(n) versus O(nk) for repeated sums.",
  "2/1 4 -1 8=7|1/-1 -8=-1|3/-2 -3 -4=-9|2/2 3 4=7|1/0=0",
  "Amazon",
);
task(
  4,
  0,
  "Two Sum",
  "Read a target then an unsorted line of integers. Print the two zero-based indices in increasing order whose values sum to the target. Exactly one pair exists.",
  nums,
  "Look up a missing complement.",
  "Store earlier indices by value and check target minus current before inserting. Expected O(n) time and O(n) space versus O(n²) nested loops.",
  "9/2 7 11 15=0 1|6/3 2 4=1 2|4/2 2=0 1|-1/8 -4 3=1 2|0/0 8 0=0 2",
  "Google Amazon Microsoft",
);
task(
  5,
  0,
  "Reverse Chain",
  "Read node values in linked list order. Print the values of the reversed chain separated by spaces.",
  nums,
  "Save the next node before changing a link.",
  "Reverse each next pointer while moving along the chain. This uses constant auxiliary space after building the list, versus a stack of all values.",
  "1 2 3=3 2 1|5=5|2 2 4=4 2 2|-1 0=0 -1",
  "Microsoft",
);
task(
  6,
  1,
  "Next Taller",
  "Read heights in one line. For each height print the first strictly taller height to its right, or -1, separated by spaces.",
  nums,
  "Which heights are waiting for an answer?",
  "Keep unresolved indices in a decreasing stack and pop smaller heights when a taller one arrives. Each index is popped at most once, improving quadratic scans to linear time.",
  "2 1 3=3 3 -1|4 4=-1 -1|5 2 4 7=7 4 7 -1|9=-1|1 3 2 3=3 -1 3 -1",
  "Amazon",
);
task(
  7,
  0,
  "Ticket Line",
  "Read a line of positive ticket IDs and zeroes. A positive ID joins the line. A zero serves the first person if present. Print the next ID to serve, or -1.",
  nums + " IDs are positive.",
  "First to arrive is first to leave.",
  "Use a deque with constant-time removal at the front. Shifting an array on each removal may cost O(n²).",
  "4 3 0=3|0 1 0=-1|7 0 0 4=4|1 2 3=1|0=-1",
  "Microsoft",
);
task(
  8,
  0,
  "First Occurrence",
  "Read x then sorted integers on line two. Print the first zero-based position of x or -1.",
  nums,
  "Find the leftmost value at least x.",
  "Use lower bound with a half-open interval and verify equality at the end. Search takes O(log n) after input versus a linear scan.",
  "2/1 2 2 5=1|0/1 2=-1|3/3=0|5/2 3=-1|-1/-2 -1 -1=1",
  "Google",
);
task(
  9,
  1,
  "Inversion Count",
  "Read a line of integers. Print the number of index pairs i < j with a[i] > a[j].",
  nums,
  "Count cross-half pairs when merging.",
  "When the right head is smaller, add the remaining left length to the count. Merge sort achieves O(n log n) versus checking all pairs.",
  "3 1 2=2|1 2 3=0|3 3 1=2|5 4 3 2 1=10|1=0",
  "Google",
);
task(
  10,
  0,
  "Digit Sum",
  "Read a nonnegative integer. Print the sum of its decimal digits.",
  "0 ≤ n ≤ 10^15",
  "Peel off the last digit.",
  "Add n modulo 10 to the digit sum of n divided by 10, stopping at zero. An iterative loop also takes O(log n) time with constant stack space.",
  "234=9|9=9|0=0|1000001=2|9876=30",
  "Microsoft",
);
task(
  11,
  2,
  "Queens on a Board",
  "Read n. Print the number of arrangements of n nonattacking queens on an n by n board. Count rotations and reflections separately.",
  "1 ≤ n ≤ 11",
  "Place a single queen in each row.",
  "Track occupied columns and diagonal sums and differences while backtracking. This prunes the n! permutation search. Bit masks reduce the work of finding open columns.",
  "4=2|1=1|2=0|5=10|8=92",
  "Google",
);
task(
  12,
  1,
  "Meeting Room",
  "Read one or more lines of start and finish integers. Print the largest number of non-overlapping meetings in one room. Touching endpoints are allowed.",
  "Up to 100000 meetings, 0 ≤ start < end ≤ 10^9",
  "Which meeting frees the room first?",
  "Sort by finish time and accept the next compatible interval. Exchanging the first choice preserves an optimum. O(n log n) beats enumerating subsets.",
  "1 4/2 3/3 5=2|1 2/2 3=2|0 6/1 3/2 4/4 5=2|1 9=1|0 1/0 1=1",
  "Amazon",
);
task(
  13,
  0,
  "Tree Height",
  "Read a complete binary tree as a line of values in level order. Print its height measured in nodes.",
  nums,
  "Each layer holds up to twice as many nodes as the previous layer.",
  "Count how many times the size can be halved before reaching zero. A breadth-first traversal also works and visits each node.",
  "1 2 3=2|7=1|1 2 3 4=3|1 2 3 4 5 6 7 8=4",
  "Microsoft",
);
task(
  14,
  1,
  "Search Tree Depth",
  "Insert distinct integers from one line into an initially empty binary search tree. Print the depth of the last inserted key. Root depth is zero.",
  "1–2000 distinct keys in [-10000,10000].",
  "Take the left branch for a smaller key.",
  "Simulate insertion and count edges followed for the last node. Worst-case O(n²). An ordered map can use the deeper predecessor or successor to derive each new depth in O(log n).",
  "4 2 8 1=2|7=0|1 2 3 4=3|9 5 10 7 6=3",
  "Amazon",
);
task(
  15,
  1,
  "Kth Largest",
  "Read k then a line of integers. Print the kth largest value counting duplicates.",
  nums + " 1 ≤ k ≤ length.",
  "Keep only the k largest elements seen.",
  "Use a size-k min-heap and return its root. This costs O(n log k) versus sorting all values in O(n log n).",
  "2/4 1 3=3|1/2 2=2|3/-1 -3 -2=-3|2/7 5 7=7",
  "Google Amazon",
);
task(
  16,
  1,
  "Minimum Hops",
  "Read n then lines of undirected edges u v. Print the minimum edge count from 0 to n-1, or -1 if unreachable.",
  "1 ≤ n ≤ 100000. Up to 200000 edges. Vertices are numbered from zero.",
  "Visit immediate neighbors before more distant ones.",
  "Run BFS from 0 and assign each neighbor its first distance. This takes O(V+E). Dijkstra also works but a heap is unnecessary.",
  "4/0 1/1 3=2|3/0 1=-1|1=0|4/0 2/2 1/1 3/3 0=1|3/2 1/1 0=2",
  "Google",
);
task(
  17,
  1,
  "Coin Change",
  "Read an amount and then a line of positive coin denominations. Print the fewest coins needed with unlimited supply, or -1 if impossible.",
  "0 ≤ amount ≤ 10000, 1–100 denominations ≤ 10000.",
  "Solve smaller amounts first.",
  "Set dp[0] to zero and minimize 1 + dp[x-c] for every usable coin. This takes O(amount × types). Memoized recursion computes the same states on demand.",
  "11/1 2 5=3|3/2=-1|0/1=0|6/1 3 4=2|7/2 4=-1",
  "Microsoft Amazon",
);
task(
  18,
  0,
  "Set Bits",
  "Read an integer. Print the number of ones in its binary expansion.",
  "0 ≤ n ≤ 2^31 - 1",
  "What does subtracting one do to the rightmost one?",
  "Clear the lowest one using n & (n-1) until zero. Alternatively test each bit individually.",
  "13=3|0=0|255=8|1024=1|15=4",
  "Amazon Adobe",
);
task(
  19,
  1,
  "Prefix Count",
  "Read a prefix then a line of space-separated words. Print how many words start with the prefix, counting duplicates.",
  word + " Total length ≤ 100000.",
  "Store a count along each prefix path.",
  "Build a trie with subtree counts to answer repeated queries in prefix length time. A single query can simply scan all words.",
  "ca/car cat dog=2|z/apple=0|a/a a ab=3|tea/te team tease=2",
  "Google",
);
task(
  20,
  2,
  "Range Ledger",
  "Read initial integers on line one. Subsequent lines are set i x (replace index i) or sum l r (inclusive). Print query answers on one line separated by spaces.",
  nums +
    " Up to 100000 operations, valid zero-based indices, at least one sum.",
  "Store sums of adjacent segments.",
  "Build a segment tree and update ancestors after each change. Both operations take O(log n) time. A Fenwick tree also works with delta updates.",
  "1 2 3/sum 0 2/set 1 4/sum 1 2=6 7|4/sum 0 0=4|1 0 -1/set 2 8/sum 0 2=9|3 4/set 0 0/sum 0 0/sum 1 1=0 4",
  "Google",
);
task(
  21,
  1,
  "Connected Components",
  "Read n followed by zero or more lines of undirected edges u v. Print the number of connected components including isolated vertices.",
  "1 ≤ n ≤ 100000. Up to 200000 edges. Vertices are numbered from zero.",
  "Begin with one set per vertex.",
  "Union endpoints of each edge and decrement a counter on successful merges. With compression and union by size this costs nearly linear time. DFS over adjacency lists also works.",
  "5/0 1/1 2/3 4=2|4=4|3/0 1/1 2/2 0=1|2/0 1/0 1=1",
  "Amazon",
);
task(
  22,
  2,
  "Cheapest Route",
  "Read n then directed edges u v cost, one per line. Print the minimum cost from 0 to n-1 or -1 if unreachable.",
  "1 ≤ n ≤ 100000. Up to 200000 edges. Vertices are numbered from zero. Costs are integers in [0,10000].",
  "Process the smallest known distance first.",
  "Use Dijkstra with a min-heap and ignore stale entries for O((V+E) log(E+1)) time. Bellman-Ford uses O(VE) but handles negative edges.",
  "3/0 1 2/1 2 3/0 2 7=5|2/1 0 8=-1|1=0|3/0 1 0/1 2 0=0|3/0 1 7/0 1 2/1 2 1=3",
  "Google Microsoft",
);
task(
  0,
  1,
  "Maximum Subarray",
  "Read a line of integers. Print the maximum sum of a nonempty contiguous subarray.",
  nums,
  "Decide whether to extend the previous run or start over.",
  "Keep the best sum ending here and the best seen anywhere. This linear scan replaces testing every subarray.",
  "-2 1 -3 4 -1 2 1 -5 4=6|1=1|-3 -1=-1|5 -1 4=8",
  "Microsoft Amazon",
);
task(
  6,
  0,
  "Valid Parentheses",
  "Read a string of round, square and curly brackets. Print YES if all pairs are properly nested, else NO.",
  "1 to 100000 brackets.",
  "Match the most recent unmatched opening bracket.",
  "Push opening brackets and verify each closer against the top. A linear scan beats repeatedly removing adjacent pairs.",
  "([])=YES|([)]=NO|{[]}=YES|((=NO|}=NO",
  "Google Amazon",
);
task(
  3,
  1,
  "Longest Unique Substring",
  "Read a word. Print the maximum length of a contiguous substring with no repeated character.",
  word,
  "Shrink the left side when a character repeats.",
  "Store last seen positions and advance the left endpoint past any duplicate inside the window. O(n) time versus enumerating substrings.",
  "abcabcbb=3|bbbb=1|abba=2|pwwkew=3|abcdef=6",
  "Google",
);
task(
  17,
  2,
  "Common Subsequence",
  "Read two lowercase words on separate lines. Print the length of their longest common subsequence.",
  "Each length is between 1 and 1000.",
  "Compare the last characters of two prefixes.",
  "Use a table of prefix pairs, extending diagonal matches or taking the best shorter prefix. O(mn) time and two rows of memory replace exponential recursion.",
  "abcde/ace=3|a/b=0|abc/abc=3|aba/baa=2",
  "Microsoft",
);
export async function seed() {
  const now = new Date();
  await Lesson.bulkWrite(
    lessons.map(([algorithm, concept, code, pre], order) => ({
      updateOne: {
        filter: { topic: topics[order] },
        update: {
          $setOnInsert: {
            algorithm,
            concept,
            code,
            createdAt: now,
            updatedAt: now,
            prerequisite: pre === undefined ? "" : topics[pre],
            order,
          },
        },
        upsert: true,
        timestamps: false,
      },
    })),
  );
  await Problem.bulkWrite(
    tasks.map((t) => ({
      updateOne: {
        filter: { slug: t.slug },
        update: {
          $setOnInsert: new Problem({
            ...t,
            createdAt: now,
            updatedAt: now,
          }).toObject(),
        },
        upsert: true,
        timestamps: false,
      },
    })),
  );
}
