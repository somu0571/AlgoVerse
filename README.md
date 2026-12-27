# AlgoVerse

**One Platform. Every Algorithm. Unlimited Possibilities.**

AlgoVerse is a web application for learning data structures and algorithms (DSA). Follow a lesson, replay an algorithm one step at a time, solve a related problem in Monaco, and track your progress across practice sessions and timed contests.

The starter curriculum includes **23 lessons**, **27 coding problems**, **56 visualizations**, and **5 editor languages**. Administrators can edit the curriculum and add problems after installation.

| I want to… | Start here |
| --- | --- |
| Run the application on my machine | [Quick start](#quick-start) · [Configuration](#configuration) |
| Try a lesson, solve a problem, or trace code | [First learning session](#first-learning-session) · [Curriculum](#curriculum) · [Visualizer and Java tracer](#visualizer-and-java-tracer) |
| Understand what counts toward my progress | [Progress and recommendations](#progress-and-recommendations) · [Contests and ratings](#contests-and-ratings) |
| Teach a class or manage content | [Community and classrooms](#community-and-classrooms) · [Administration](#administration) |
| Connect an external service | [Judge0](#judge0) · [Gemini mentor](#gemini-mentor) · [Account services](#account-services) |
| Work on the codebase | [Architecture](#architecture) · [API reference](#api-reference) · [Development and testing](#development-and-testing) |
| Put an instance online | [Deployment](#deployment) · [Troubleshooting](#troubleshooting) · [License](#license) |

## Quick start

### Prerequisites

- **Node.js 24 or later** and npm. The project has been tested with Node.js 24 and npm 11.
- A browser for the web app. The automated browser suite uses Chrome or Chromium.
- Access to the npm registry for installation. The first local database startup may also need to download a MongoDB binary.

Run these commands from the directory containing the root [package.json](package.json) and [package-lock.json](package-lock.json).

```sh
node --version
npm --version
npm ci
npm run dev
```

On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks `npm.ps1`. One install at the root covers the workspaces. You can start with the defaults, without creating an environment file.

| Service | Local address | What to expect |
| --- | --- | --- |
| Web app | [http://localhost:5173](http://localhost:5173) | Public homepage, sign-up and login |
| API through Vite | [http://localhost:5173/api/health](http://localhost:5173/api/health) | `{"ok":true}` once MongoDB is connected |
| API directly | [http://127.0.0.1:4000/api/health](http://127.0.0.1:4000/api/health) | The same check without the Vite proxy |

Vite may be ready before the API finishes initializing MongoDB and inserting the starter content. Wait for `AlgoVerse API listening on 4000` in the terminal. Stop both services with **Ctrl+C** in that terminal.

### What works with the defaults

| Capability | Setup |
| --- | --- |
| Password accounts, onboarding, lessons, problem browsing, notes and bookmarks | Available with the local database |
| Public sorting preview, full visualizer, Java tracer and Monaco editing | Available without an execution provider |
| Community, groups, dashboards, assignments and contest organization | Available locally. Educator and administrator features require the corresponding role. |
| Running code, graded submissions and scored solves | Requires a reachable [Judge0 service](#judge0) |
| Personalized AI hints, code review and mock interview conversations | Requires a [Gemini API key](#gemini-mentor) |
| Email verification and password recovery | Development prints links to the API terminal when SMTP is absent. Production needs SMTP. |
| Google sign-in | Requires both Google OAuth settings |
| Rankings | MongoDB supplies the data. Redis can cache results for 30 seconds. |

The health endpoint checks the database connection. Test each external integration separately.

## First learning session

### Try the platform

1. Open the homepage and choose **Try the visualizer**. Click **Next step** to compare adjacent bars, then play or scrub through the sort.
2. Choose **Get Started** and create an account with an email address and a password of 10–128 characters.
3. Complete the nine onboarding screens. Choose **Python** as your first language and **Arrays** as an interest to follow this walkthrough.
4. Review **Your plan** and choose **Start Learning**. In **Learn DSA**, open **Arrays**, inspect the Python example, and follow **Visualize Traversal**.
5. Select **Mark complete** to record the lesson. Open **Running Total** from the practice assignment. You can bookmark the problem and save a private note before submitting code.

### Solve Running Total

The exercise reads one line of space-separated integers and prints their sum. In the Python editor, replace the starter code with the following program.

```python
values = map(int, input().split())
print(sum(values))
```

With Judge0 configured, select **Custom input**, enter `4 -2 7`, and choose **Run**. The output should be `9`. Turn off custom input to run the public examples, then choose **Submit** to evaluate the full test set.

| Action | Cases evaluated | Effect on progress |
| --- | --- | --- |
| Run | Public examples | Displays expected and actual output without recording an attempt |
| Run with custom input | Your input only | Displays output or diagnostics. Successful execution returns `Completed`. |
| Submit | Stored public and hidden cases, even if custom input is checked | Records a returned verdict in **History**. The first acceptance adds a solved problem. |
| Submit from a joined, active contest | The contest problem’s stored cases | Also contributes to that contest’s standings |

The editor keeps a separate browser draft for each account, problem and language. **History** can restore a submitted program into the editor. Restoring replaces the current draft for that language. Copy any work you want to keep first.

### Find a page

All workspace paths below require a signed-in account with completed onboarding.

| Page | Path | Main actions |
| --- | --- | --- |
| Dashboard | `/app` | Continue learning, view daily and weekly challenges, open assignments and check recent activity |
| Learn DSA | `/app/learn` | Review prerequisites, examples and practice assignments |
| Practice problems | `/app/practice` | Search by title or topic, filter by difficulty or collection, and revisit bookmarks |
| Coding workspace | `/app/practice/two-sum` | Edit code, run examples, submit, read hints and editorials, save notes and ask the mentor |
| Visualizer | `/app/lab` | Edit input, generate steps and inspect state |
| Code tracer | `/app/trace` | Trace a supported Java loop and compare variable values |
| Compete | `/app/arena` | Join or create rounds, inspect standings, review history and practice finished problems |
| AI mentor | `/app/mentor` | Ask for progressive hints, a dry run or an interview question |
| Interview prep | `/app/prep` | Practice by pattern or company, create a timed assessment and review medium/hard coverage |
| Community | `/app/community` | Post, reply, follow learners, join groups and report content |
| Analytics | `/app/analytics` | Compare submission periods, review the calendar and inspect rating changes |
| Profile and settings | `/app/profile`, `/app/settings` | Review achievements, change preferences, manage verification and share progress |
| Educator | `/app/class` | Publish assignments and review shared reports |
| Administration | `/app/admin` | Manage accounts, problems, lessons and reports |

## Curriculum

Each lesson includes a short explanation, a Python example, a suggested prerequisite where applicable, a visualization and related exercises. The roadmap is ordered, and learners can open topics directly.

| Topic | Starter exercises |
| --- | --- |
| Arrays | Running Total, Maximum Subarray |
| Strings | Mirror Word |
| Two Pointers | Sorted Pair |
| Sliding Window | Best Window, Longest Unique Substring |
| Hashing | Two Sum |
| Linked Lists | Reverse Chain |
| Stacks | Next Taller, Valid Parentheses |
| Queues | Ticket Line |
| Searching | First Occurrence |
| Sorting | Inversion Count |
| Recursion | Digit Sum |
| Backtracking | Queens on a Board |
| Greedy Algorithms | Meeting Room |
| Trees | Tree Height |
| Binary Search Trees | Search Tree Depth |
| Heaps | Kth Largest |
| Graphs | Minimum Hops |
| Dynamic Programming | Coin Change, Common Subsequence |
| Bit Manipulation | Set Bits |
| Tries | Prefix Count |
| Segment Trees | Range Ledger |
| Disjoint Set Union | Connected Components |
| Advanced Graph Algorithms | Cheapest Route |

Company labels are independent practice themes and imply no endorsement. The **Blind 75** and **NeetCode 150** filters show related exercises available in this bank. The full [Blind 75](https://neetcode.io/practice/practice/blind75) and [NeetCode 150](https://neetcode.io/practice/practice/neetcode150) lists are external resources. Interview readiness shows the share of medium and hard exercises solved.

## Visualizer and Java tracer

### Explore an algorithm

Choose a family and an algorithm in **Visualizer**. The input field shows the expected format and a working example. After editing the input, choose **Generate steps**. Use play, pause, previous, next, reset, playback speed or the timeline slider. Each frame shows an explanation, active positions and the variables relevant to that operation.

| Family | Available demonstrations |
| --- | --- |
| Arrays | Initialization, traversal, insertion, deletion, linear search, binary search, two pointers, sliding window |
| Sorting | Bubble, selection, insertion, merge, quick and heap sort |
| Linked lists | Singly linked, doubly linked and circular lists, insertion, deletion and reversal |
| Stacks | Push, pop, peek, monotonic stack and next greater element |
| Queues | Enqueue, dequeue, circular queue, deque and priority queue |
| Trees | Binary tree, BST insertion and deletion, inorder, preorder, postorder and level order |
| Graphs | BFS, DFS, Dijkstra, Bellman-Ford, Prim and Kruskal |
| Recursion and backtracking | Fibonacci recursion tree, N-Queens, 4×4 Sudoku and maze solving |
| Dynamic programming | Fibonacci, 0/1 knapsack, longest common subsequence, longest increasing subsequence and coin change |
| Greedy | Activity selection, interval scheduling, fractional knapsack and minimum platforms |

### Inputs to try

| Algorithm | Paste into the input field | What to look for |
| --- | --- | --- |
| Binary search | `7 1 3 4 7 9 13` | The first number is the target. Observe how the search interval shrinks. |
| Array insertion | `2 9 3 4 7 1` | Insert `9` at zero-based index `2` in `3 4 7 1`. |
| Sliding window | `2 3 4 7 1 8` | The first number sets the window width. The sums are 7, 11, 8 and 9. |
| BST deletion | `8 4 12 2 6 10 15 4` | The last key requests deletion of `4`, which has two children. |
| Dijkstra | `4 0:1:2 1:2:1 0:2:6 2:3:4` | Distances from vertex 0 are 0, 2, 3 and 7. |
| 0/1 knapsack | `7 1:1 3:4 4:5 5:7` | Capacity comes first, then `weight:value` pairs. The best value is 9. |
| Sudoku solver | `1004 0410 0140 4001` | Each token is one row. Zero marks an empty cell. |

For graphs, the first number sets the vertex count from 1 to 12. Edges use `from:to:weight` and vertices start at zero. **Edit graph** lets you add or remove vertices and edges. Bellman-Ford uses directed edges and accepts negative weights. The other graph demonstrations use undirected edges.

The [visualization engine](frontend/src/engine.ts) caps input at 500 characters and 32 tokens, and each run at 4,000 frames. Individual algorithms have tighter limits. For example, N-Queens accepts board sizes 1–8. Complexity labels describe the illustrated algorithm. Storing a complete timeline for backward playback adds memory overhead.

### Trace Java code

Open **Code tracer** and choose **Load example**, or use **Trace Java** from a Java problem. The tracer parses a restricted program shape in the browser and simulates its state changes. It does not compile or execute arbitrary source.

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {4, 8, 2, 7};
        int sum = 0;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            System.out.println(sum);
        }
    }
}
```

Choose **Build trace**. The running sums are `4`, `12`, `14` and `21`. Enter `1 3 -2` as the optional array override and rebuild to see `1`, `4` and `2`. Inspect the current line, array index, stack, variable changes, output and operation growth.

The [parser](frontend/src/trace.ts) accepts a literal `int[]` with up to 32 signed 32-bit integers, one optional integer accumulator, and a zero-based forward loop using `i < a.length` and `i++`. The loop supports 1–8 statements using `=`, `+=` or `-=` with the current element, or `System.out.println` of a variable or element. Keep each statement and closing brace on its own line. Imports, scanner input, nested loops and arbitrary method calls fall outside this subset.

## Progress and recommendations

### Onboarding

New accounts pass through welcome, profile, experience, languages, goals, daily target, interests, learning style and a summary. The institution field is optional. Review the summary before finishing. Returning learners resume an unfinished profile or open the dashboard directly. Use **Settings → Edit learning preferences** to change the plan later.

The server stores saved steps and answers. The browser also retains unfinished onboarding drafts. Clearing site data removes local drafts and theme preferences. Logging out alone leaves browser storage in place.

| Preference | Effect |
| --- | --- |
| Complete Beginner or Beginner | Prioritizes Easy problems |
| Intermediate | Prioritizes Medium problems |
| Advanced | Prioritizes Hard problems |
| Language order | The first supported selection becomes the editor default. Selecting only Other falls back to Python. |
| Daily target | Maps to 15, 30, 60, 120 or 150 minutes. The final value represents More than 2 hours. |
| Learning style | Can direct **Continue learning** to a visualizer, coding problem, mentor or lesson |

The [recommendation function](shared/src/index.ts) excludes solved problems. It adds 5 points for matching difficulty, 4 for a selected topic, 2 for a completed lesson on that topic and 2 for previous unsuccessful submissions in the topic. A topic is flagged for review when unsuccessful submissions outnumber distinct problems solved in that topic.

### Activity and rewards

- **Solved** counts distinct problem slugs with an accepted submission. **Acceptance** divides accepted submissions by all recorded submissions, including repeat attempts.
- **Study time** comes from approximately one-minute check-ins while a learning, practice, visualization, tracing, mentor or preparation page is visible. The first check-in starts the interval.
- **Streaks** count consecutive UTC days with a submission or credited study time. Yesterday’s streak remains visible while today is still empty.
- **Analytics** compares 7, 14 or 30 days with the preceding period of equal length. The submission calendar covers 20 weeks.

| Achievement | XP |
| --- | ---: |
| Complete a distinct lesson | 20 |
| Solve a distinct problem | 50 |
| Complete each set of five lessons | 50 bonus |
| Receive a rank in a rated contest | 30 |

Everyone starts at level 1. Each 250 XP adds one level. For example, five completed lessons and two unique solves earn `5 × 20 + 50 + 2 × 50 = 250 XP`, reaching level 2. Badges include First lesson, First solve, Pathfinder, Double digits, Contender and DSA scholar.

## Contests and ratings

| Format | Who creates it | Participation | Rated |
| --- | --- | --- | --- |
| Weekly | Scheduler | Open to onboarded accounts | Yes |
| Open | Administrator | Open to onboarded accounts | Yes |
| Virtual | Learner | Private solo round | No |
| Battle | Learner | Creator and the first opponent to join | No |
| Class | Educator or administrator | Matching institution | No |

Weekly rounds run Monday to Monday starting at 00:00 UTC. The scheduler prepares the current and next week. Custom events accept 1–12 distinct available problems and a duration of 5–300 minutes.

To compete, join a round and open the problem **from the contest page** once the round starts. This includes the contest ID with the submission. A normal practice submission for the same exercise does not enter the standings. After the round, open **History** in the arena to practice unfinished problems.

### Worked scoring example

Standings sort by the most distinct accepted problems, then by the lowest total penalty. Each solved problem contributes elapsed seconds from contest start to the first accepted submission, plus 1,200 seconds for each earlier failed submission on that problem. The API timestamps submissions before waiting for Judge0. Unsolved problems add no penalty.

A learner solves problem A at minute 10 after one failed attempt, then solves B at minute 25 on the first try. The result is **2 solves and 3,300 penalty seconds**, or `600 + 1,200 + 1,500`. Equal solve counts and equal penalties share the same rank.

Ratings begin at 1200. For rated rounds, [arena.ts](backend/src/arena.ts) compares each participant with every other participant, scoring a win as 1, a tie as 0.5 and a loss as 0. The change is 32 times the average difference between the actual and expected scores, rounded to an integer. Two equally rated players with distinct ranks gain and lose 16 points respectively. A solo participant has zero rating change.

The scheduler runs every minute. A rated round becomes eligible for rating updates more than 100 seconds after its end. Rating history and notifications can therefore appear a few minutes after the countdown reaches zero.

## Community and classrooms

Use **Community** to publish a discussion, share a solution, or propose a challenge. Attach a related problem to give readers a direct link. Replies belong to a top-level post. Follow a learner from their profile to see their public posts in **Following**.

Study groups are discoverable. Join a group to read and write its posts. Authors can remove their own posts. Reports go to the administrator queue for review. The notification panel includes follows, replies and rated contest results.

### Set up a class

1. Have the educator and learners enter the same institution name in their profiles. Use consistent spelling and capitalization.
2. An administrator assigns the educator role. Set the institution before promotion, because educators cannot change that field through their own preferences.
3. In **Educator**, enter an assignment title, a future due date and 1–12 problems. Publishing makes the assignment visible on dashboards at that institution.
4. For a timed event, open **Compete → New contest** and choose **Class**.
5. Each student who wants to share results opens **Settings → Share progress** and selects the educator. **Stop sharing** withdraws access to that report.

Assignment visibility depends on the institution name. Individual reports additionally require the student to opt in to the specific educator. Reports show completed lessons and solved problem identifiers. Assignment coverage uses existing solves, so a problem solved before publication can already appear complete.

> Institution names are self-declared. Verify enrollment independently before using this system for restricted coursework. Public learner profiles expose the display name, avatar, institution and aggregate achievements to signed-in learners.

## Administration

### Create the first administrator

Register a normal account and finish onboarding. From a trusted operator shell, use the same database settings as the running API. If the API manages the local database in `.local/database`, stop it first to release the directory lock.

```sh
npm start -- promote your-account@example.com
```

Replace the address with the registered account email. The command connects to the database, grants the role and exits. Restart the app if you stopped it. Sign in again and open **Administration**. A missing or incomplete account produces `No completed account with that email.`

| Area | Administrator actions |
| --- | --- |
| Users | Assign student, educator or admin roles. Disable or enable another account. An account update revokes that user’s sessions. |
| Problems | Create or update a problem by slug, maintain its public and hidden cases, or archive it. |
| Lessons | Edit the concept text and code example for an existing topic. |
| Reports | Review a reported post, dismiss the report or remove the post. |
| Contests | Create a rated Open contest in the arena or cancel an upcoming custom event. |

### Add a coding problem

Open **Administration → Problems**. Choose an existing problem to edit or duplicate, or enter a complete JSON object. Saving an existing slug updates that record and makes it active. Use a fresh slug for a different exercise so historical submissions keep their original meaning.

```json
{
  "slug": "positive-count",
  "title": "Count Positive Values",
  "topic": "Arrays",
  "difficulty": "Easy",
  "companies": [],
  "statement": "Read one line of space-separated integers. Print how many are strictly greater than zero.",
  "constraints": "1 to 1000 integers, each between -10000 and 10000.",
  "hints": ["Does zero satisfy the comparison?"],
  "editorial": "Scan the values once. Increment a counter only when the current value is positive. This takes O(n) time and O(1) extra space.",
  "tests": [
    { "input": "-2 0 3 8", "output": "2", "hidden": false },
    { "input": "0 -1 -5", "output": "0", "hidden": true }
  ]
}
```

- Slugs contain 2–60 characters, begin with a lowercase letter and use lowercase letters, digits and hyphens.
- Use a topic from the [curriculum](#curriculum) and one of `Easy`, `Medium` or `Hard`. Supply 1–8 hints and 2–20 cases, including at least one public and one hidden case.
- Input and output are strings. Use `\n` within a JSON string for line breaks. Each can contain up to 10,000 characters. Keep expected output within the judge adapter’s 8,192-character comparison limit.
- Place public cases first so a failed sample can provide diagnostics before the judge reaches hidden cases.
- Archiving is blocked while a contest or assignment with a future end or due date references that slug.

The starter cases and the example above are visible to anyone with source access. Replace them with unpublished cases before using a problem for graded assessment.

## Configuration

The API loads `.env` from the workspace root. For a new installation, create this file only if you need overrides. If it already exists, edit only the keys you need and preserve the existing values. Restart the API after changes.

<details>
<summary>Local development template for a new .env file</summary>

```dotenv
NODE_ENV=development
APP_ORIGIN=http://localhost:5173
PORT=4000
TRUST_PROXY=0
JWT_SECRET=
MONGODB_URI=
MONGOMS_SYSTEM_BINARY=
REDIS_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SMTP_URL=
MAIL_FROM=
JUDGE0_URL=
JUDGE0_KEY=
JUDGE0_KEY_HEADER=X-Auth-Token
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.1-flash-lite
```

</details>

Empty credential fields leave their integrations unconfigured. Keep credentials in the API environment. Avoid putting them in frontend variables, source code, screenshots or example submissions.

| Variable | Development default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Development behavior | Set to `production` to enforce production startup checks and secure cookies. |
| `APP_ORIGIN` | `http://localhost:5173` | Exact browser origin without a trailing slash. Used for CORS, origin checks, OAuth callbacks and email links. |
| `PORT` | `4000` | API port. If you change it locally, update both Vite proxy targets in [vite.config.ts](frontend/vite.config.ts). |
| `TRUST_PROXY` | `0` | Set to `1` for one trusted reverse-proxy hop. Verify the actual forwarding path in your deployment. |
| `JWT_SECRET` | Generated at startup | A stable secret preserves sessions across restarts. Production requires at least 40 characters. |
| `MONGODB_URI` | Managed local process | Connection string including the target database. Required in production. |
| `MONGOMS_SYSTEM_BINARY` | Auto-detected | Optional absolute path to a compatible `mongod` executable for the local database and tests. |
| `REDIS_URL` | Unset | Optional Redis connection for the rankings cache. |
| `GOOGLE_CLIENT_ID` | Unset | OAuth web client ID. |
| `GOOGLE_CLIENT_SECRET` | Unset | OAuth web client secret. Both Google settings enable the login button. |
| `SMTP_URL` | Unset | SMTP connection URL for verification and password recovery. |
| `MAIL_FROM` | Unset | Sender address accepted by the configured SMTP service. |
| `JUDGE0_URL` | Unset | Base URL of the isolated Judge0 API, without a submissions path. |
| `JUDGE0_KEY` | Unset | Credential sent to the judge when configured. |
| `JUDGE0_KEY_HEADER` | `X-Auth-Token` | Header name expected by the chosen judge deployment. |
| `GEMINI_API_KEY` | Unset | Server credential used for mentor requests. |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` | Streaming model identifier. Check the [Gemini model catalog](https://ai.google.dev/gemini-api/docs/models) for availability in your project. |

Generate a random value for `JWT_SECRET` with Node.js. Store the output privately and keep the same value across restarts. Changing it invalidates existing login cookies.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

### Database choices

**Automatic local MongoDB.** When `MONGODB_URI` is empty outside production, [db.ts](backend/src/db.ts) starts a separate `mongod` process. It checks `MONGOMS_SYSTEM_BINARY` first, then the standard Windows MongoDB 8.3 installation path. Otherwise the database library can download its binary to a per-user cache. Development data persists under `.local/database`. Use a compatible binary when reopening that directory.

**Existing MongoDB.** To use a separately managed local server, set `MONGODB_URI=mongodb://127.0.0.1:27017/algoverse`. For Atlas, provide the connection string for a dedicated application database. The API initializes indexes, inserts missing seed content, and prepares weekly rounds on startup. It preserves edited seed records. Switching the URI changes which data you see. It does not migrate accounts or submissions.

**Redis.** Set `REDIS_URL` to cache the top 100 rankings for each scope. Without Redis, rankings come directly from MongoDB. Sessions are stored in MongoDB in both configurations.

## Account services

### Passwords and sessions

The API hashes passwords with scrypt. A successful login sets the `av` cookie with a signed, seven-day JWT. The API also checks a revocable session record and the current account state. The cookie uses `HttpOnly` and `SameSite=Lax`, with `Secure` enabled in production. Logout revokes the current session. A successful password reset revokes all sessions for the account.

Onboarding completion controls access to the main workspace. Email verification is tracked separately. A user can complete onboarding before verifying an address.

### Verify an address or reset a password

- **Local development** — With no SMTP configuration, look for `Local mail preview` in the API terminal after sign-up, a verification resend or a recovery request. Open the link in the browser. Treat these links as private.
- **Production** — Set `SMTP_URL` and `MAIL_FROM`. Use **Settings → Resend verification link** or **Forgot password?** on the login page. Check actual delivery in a staging mailbox.

Each link carries a single-use token and expires after 30 minutes. Issuing another link of the same kind replaces the previous one. The recovery page gives a generic response even if the supplied address has no account.

### Google OAuth

Configure a web OAuth client and register the callback for each environment. The development callback is `http://localhost:5173/api/auth/google/callback`. In production use `https://your-frontend.example/api/auth/google/callback` with the actual frontend domain.

Set both Google variables, restart the API, and choose **Continue with Google**. The API checks the OAuth state and the returned identity. If an existing password account uses the same address, verify that account before linking Google.

## Judge0

The [judge adapter](judge-service/src/judge.ts) runs inside the API and communicates over HTTP with a separately operated [Judge0 CE](https://ce.judge0.com/) service. Student programs run on the external workers. This repository does not provision those workers or provide a local execution fallback.

### Connect and verify a judge

1. Deploy the judge on isolated compute. Restrict access to the judge API. Keep application credentials, internal services and the application database out of reach of submission workers.
2. Compare the judge’s available languages with the IDs below. If your deployment uses different IDs, update the adapter mapping.
3. Set `JUDGE0_URL` and, when required, `JUDGE0_KEY` and `JUDGE0_KEY_HEADER`. Restart the API.
4. Try the [Running Total walkthrough](#solve-running-total). Verify a successful program, a wrong answer and a compilation error. Confirm that hidden results omit input, expected output and diagnostics.

| Editor language | Judge0 ID |
| --- | ---: |
| Python | 71 |
| Java | 62 |
| C++ | 54 |
| JavaScript | 63 |
| C | 50 |

### Evaluation contract

The API accepts up to 40,000 characters of source and 10,000 characters of custom input. It sends each case separately, appends a newline to standard input, polls the submission token every 350 ms, and stops at the first failed case. The overall HTTP evaluation has a 90-second deadline.

| Requested worker setting | Value |
| --- | --- |
| CPU time | 2 seconds per case |
| Wall time | 6 seconds per case |
| Memory | 262,144 KiB, or 256 MiB |
| Maximum file size | 64 KiB |
| Submission network access | Disabled |

Verify that the deployed workers enforce these limits. The adapter decodes up to 8,192 characters per returned text field, trims trailing whitespace and normalizes CRLF line endings for comparison. It reports the maximum time and memory observed across attempted cases. Memory-limit classification uses diagnostics and reported usage.

Graded verdicts include `Accepted`, `Wrong Answer`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Runtime Error` and `Compilation Error`. A missing judge configuration returns HTTP 503. A failed provider request returns HTTP 502. Neither creates a graded submission.

## Gemini mentor

Set `GEMINI_API_KEY` and choose a compatible `GEMINI_MODEL`. Open **AI mentor** for a general conversation or the **AI mentor** tab in a coding problem for a problem-specific thread.

Choose Beginner, Intermediate or Advanced mode. For a first interaction, try *Give me one hint for finding the first occurrence of a number in a sorted array. Let me propose the next step.* In the editor, check **Include editor code** only when you want to share your draft for review.

The API sends the question, teaching mode, selected learning preferences, up to six prior exchanges in the thread, up to eight recently unsuccessful problem slugs, and the current public problem description when applicable. It can also include up to 20,000 characters of explicitly selected source. Review the question and any code for sensitive information before sending.

The [Gemini client](backend/src/gemini.ts) consumes [streamGenerateContent](https://ai.google.dev/api/generate-content). The API relays text as newline-delimited JSON, saves a completed answer with its question and aborts the provider request on disconnect or after 60 seconds. The UI can retrieve the last 20 exchanges in each thread. Without Gemini, lesson examples, editorials and built-in problem hints remain available.

## Architecture

The root npm workspace contains the web app, the API, shared TypeScript contracts and the Judge0 adapter. The application runs two development servers. MongoDB, Redis and the external providers have separate lifecycles.

```mermaid
flowchart LR
    Browser["React app and Monaco"]
    Worker["Visualization worker"]
    Trace["Java trace parser"]
    Proxy["Vite or Vercel rewrites"]
    API["Express and Socket.IO"]
    DB[("MongoDB")]
    Cache[("Redis, optional")]
    Adapter["Judge0 adapter"]
    Judge["Isolated Judge0 workers"]
    Gemini["Gemini API"]
    Identity["Google OAuth and SMTP"]

    Browser <--> Worker
    Browser --> Trace
    Browser <-->|HTTP and Socket.IO| Proxy
    Proxy <--> API
    API <--> DB
    API <--> Cache
    API --> Adapter
    Adapter <--> Judge
    API <--> Gemini
    API --> Identity
```

### Source map

| Source | Responsibility |
| --- | --- |
| [Frontend entry](frontend/src/main.tsx) and [workspace](frontend/src/Workspace.tsx) | React Router, session bootstrap, protected navigation, role-specific routes and Socket.IO |
| [Homepage](frontend/src/Homepage.tsx), [artwork](frontend/src/Art.tsx) and [shared UI](frontend/src/ui.tsx) | Public previews, SVG illustration, Framer Motion, Lucide, reusable controls and request helpers |
| [Account UI](frontend/src/Auth.tsx) and [learning pages](frontend/src/Learning.tsx) | Onboarding, curriculum, recommendations, problem filters, interview preparation and Recharts analytics |
| [Coding editor](frontend/src/Editor.tsx) and [mentor](frontend/src/Mentor.tsx) | Monaco language switching, submissions, history, notes and streaming chat |
| [Engine](frontend/src/engine.ts), [worker](frontend/src/worker.ts), [player](frontend/src/Lab.tsx) and [graph editor](frontend/src/GraphEditor.tsx) | State generation, playback, D3 scales and graph editing |
| [Arena](frontend/src/Arena.tsx) and [community pages](frontend/src/Social.tsx) | Events, standings, forums, learner profiles, classrooms and administration |
| [API startup](backend/src/index.ts) and [HTTP server](backend/src/server.ts) | Database initialization, scheduler, middleware, authorization, socket connections and error responses |
| [Authentication](backend/src/auth.ts), [learning](backend/src/learning.ts), [contests](backend/src/arena.ts) and [community](backend/src/community.ts) | HTTP route handlers and domain logic |
| [Database](backend/src/db.ts) and [seed data](backend/src/seed.ts) | Mongoose schemas, indexes, local database startup, optional Redis and initial curriculum |
| [Shared contracts](shared/src/index.ts) and [line reader](shared/src/lines.ts) | Zod validation, TypeScript types, recommendation rules and streaming utilities |
| [Judge adapter](judge-service/src/judge.ts) | Language IDs, job submission, polling, verdict classification and hidden-case filtering |

### Where data lives

| Location or model | Data |
| --- | --- |
| Browser local storage | Theme, unfinished onboarding drafts and per-account, per-problem, per-language source drafts |
| `User` | Email, authentication fields, role, onboarding state, embedded preferences, completed topics, notes, bookmarks, follows, educator choices, study totals and rating |
| `Session` and `Ticket` | Revocable sessions and one-time verification or recovery records with expiry indexes |
| `Lesson` and `Problem` | Ordered lesson content, prerequisites, problem slugs, statements, hints, editorials, tags and embedded cases |
| `Submission` | Owner, source, language, problem slug, optional contest, timestamp, verdict, resource use and filtered test results |
| `Contest` and `Participant` | Schedule, problem set, optional institution, enrollment, final rank and rating change |
| `Group`, `Post`, `Report` and `Notice` | Group membership, discussion threads, moderation queue and account notifications |
| `Chat` and `Assignment` | Mentor conversations by account and thread, and institution assignments with due dates |
| Redis | Short-lived ranking responses. Persistent ratings remain in MongoDB. |

The API computes XP, badges, streaks and charts from persisted activity. A user’s dashboard excludes hidden cases. Submission history selects source code only for the requesting user. The administrator problem editor includes all cases.

## API reference

Use the frontend origin with the `/api` prefix. All paths in the following tables are relative to that prefix. Send `Content-Type: application/json` for mutations, including an empty `{}` body for actions without parameters. Browser requests must use the configured origin and preserve the session cookie. The server accepts JSON bodies up to 160 KiB.

### Accounts

| Method and path | Request or result |
| --- | --- |
| `GET /health` | Returns `{"ok":true}` with HTTP 200 when MongoDB is connected, otherwise HTTP 503 |
| `GET /auth/me` | Returns `user`, `google` and `mail`. The user is `null` when signed out. |
| `POST /auth/signup` | `email` and `password`. Returns HTTP 201, the account and a session cookie. |
| `POST /auth/login` | `email` and `password`. Returns the account and a session cookie. |
| `POST /auth/logout` | Revokes the current session and clears the cookie |
| `GET /auth/google` and `GET /auth/google/callback` | Browser redirects for the OAuth flow |
| `POST /auth/recover` | `email` to request a password reset |
| `POST /auth/reset` | `token` and new `password` |
| `POST /auth/verify` | `token` from the verification link |
| `POST /auth/resend` | Signed-in account requests a new verification link |
| `PUT /auth/profile` | Signed-in account saves the full `prefs` object, zero-based `step` and optional `finish` flag |

Onboarding uses step numbers 0–8 in the API. During setup, send the full preference object with empty strings or arrays for unanswered fields. To finish, submit step 8 with all required answers. The exact option lists live in [shared/src/index.ts](shared/src/index.ts).

<details>
<summary>Example payload for completing onboarding</summary>

```json
{
  "step": 8,
  "finish": true,
  "prefs": {
    "displayName": "Ada",
    "avatar": "Orbit",
    "educationLevel": "Undergraduate",
    "institution": "",
    "experienceLevel": "Beginner",
    "preferredLanguages": ["Python", "Java"],
    "learningGoals": ["Improve problem-solving skills"],
    "dailyLearningTarget": "30 minutes",
    "interestedTopics": ["Arrays", "Graphs"],
    "learningPreferences": "Visual explanations"
  }
}
```

</details>

### Learning and competition

These endpoints require a valid session and completed onboarding.

| Method and path | Request or result |
| --- | --- |
| `GET /home` | Curriculum, active problems, public cases, activity, recommendations data, latest 20 submissions, assignments and alerts |
| `POST /lesson` | `topic` to record completion. Repeating the same topic does not add XP. |
| `POST /study` | Visible-page study check-in |
| `POST /save` | `slug` and either `note` up to 5,000 characters or Boolean `bookmark` |
| `GET /history?slug=running-total&page=1` | Ten of the caller’s submissions per page. Omit `slug` to include all problems. |
| `POST /judge` | `slug`, `language`, `code` and Boolean `submit`. Optional `custom` input for Run or `contest` ID for Submit. |
| `GET /mentor?thread=general` | Most recent 20 question and answer pairs in chronological order |
| `POST /mentor` | `room`, `mode`, `question` and optional `code`. Returns a stream of JSON lines. |
| `GET /arena` | Visible rounds, membership, participant count and problem slugs once the event starts |
| `POST /arena` | `kind`, `name`, `problems`, `minutes` and optional `start`. Returns the new contest ID. |
| `GET /arena/:id` | Standings for a visible contest |
| `POST /arena/:id/join` | Register for an eligible event |
| `DELETE /arena/:id` | Administrator cancels an upcoming custom round |
| `GET /rankings` | Top 100 learners. Use `?local=true` with an institution set for local rankings. |

<details>
<summary>Example request bodies for a custom run, a mentor hint and a virtual contest</summary>

**POST /api/judge**

```json
{
  "slug": "running-total",
  "language": "Python",
  "code": "print(sum(map(int, input().split())))",
  "custom": "4 -2 7",
  "submit": false
}
```

**POST /api/mentor**

```json
{
  "room": "two-sum",
  "mode": "Beginner",
  "question": "Give me one hint about which values I should remember."
}
```

Use the same value for the POST body’s `room` and the history query’s `thread`. On a successful stream, concatenate each `text` field until `{"done":true}`. Handle an `error` field even after receiving partial text.

**POST /api/arena**

```json
{
  "kind": "Virtual",
  "name": "Array practice",
  "problems": ["running-total", "maximum-subarray"],
  "minutes": 30
}
```

Omitting `start` starts the contest immediately. Use an ISO 8601 timestamp with a timezone for a scheduled event.

</details>

### Community and management

| Method and path | Request or result |
| --- | --- |
| `GET /people/:id` | Learner profile, achievements and follow status |
| `POST /follow` | `id` and Boolean `follow` |
| `POST /read` | Mark the caller’s notifications as read |
| `GET /groups` | Up to 100 groups with membership counts and joined status |
| `POST /groups` | Create with `name`, join with `id`, or leave with `id` and `leave: true` |
| `GET /posts?page=1` | 15 top-level posts per page plus replies. Optional `group` ID and `following=true` filters. |
| `POST /posts` | `kind` and `body`, with optional `group`, `parent` and `problem`. Kinds are Discussion, Solution, Challenge and Reply. |
| `DELETE /posts/:id` | Author or administrator removes a post |
| `POST /report` | `post` ID and a `reason` of 2–80 characters |
| `GET /teachers` and `POST /teachers` | List matching educators or set consent using `id` and Boolean `share` |
| `GET /class` | Educator or administrator requests up to 100 matching students sharing with that account |
| `POST /class` | Educator or administrator publishes `name`, `problems` and a future `due` timestamp |
| `GET /admin?page=1` | Administrator view with 30 accounts per page, problems, open reports and platform counts |
| `POST /admin/user` | `id`, `role` and Boolean `disabled` |
| `POST /admin/problem` and `POST /admin/archive` | Save the [complete problem object](#add-a-coding-problem) or archive by `slug` |
| `POST /admin/lesson` | Update `topic`, `concept` and `code` |
| `POST /admin/report` | Resolve by report `id`. Include `remove: true` to remove the post. |

### Try an authenticated request

This PowerShell example uses an existing password account that has completed onboarding. It prompts for credentials, keeps the session in memory, reads the dashboard and signs out. It does not create any submissions.

```powershell
$api = 'http://localhost:5173/api'
$account = Get-Credential -Message 'Enter your AlgoVerse email and password'
$body = @{
    email = $account.UserName
    password = $account.GetNetworkCredential().Password
} | ConvertTo-Json

Invoke-RestMethod -Uri "$api/auth/login" -Method Post -ContentType 'application/json' -Body $body -SessionVariable session | Out-Null
try {
    $dashboard = Invoke-RestMethod -Uri "$api/home" -WebSession $session
    $dashboard.profile | Select-Object displayName, solved, lessons, xp, rating
    $dashboard.problems | Select-Object -First 5 title, topic, difficulty
} finally {
    Invoke-RestMethod -Uri "$api/auth/logout" -Method Post -ContentType 'application/json' -Body '{}' -WebSession $session | Out-Null
    Remove-Variable -Name body, account, session
}
```

### Events and errors

Socket.IO uses the same session cookie and requires completed onboarding. The `judge` event carries progress updates to the submitting learner. The `arena` event tells connected clients to refresh contest data. The production UI uses Socket.IO polling through the frontend rewrites.

Standard API errors use `{"error":"message"}`. The global limit is 240 requests per minute per client IP. Additional per-minute limits include 6 sign-ups, 10 logins, 12 judge calls and 8 mentor requests.

| HTTP status | Typical cause |
| --- | --- |
| 400 | Invalid input, expired token or closed registration |
| 401 | Missing or expired session, or invalid login |
| 403 | Wrong browser origin, missing JSON content type, incomplete onboarding, role or membership restriction |
| 404 | Unavailable record or route |
| 409 | Duplicate record, full battle or attempt to archive an in-use problem |
| 429 | Request rate exceeded |
| 502 | External provider failed to return a usable result |
| 503 | Required integration is unavailable or the health check cannot reach MongoDB |

## Development and testing

Run scripts from the repository root.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the dependency versions recorded in the lockfile |
| `npm run dev` | Run both the API watcher and Vite |
| `npm run api` | Run only the API with TypeScript file watching |
| `npm run web` | Run only Vite on port 5173 |
| `npm start` | Run the API once without file watching. The frontend is served separately. |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm test` | Run the Node test suites sequentially with `tsx` |
| `npm run build` | Type-check and build the production frontend into `frontend/dist` |
| `npm run test:browser` | Run the Chrome journey against the existing production build |
| `npm run format` | Rewrite source and test files with Prettier |

### Verify a change

```sh
npm test
npm run build
npm run test:browser
```

Run the build again after frontend changes so the browser suite exercises the latest code. The suite starts its own API and temporary database on a separate test setup. It serves the app at `127.0.0.1:5189` and saves screenshots under the ignored `.local/` directory. Set `CHROME_PATH` to the Chrome or Chromium executable if automatic detection fails.

| Suite | Coverage |
| --- | --- |
| [API integration](tests/api.test.ts) | Sign-up, onboarding, protected access, recovery, progress, judge and mentor fixtures, consent, moderation boundaries and scoring |
| [Visualizer](tests/engine.test.ts) | Replayable default inputs across every family, representative final states and input bounds |
| [Java tracer](tests/trace.test.ts) | Array override, accumulated output and rejection of unsupported statements |
| [Browser journey](tests/browser.ts) | Public preview, theme switch, onboarding resume, lessons, graph editing, Monaco, notes, community, contests, provider errors, mobile widths and logout |

The API tests use simulated Judge0 and Gemini responses. The browser test deliberately leaves those services unconfigured and checks their HTTP 503 messages. Run tests with development credentials isolated from production. Live OAuth, email delivery, compiler behavior, external sandbox isolation and cloud routing need separate staging checks.

### Extend the project

- **Add an exercise** through Administration for one database. To seed it into fresh installations, add a `task` entry in [seed.ts](backend/src/seed.ts), provide examples and hidden cases, and update the bank-size assertion in the API suite. Existing slugs retain their stored content on restart.
- **Add a visualization** by registering its family and example input in [engine.ts](frontend/src/engine.ts). Emit state snapshots with an explanation, active positions and variables. Reuse the player and add a final-state assertion in [engine.test.ts](tests/engine.test.ts).
- **Add an editor language** by updating the [shared language list](shared/src/index.ts), [Monaco configuration and starter code](frontend/src/Editor.tsx), and [judge ID mapping](judge-service/src/judge.ts). Test draft switching and submit a known program to the configured judge.

## Deployment

The repository includes a [Render API blueprint](render.yaml) and [Vercel frontend configuration](vercel.json). The frontend configuration contains two deliberately invalid backend destinations. Replace both before publishing.

### 1. Prepare the services

- Choose the public HTTPS frontend origin and a dedicated MongoDB database. Configure database access for the API host.
- Provision isolated Judge0 workers for execution. Prepare credentials for Gemini, Google OAuth, SMTP and Redis as needed.
- Keep production credentials in the hosting environment. The production API checks for `MONGODB_URI`, an HTTPS `APP_ORIGIN` and a `JWT_SECRET` of at least 40 characters.

### 2. Deploy the API

Use [render.yaml](render.yaml) from the repository root. It selects Node.js 24, installs production dependencies with `npm ci --omit=dev`, runs `npm start` and checks `/api/health`. The blueprint generates a JWT secret and declares inputs for the origin, MongoDB, Gemini and Judge0. Add the remaining provider settings separately.

Verify the backend health endpoint directly. Run one persistent API instance initially. The scheduler, rate-limit counters and Socket.IO connections are process-local. Before deploying multiple instances, coordinate scheduled jobs, share rate-limit state and configure Socket.IO routing and a shared adapter.

### 3. Deploy the frontend

1. In [vercel.json](vercel.json), replace both occurrences of `https://replace-with-your-api.invalid` with the actual backend origin. Preserve the `/api/:path*` and `/socket.io/:path*` suffixes and keep the single-page fallback last.
2. Use the repository root as the deployment directory. The configuration runs `npm ci` and `npm run build` and publishes `frontend/dist`.
3. Confirm the final frontend origin matches `APP_ORIGIN` exactly. Register the corresponding Google callback. Check `/api/health` through the frontend domain as well as the direct API domain.

### 4. Check staging before launch

- [ ] Refresh a deep link such as `/app/learn`. Test signed-out redirection, onboarding resume and returning-user login.
- [ ] Verify real email delivery, password recovery, Google sign-in and logout.
- [ ] Test each compiler, a wrong answer, a timeout and hidden-case redaction with the deployed judge.
- [ ] Confirm a mentor response streams through the proxy and reappears only in the correct account.
- [ ] Use two accounts in a battle and check standings, timing and notifications.
- [ ] Verify educator opt-in and withdrawal, group membership, student access restrictions and moderation.
- [ ] Replace published test cases for graded events. Review database backups and restore procedures, monitoring, log access, data retention and provider quotas.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| PowerShell blocks `npm.ps1` | Run `npm.cmd ci` and `npm.cmd run dev` from the root. |
| Vite exits because port 5173 is busy | The port is fixed. Stop the previous dev server or update the port, `APP_ORIGIN` and any OAuth callback together. |
| The homepage loads but login fails | Check the direct and proxied health URLs in [Quick start](#quick-start). If only the proxy fails, check the API port and Vite targets. |
| MongoDB download fails or startup is slow | Point `MONGOMS_SYSTEM_BINARY` to a compatible installed executable or configure `MONGODB_URI` for a running service. |
| MongoDB reports a locked data directory | Check for another API or promotion command using `.local/database`. Stop that process before reopening the directory. Preserve the database files. |
| Users appear to be missing | Confirm the working directory and the database name in `MONGODB_URI`. Automatic development, external and test databases are separate. |
| Login expires after an API restart | Configure a stable `JWT_SECRET`. An empty value generates a new development key on startup. |
| A mutation returns 403 | Check the exact scheme, host and port against `APP_ORIGIN`. Use JSON even for an empty body. Then check onboarding, role and membership. |
| No confirmation email arrives | In development check the API terminal for the latest preview link. With SMTP configured, check the sender and delivery logs. |
| Google login is missing or redirects back to login | Check both OAuth variables, the exact callback URL and verification of an existing password account. |
| Run returns 502 or 503 | Check Judge0 availability, base URL, credentials, language IDs and worker configuration. A returned compilation verdict is a separate result. |
| The mentor is unavailable or stops early | Check the API key, model access, quota, 60-second timeout and streaming support through the proxy. |
| A submission is missing from a contest | Confirm the account joined, the event was active, and the problem was opened from the contest. Choose Submit to record a verdict. |
| An educator cannot see a student | Match the institution names and confirm the student shared progress with that specific educator. |
| A browser test shows stale UI or fails to start | Rebuild the frontend, check port 5189 and set `CHROME_PATH` if needed. Inspect screenshots in `.local/`. |

## License

The [root LICENSE](LICENSE) reserves all rights to the AlgoVerse contributors. Third-party components retain their respective licenses.
