import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  ts = require("typescript");
const module = { exports: {} };
const code = ts.transpileModule(readFileSync("app/data.ts", "utf8"), {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
    esModuleInterop: true,
  },
}).outputText;
new Function("exports", "require", code)(
  module.exports,
  createRequire(new URL("./app/data.ts", import.meta.url)),
);
const { lessons, levels } = module.exports;
assert.equal(lessons.length, 365);
assert.deepEqual(
  levels.map((level) => lessons.filter((x) => x.category === level).length),
  [92, 92, 92, 89],
);
for (const field of [
  "line",
  "thai",
  "note",
  "alt",
  "reply",
  "word",
  "example",
  "meaning",
  "join",
  "sound",
]) {
  const all = lessons.map((x) => x[field].trim().toLowerCase());
  assert(all.every(Boolean));
  assert.equal(
    new Set(all).size,
    365,
    field + " duplicates " + all.filter((x, i) => all.indexOf(x) !== i),
  );
}
for (const [i, l] of lessons.entries()) {
  assert.equal(i, l.id);
  for (const key of ["thai", "note", "meaning", "join"])
    assert(/[ก-๙]/.test(l[key]));
  if (i >= 10) assert(l.line.toLowerCase().includes(l.word.toLowerCase()));
}
console.log("Validated 365 lessons in four levels");
