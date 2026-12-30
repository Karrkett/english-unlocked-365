import type { Model } from "vosk-browser/dist/vosk";
let loading: Promise<Model> | undefined;
export function prepare() {
  if (!loading)
    loading = import("vosk-browser/dist/vosk")
      .then(
        ({ Model }) =>
          new Promise<Model>((resolve, reject) => {
            const model = new Model(
              new URL("./english-model.tar.gz", document.baseURI).href,
              -1,
            );
            const fail = () => {
              clearTimeout(timer);
              model.terminate();
              reject(Error("Model unavailable"));
            };
            const timer = setTimeout(fail, 120000);
            model.on("error", () => {
              if (!model.ready) fail();
            });
            model.on("load", (m) => {
              if (m.event !== "load" || !m.result) return fail();
              clearTimeout(timer);
              resolve(model);
            });
          }),
      )
      .catch((e) => {
        loading = undefined;
        throw e;
      });
  return loading;
}

export async function recognize(samples: Float32Array) {
  const model = await prepare();
  return new Promise<string>((resolve, reject) => {
    const rec = new model.KaldiRecognizer(16000);
    const finish = (text?: string) => {
      clearTimeout(timer);
      rec.remove();
      if (text === undefined) reject(Error("Recognition unavailable"));
      else resolve(text);
    };
    const timer = setTimeout(() => finish(), 30000);
    rec.on("error", () => finish());
    // A single buffer yields one endpoint result or a partial followed by the final result.
    rec.on("result", (m) => {
      if (m.event === "result") finish(m.result.text);
    });
    const padded = new Float32Array(samples.length + 6400);
    padded.set(samples, 2400);
    rec.acceptWaveformFloat(padded, 16000);
    rec.retrieveFinalResult();
  });
}
function tokenize(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\bcan't\b/g, "can not")
      .replace(/\bwon't\b/g, "will not")
      .replace(/n't\b/g, " not")
      .replace(/'re\b/g, " are")
      .replace(/'m\b/g, " am")
      .replace(/'ve\b/g, " have")
      .replace(/'ll\b/g, " will")
      .replace(/'/g, "")
      .match(/[a-z0-9]+/g) ?? []
  );
}
export function compare(goal: string, heard: string) {
  const a = tokenize(goal),
    b = tokenize(heard);
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i + j),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
  let i = a.length,
    j = b.length;
  const parts: { target?: string; actual?: string }[] = [];
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]))
      parts.unshift({ target: a[--i], actual: b[--j] });
    else if (i && d[i][j] === d[i - 1][j] + 1)
      parts.unshift({ target: a[--i] });
    else parts.unshift({ actual: b[--j] });
  }
  return parts;
}
// Normalized autocorrelation on 40 ms windows at 16 kHz. Ignore quiet/unvoiced frames.
export function contour(samples: Float32Array) {
  const hz: number[] = [];
  for (let start = 0; start + 640 <= samples.length; start += 160) {
    let energy = 0;
    for (let k = 0; k < 400; k++) energy += samples[start + k] ** 2;
    if (energy < 0.01) continue;
    let best = 0.64,
      lag = 0;
    for (let l = 36; l <= 220; l++) {
      let xy = 0,
        yy = 0;
      for (let k = 0; k < 400; k++) {
        const y = samples[start + k + l];
        xy += samples[start + k] * y;
        yy += y * y;
      }
      const corr = xy / Math.sqrt(energy * yy) - l * 0.00055;
      if (corr > best) {
        best = corr;
        lag = l;
      }
    }
    if (lag) hz.push(16000 / lag);
  }
  if (hz.length < 12) return "";
  const median = (v: number[]) =>
    v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
  const n = Math.floor(hz.length / 4),
    first = median(hz.slice(0, n)),
    last = median(hz.slice(-n));
  const middle = hz.slice(n, -n).sort((a, b) => a - b);
  const peak = middle[Math.floor(0.75 * middle.length)];
  if (peak > Math.max(first, last) * 1.13) return "↗↘";
  if (last > first * 1.12) return "↗";
  if (first > last * 1.12) return "↘";
  return "→";
}
