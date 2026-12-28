import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db =
  typeof window !== "undefined" &&
  url &&
  key &&
  /^https?:\/\//.test(url) &&
  !key.startsWith("sb_secret_")
    ? createClient(url, key, {
        auth: {
          flowType: "pkce",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: "eu365-auth",
        },
      })
    : null;
export const providers = {
  google: process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true",
  line: process.env.NEXT_PUBLIC_LINE_ENABLED === "true",
};
export type Locale = "th" | "en";
export function date(offset = 0, zone?: string, now = new Date()) {
  const day = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(Date.parse(day) + offset * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function progress() {
  return {
    done: [] as number[],
    scores: {} as Record<number, number>,
    steps: {} as Record<number, number>,
    activity: {} as Record<string, number>,
    saved: [] as string[],
    learned: [] as string[],
    hard: [] as string[],
    listened: [] as number[],
    spoken: [] as number[],
    last: null as number | null,
  };
}
export function initial() {
  return {
    name: "",
    picture: "",
    level: "B1",
    goal: "daily",
    minutes: 15,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    language: "th" as Locale,
    ready: false,
    placement: null as number | null,
    ...progress(),
  };
}
export type State = ReturnType<typeof initial>;
const guestKey = "unlocked-guest-v2";
export const guest = {
  load(): State {
    const raw = localStorage.getItem(guestKey);
    return raw ? { ...initial(), ...JSON.parse(raw) } : initial();
  },
  save(s: State) {
    localStorage.setItem(guestKey, JSON.stringify(s));
  },
  clear() {
    localStorage.removeItem(guestKey);
  },
};
export const hasWork = (s: State) =>
  s.last !== null ||
  !!(
    s.done.length +
    s.learned.length +
    s.hard.length +
    s.saved.length +
    s.listened.length +
    s.spoken.length
  );
export function combine(account: State, local: State) {
  const s = {
    ...account,
    steps: { ...local.steps, ...account.steps },
    scores: { ...local.scores, ...account.scores },
    activity: { ...account.activity },
    last: account.last ?? local.last,
  };
  for (const key of ["saved", "learned", "hard"] as const)
    s[key] = Array.from(new Set([...account[key], ...local[key]]));
  for (const key of ["done", "spoken", "listened"] as const)
    s[key] = Array.from(new Set([...account[key], ...local[key]]));
  for (const [day, n] of Object.entries(local.activity))
    s.activity[day] = Math.max(n, s.activity[day] || 0);
  for (const id of local.done) if (!account.done.includes(id)) s.steps[id] = 0;
  return s;
}
export type Snapshot = { rev: number; state: State };
export async function readAccount(uid: string): Promise<Snapshot> {
  if (!db) throw Error("Supabase");
  const { data, error } = await db.rpc("read_learner", { owner_id: uid });
  if (error) throw error;
  return { rev: data?.rev ?? 0, state: { ...initial(), ...data?.state } };
}
export async function writeAccount(uid: string, rev: number, s: State) {
  if (!db) throw Error("Supabase");
  const { data, error } = await db.rpc("save_learner", {
    owner_id: uid,
    expected: rev,
    payload: s,
  });
  if (error) throw error;
  return Number(data);
}
