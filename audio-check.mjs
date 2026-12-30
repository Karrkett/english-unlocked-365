import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { compare, contour } from "./app/practice.ts";
const clips = JSON.parse(readFileSync("app/clips.json"));
assert.equal(clips.length, new Set(clips).size);
for (const [i, line] of clips.entries()) {
  assert(line.trim());
  assert(existsSync("public/speech/" + i + ".mp3"), line);
}
for (const [i, arrow] of ["↗", "↘", "↗↘"].entries()) {
  const data = execFileSync("ffmpeg", [
    "-v",
    "error",
    "-i",
    "public/lab/3-" + i + ".wav",
    "-ar",
    "16000",
    "-f",
    "f32le",
    "-",
  ]);
  const samples = new Float32Array(
    data.buffer,
    data.byteOffset,
    data.length / 4,
  );
  assert.equal(contour(samples), arrow);
}
assert.equal(contour(new Float32Array(16000)), "");
assert.deepEqual(compare("I ordered tea.", "I ordered coffee").at(-1), {
  target: "tea",
  actual: "coffee",
});
assert.deepEqual(compare("I ordered tea", "I tea")[1], { target: "ordered" });
assert.deepEqual(compare("I ordered tea", "I ordered hot tea")[2], {
  actual: "hot",
});
assert(
  compare("I didn't catch that.", "I did not catch that").every(
    (x) => x.target === x.actual,
  ),
);
console.log(clips.length, "clips, pitch and word alignment passed");
