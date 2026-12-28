import { createClient } from "@supabase/supabase-js";
export function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key) : null;
}
export function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("sv-SE");
}
export type State = {
  name: string;
  done: number[];
  scores: Record<number, number>;
  steps: Record<number, number>;
  activity: Record<string, number>;
  saved: string[];
  learned: string[];
  hard: string[];
  listened: number[];
  spoken: number[];
};
export function initial(sample = false): State {
  const done = sample ? [0, 1, 2, 3, 4, 5, 6] : [];
  return {
    name: "Alex",
    done,
    scores: Object.fromEntries(done.map((i) => [i, i === 2 ? 50 : 100])),
    steps: {},
    activity: sample
      ? Object.fromEntries(
          [4, 7, 5, 9, 6, 8, 3].map((v, i) => [date(i - 6), v]),
        )
      : {},
    saved: sample ? ["venue", "extend", "revise"] : [],
    learned: sample
      ? ["venue", "extend", "revise", "itinerary", "wrap up", "low-key"]
      : [],
    hard: [],
    listened: done,
    spoken: done,
  };
}
const key = "unlocked-v1";
export const repository = {
  load(): State {
    const v = localStorage.getItem(key);
    if (!v) return initial(true);
    const s = JSON.parse(v);
    if (
      !Object.keys(initial()).every(
        (k) =>
          typeof s?.[k] === typeof initial()[k as keyof State] && s[k] != null,
      )
    )
      throw Error();
    return s;
  },
  save(s: State) {
    localStorage.setItem(key, JSON.stringify(s));
  },
};
