import type { Language, Problem, Verdict } from "../../shared/src/index";
const ids: Record<Language, number> = {
  Java: 62,
  "C++": 54,
  Python: 71,
  JavaScript: 63,
  C: 50,
};
const encode = (s: string) => Buffer.from(s).toString("base64");
const decode = (s?: string) =>
  s ? Buffer.from(s, "base64").toString().slice(0, 8192) : "";
type Result = {
  status: { id: number; description: string };
  stdout?: string;
  stderr?: string;
  compile_output?: string;
  message?: string;
  time: string;
  memory: number;
};
export function classify(r: Result, expected?: string) {
  const info =
    decode(r.stderr) || decode(r.compile_output) || decode(r.message);
  const status = r.status.id;
  if (status === 3)
    return expected === undefined
      ? "Completed"
      : decode(r.stdout).trimEnd().replaceAll("\r\n", "\n") ===
          expected.trimEnd().replaceAll("\r\n", "\n")
        ? "Accepted"
        : "Wrong Answer";
  if (status === 4) return "Wrong Answer";
  if (status === 5) return "Time Limit Exceeded";
  if (status === 6) return "Compilation Error";
  if (status === 13) throw Error("Judge internal error");
  return /bad_alloc|out of memory|MemoryError|heap space|memory limit|cannot allocate/i.test(
    info,
  ) || r.memory >= 262144
    ? "Memory Limit Exceeded"
    : "Runtime Error";
}
export async function judge(
  language: Language,
  code: string,
  tests: Problem["tests"],
  custom: boolean,
  progress: (state: string) => void,
): Promise<Verdict> {
  const url = process.env.JUDGE0_URL?.replace(/\/$/, "");
  if (!url)
    throw Object.assign(
      Error(
        "Judge0 is unavailable. Configure JUDGE0_URL to run or submit code.",
      ),
      { status: 503 },
    );
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (process.env.JUDGE0_KEY)
    headers[process.env.JUDGE0_KEY_HEADER || "X-Auth-Token"] =
      process.env.JUDGE0_KEY;
  const signal = AbortSignal.timeout(90000);
  async function call(path: string, body?: object) {
    const response = await fetch(url + path, {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
    if (!response.ok) throw Error("Judge HTTP " + response.status);
    return response.json();
  }
  const result: Verdict = {
    status: custom ? "Completed" : "Accepted",
    time: 0,
    memory: 0,
    tests: [],
  };
  progress("Queued");
  try {
    for (const [i, test] of tests.entries()) {
      const { token } = await call(
        "/submissions?base64_encoded=true&wait=false",
        {
          source_code: encode(code),
          language_id: ids[language],
          stdin: encode(test.input + "\n"),
          cpu_time_limit: 2,
          wall_time_limit: 6,
          memory_limit: 262144,
          max_file_size: 64,
          enable_network: false,
        },
      );
      if (!token) throw Error();
      progress(i ? "Running test case " + (i + 1) : "Compiling");
      let r: Result;
      do {
        await new Promise((resolve) => setTimeout(resolve, 350));
        r = await call(
          "/submissions/" + encodeURIComponent(token) + "?base64_encoded=true",
        );
        if (r.status.id === 2) progress("Running test case " + (i + 1));
      } while (r.status.id <= 2);
      const status = classify(r, custom ? undefined : test.output);
      result.time = Math.max(result.time, Number(r.time) || 0);
      result.memory = Math.max(result.memory, r.memory || 0);
      result.tests.push(
        test.hidden
          ? { hidden: true, status }
          : {
              hidden: false,
              input: test.input,
              status,
              expected: custom ? undefined : test.output,
              output: decode(r.stdout),
              error:
                decode(r.compile_output) ||
                decode(r.stderr) ||
                decode(r.message),
            },
      );
      if (status !== "Accepted" && status !== "Completed") {
        result.status = status;
        break;
      }
    }
    progress("Evaluating");
    return result;
  } catch {
    throw Object.assign(
      Error(
        "Judge0 did not return a result. Check the judge connection and try again.",
      ),
      { status: 502 },
    );
  }
}
