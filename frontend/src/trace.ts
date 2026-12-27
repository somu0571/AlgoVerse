export const exampleCode = `public class Main {
    public static void main(String[] args) {
        int[] a = {4, 8, 2, 7};
        int sum = 0;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            System.out.println(sum);
        }
    }
}`;
export type Snapshot = {
  line: number;
  note: string;
  index: number;
  values: number[];
  variables: Record<string, number>;
  output: string[];
  stack: string[];
};
export function trace(code: string, input: string) {
  const lines = code
    .split("\n")
    .map((s, i) => ({ s: s.split("//")[0].trim(), line: i + 1 }))
    .filter((l) => l.s);
  let cursor = 0;
  function read(re: RegExp) {
    const item = lines[cursor++],
      m = item?.s.match(re);
    if (!m)
      throw Error(
        "Unsupported syntax on line " +
          (item?.line || "at end") +
          ". Follow the example structure.",
      );
    return { ...item, m };
  }
  read(/^(?:public\s+)?class\s+Main\s*\{$/);
  const main = read(
    /^public\s+static\s+void\s+main\s*\(String\[\]\s+\w+\)\s*\{$/,
  );
  const decl = read(
    /^int\[\]\s+([a-zA-Z]\w*)\s*=\s*(?:new\s+int\[\]\s*)?\{\s*(-?\d+(?:\s*,\s*-?\d+)*)\s*\}\s*;$/,
  );
  const arr = decl.m[1];
  const values = (input.trim() || decl.m[2]).split(/[,\s]+/).map(Number);
  const valid = (x: number) =>
    Number.isInteger(x) && x >= -2147483648 && x <= 2147483647;
  if (!values.every(valid) || values.length > 32)
    throw Error("Enter up to 32 signed 32-bit integers.");
  const snapshots: Snapshot[] = [],
    vars: Record<string, number> = {},
    out: string[] = [];
  let index = -1;
  function emit(line: number, note: string, print = false) {
    snapshots.push({
      line,
      note,
      index,
      values: line >= decl.line ? values : [],
      variables: { ...vars },
      output: [...out],
      stack: print ? ["main", "println"] : ["main"],
    });
  }
  emit(main.line, "Enter main. Local variables live in this stack frame.");
  emit(
    decl.line,
    "Allocate " + arr + " on the heap and store its reference in main.",
  );
  if (lines[cursor]?.s.startsWith("int ")) {
    const v = read(/^int\s+([A-Za-z]\w*)\s*=\s*(-?\d+)\s*;$/);
    if (v.m[1] === arr || !valid(+v.m[2])) throw Error("Invalid accumulator.");
    vars[v.m[1]] = +v.m[2];
    emit(v.line, "Initialize " + v.m[1]);
  }
  const loop = read(
    /^for\s*\(\s*int\s+([A-Za-z]\w*)\s*=\s*0\s*;\s*\1\s*<\s*(\w+)\.length\s*;\s*\1\+\+\s*\)\s*\{$/,
  );
  const counter = loop.m[1],
    access = arr + "[" + counter + "]";
  if (loop.m[2] !== arr || counter === arr || Object.hasOwn(vars, counter))
    throw Error(
      "Use different variable names and loop over the declared array.",
    );
  const body = lines.slice(
    cursor,
    lines.findIndex((l, i) => i >= cursor && l.s === "}"),
  );
  if (!body.length || body.length > 8)
    throw Error("Include 1–8 statements in the loop.");
  cursor += body.length;
  read(/^}$/);
  const end = read(/^}$/);
  read(/^}$/);
  if (lines[cursor]) throw Error("Unexpected code after class.");
  for (index = 0; index <= values.length; index++) {
    vars[counter] = index;
    emit(
      loop.line,
      index === values.length
        ? "Condition false. Exit the loop."
        : "Condition true. Read " + arr + "[" + index + "] = " + values[index],
    );
    if (index === values.length) break;
    for (const item of body) {
      const stmt = item.s.replace(/\s/g, "");
      const add = stmt.match(/^(\w+)(\+=|-=|=)(.+);$/);
      const print = stmt.match(/^System\.out\.println\((.+)\);$/);
      if (
        add &&
        Object.hasOwn(vars, add[1]) &&
        add[1] !== counter &&
        add[3] === access
      ) {
        const [, key, op] = add;
        vars[key] =
          (op === "="
            ? values[index]
            : vars[key] + (op === "+=" ? 1 : -1) * values[index]) | 0;
        emit(item.line, "Update " + key + " to " + vars[key]);
      } else if (
        print &&
        (print[1] === access || Object.hasOwn(vars, print[1]))
      ) {
        out.push(String(print[1] === access ? values[index] : vars[print[1]]));
        emit(item.line, "Append " + out.at(-1) + " to standard output.", true);
      } else throw Error("Unsupported statement on line " + item.line);
    }
  }
  delete vars[counter];
  index = -1;
  emit(end.line, "Return from main and release its frame.");
  return snapshots;
}
