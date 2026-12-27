import { test } from "node:test";
import assert from "node:assert/strict";
import { exampleCode, trace } from "../frontend/src/trace";
test("controlled Java trace and custom data", () => {
  const result = trace(exampleCode, "1 3 -2");
  assert.deepEqual(result.at(-1)?.output, ["1", "4", "2"]);
  assert.equal(result.at(-1)?.variables.sum, 2);
  assert.throws(() =>
    trace(exampleCode.replace("sum += a[i];", "doSomething();"), ""),
  );
});
