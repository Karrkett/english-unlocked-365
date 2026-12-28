"use client";
import { useEffect, useState } from "react";
import {
  AudioLines,
  ArrowRight,
  Headphones,
  Check,
  ShieldCheck,
  Clock3,
  Clapperboard,
  BookOpen,
  Layers,
} from "lucide-react";
import {
  db,
  providers,
  guest,
  hasWork,
  combine,
  progress,
  State,
} from "./store";
import { LanguageSwitch, useLanguage } from "./i18n";
import type { Session } from "@supabase/supabase-js";

function useText() {
  const { lang } = useLanguage();
  return (th: string, en: string) => (lang === "th" ? th : en);
}
export function SessionGate({
  children,
}: {
  children: (uid: string) => React.ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(),
    [recovery, recover] = useState(false),
    [message, msg] = useState("");
  const tr = useText();
  useEffect(() => {
    if (!db) {
      setSession(null);
      return;
    }
    const params = new URLSearchParams(location.search);
    if (params.has("error") || location.hash.includes("error_description="))
      msg(tr("ลิงก์หมดอายุหรือเข้าสู่ระบบไม่สำเร็จ", "Invalid link or sign-in failed."));
    const { data } = db.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY" || (s && params.get("reset") === "1"))
        recover(true);
      if (event === "SIGNED_OUT") {
        recover(false);
        location.hash = "login";
      }
      if (s && ["#login", "#register", "#forgot"].includes(location.hash))
        location.hash = "home";
    });
    db.auth.getSession().then(({ data, error }) => {
      if (error) msg(error.message);
      setSession(data.session);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined)
    return (
      <div className="p-8">{tr("กำลังตรวจสอบบัญชี…", "Checking session…")}</div>
    );
  if (recovery && session)
    return (
      <Access
        path="reset"
        finish={() => {
          history.replaceState(null, "", location.pathname);
          location.reload();
        }}
      />
    );
  return (
    <>
      {message && <p role="alert">{message}</p>}
      {children(session?.user.id || "")}
    </>
  );
}
export function Access({
  path,
  finish,
  resume,
}: {
  path: string;
  finish?: () => void;
  resume?: string;
}) {
  const tr = useText();
  const register = path === "register",
    forgot = path === "forgot",
    reset = path === "reset";
  const [info, msg] = useState(""),
    [busy, wait] = useState(false);
  const title = register
    ? tr("สมัครสมาชิก", "Create account")
    : forgot
      ? tr("ขอลิงก์ตั้งรหัสใหม่", "Reset password")
      : reset
        ? tr("ตั้งรหัสผ่านใหม่", "New password")
        : tr("เข้าสู่ระบบ", "Sign in");
  async function perform(form?: FormData, provider?: "google" | "line") {
    if (!db || busy) return;
    wait(true);
    msg("");
    try {
      const redirectTo = location.origin + location.pathname;
      const email = String(form?.get("email") || "").trim(),
        password = String(form?.get("password") || "");
      if (provider) {
        const { error } = await db.auth.signInWithOAuth({
          provider: provider === "line" ? "custom:line" : "google",
          options: {
            redirectTo,
            scopes:
              provider === "line"
                ? "openid profile email"
                : "openid email profile",
          },
        });
        if (error) throw error;
      } else if (reset) {
        const { error } = await db.auth.updateUser({ password });
        if (error) throw error;
        finish?.();
      } else if (forgot) {
        const { error } = await db.auth.resetPasswordForEmail(email, {
          redirectTo: redirectTo + "?reset=1",
        });
        if (error) throw error;
        msg(
          tr(
            "หากมีบัญชีนี้ โปรดเปิดลิงก์ในอีเมลด้วยเบราว์เซอร์เดิม",
            "If registered, open your reset email in this browser.",
          ),
        );
      } else if (register) {
        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (!data.session)
          msg(
            tr(
              "ตรวจอีเมลและเปิดลิงก์ยืนยันในเบราว์เซอร์นี้",
              "Check your email and verify in this browser.",
            ),
          );
      } else {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (e) {
      msg(
        e instanceof Error ? e.message : tr("เชื่อมต่อไม่ได้", "Connection failed"),
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="gateway">
      <header>
        <a className="brand" href="#home">
          <AudioLines />
          English Unlocked <em>365</em>
        </a>
        <LanguageSwitch />
      </header>
      <main className="access">
        <section className="hero">
          <div className="relative">
            <span className="badge">
              <Headphones />
              365 {tr("บทเรียน", "lessons")}
            </span>
            <h1>
              {tr("ฟังให้เข้าใจ พูดได้มั่นใจ", "Listen closely. Speak confidently.")}
            </h1>
            <div>
              {tr(
                "ฝึกวันละนิดกับบทสนทนาและคำอธิบายภาษาไทย",
                "Daily conversations with Thai explanations",
              )}
            </div>
            {!reset && (
              <a className="cta" href={resume || "#lessons"}>
                {resume
                  ? tr("เรียนต่อบนเครื่องนี้", "Resume on this device")
                  : tr("ลองเรียนโดยไม่สมัคร", "Explore lessons")}
                <ArrowRight />
              </a>
            )}
            {!reset && resume && (
              <a href="#lessons" className="block mt-3">
                {tr("เลือกบทเรียนอื่น", "Browse all lessons")} →
              </a>
            )}
            <img src="./head.png" alt="" />
          </div>
        </section>
        {!db && (!path || path === "home") ? (
          <article className="fields entry">
            <h3>{tr("เลือกวิธีฝึกวันนี้", "Choose your practice")}</h3>
            {[
              [
                BookOpen,
                "#lessons/0",
                tr("วันที่ 01 · เริ่มบทแรก", "Day 01 · First lesson"),
                "What are you up to?",
              ],
              [
                Clapperboard,
                "#scenes",
                tr("ฝึกฟังจากภาพ", "Visual Listening"),
                tr("ฟังบทพูดจาก 7 สถานการณ์", "Seven original scenes"),
              ],
              [
                Layers,
                "#vocabulary",
                tr("คลังคำศัพท์", "Vocabulary Bank"),
                tr("บันทึกและทบทวนด้วยบัตรคำ", "Save words and review flashcards"),
              ],
              [
                AudioLines,
                "#lab",
                tr("ห้องฝึกเสียง", "Sound Lab"),
                tr(
                  "เชื่อมเสียง เน้นคำ และฝึกทำนอง",
                  "Practice linking, stress and melody",
                ),
              ],
            ].map(([Icon, href, label, hint]) => {
              const Mark = Icon as typeof BookOpen;
              return (
                <a className="lesson" href={String(href)} key={String(href)}>
                  <b className="tile">
                    <Mark />
                  </b>
                  <span>
                    {String(label)}
                    <small>{String(hint)}</small>
                  </span>
                  <ArrowRight />
                </a>
              );
            })}
            <small>
              {tr(
                "บันทึกอัตโนมัติในเบราว์เซอร์นี้ หากล้างข้อมูลหรือใช้โหมดส่วนตัว ประวัติอาจหายได้",
                "Practice saves in this browser. Private browsing or clearing storage can erase it.",
              )}
            </small>
            <a className="more" href="#login">
              {tr(
                "บัญชีและการซิงก์ · รอตั้งค่า Supabase",
                "Accounts and sync · Supabase setup required",
              )}
            </a>
          </article>
        ) : (
          <article className="fields">
            <h1>{title}</h1>
            {!reset && (
              <small>
                {tr(
                  "เข้าสู่ระบบเพื่อดูผลส่วนตัวและเรียนต่อข้ามเครื่อง",
                  "Sign in for your dashboard and cross-device progress.",
                )}
              </small>
            )}
            {!db && (
              <div role="status" className="hint">
                {tr(
                  "ยังไม่ได้ตั้งค่า Supabase จึงยังสมัครหรือเข้าสู่ระบบไม่ได้ ลองเรียนได้เลย ระบบจะบันทึกในเบราว์เซอร์นี้",
                  "Supabase is not configured. Accounts are unavailable. You can practice with local browser saves.",
                )}
              </div>
            )}
            {!forgot && !reset && (
              <>
                <div className="row">
                  {(["google", "line"] as const).map((provider) => (
                    <button
                      key={provider}
                      className="soft flex-1"
                      disabled={!db || busy || !providers[provider]}
                      onClick={() => perform(undefined, provider)}
                    >
                      {provider === "google" ? "Google" : "LINE"}
                    </button>
                  ))}
                </div>
                {(!db || !providers.google || !providers.line) && (
                  <small>
                    {[
                      !db || !providers.google ? "Google" : "",
                      !db || !providers.line ? "LINE" : "",
                    ]
                      .filter(Boolean)
                      .join(" / ")}{" "}
                    ·{" "}
                    {tr(
                      "ต้องตั้งค่า OAuth ก่อนใช้งาน",
                      "OAuth configuration required",
                    )}
                  </small>
                )}
              </>
            )}
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault();
                perform(new FormData(e.currentTarget));
              }}
            >
              {!reset && (
                <label>
                  {tr("อีเมล", "Email")}
                  <input
                    type="email"
                    autoComplete="email"
                    name="email"
                    required
                  />
                </label>
              )}
              {!forgot && (
                <label>
                  {tr("รหัสผ่าน", "Password")}
                  <input
                    type="password"
                    minLength={register || reset ? 8 : 1}
                    placeholder={
                      register || reset
                        ? tr("อย่างน้อย 8 ตัวอักษร", "8 characters minimum")
                        : ""
                    }
                    autoComplete={
                      register || reset ? "new-password" : "current-password"
                    }
                    name="password"
                    required
                  />
                </label>
              )}
              {info && <p role="status">{info}</p>}
              <button disabled={!db || busy} className="primary">
                {busy ? "…" : title}
                <ArrowRight />
              </button>
            </form>
            {!reset && (
              <div className="row">
                <a
                  className="more"
                  href={register || forgot ? "#login" : "#register"}
                >
                  {register || forgot
                    ? tr("กลับไปเข้าสู่ระบบ", "Back to sign in")
                    : tr("สมัครสมาชิก", "Register")}
                </a>
                {!forgot && !register && (
                  <a href="#forgot">{tr("ลืมรหัสผ่าน", "Forgot password?")}</a>
                )}
              </div>
            )}
          </article>
        )}
      </main>
    </div>
  );
}

type EditProps = {
  s: State;
  save: (patch: Partial<State>, active?: boolean, after?: () => void) => void;
  pending: boolean;
};
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const questions = [
  [
    "Could you give me a hand?",
    ["ช่วยฉันหน่อยได้ไหม", "ยื่นใบสมัครหรือยัง", "พรุ่งนี้เจอกันไหม"],
    0,
  ],
  [
    "We've put the trip off.",
    ["ยกเลิกตลอดไป", "ออกเดินทางแล้ว", "เลื่อนการเดินทางออกไป"],
    2,
  ],
  [
    "Had I known, I'd have stayed.",
    ["ฉันรู้จึงอยู่ต่อ", "ตอนนั้นฉันไม่รู้จึงไม่ได้อยู่ต่อ", "ถ้ารู้ตอนนี้ฉันจะกลับไป"],
    1,
  ],
] as const;
function goals(tr: ReturnType<typeof useText>) {
  return {
    daily: tr("สนทนาประจำวัน", "Daily conversation"),
    travel: tr("ท่องเที่ยว", "Travel"),
    work: tr("ทำงาน", "Work"),
    listen: tr("ฟังและออกเสียง", "Listening and pronunciation"),
  };
}
export function Plan({ s }: { s: State }) {
  const tr = useText();
  const extra =
    s.goal === "listen"
      ? "lab"
      : s.goal === "travel"
        ? "scenes/369"
        : s.goal === "work"
          ? "scenes/366"
          : "scenes/365";
  const pace =
    levels.indexOf(s.level) < 3
      ? tr("ฟังช้า 0.75× แล้วพูดตาม", "Listen at 0.75× and repeat")
      : tr("ฟังที่ 1× แล้วลองตอบเอง", "Listen at 1× and improvise a reply");
  return (
    <div className="plan">
      <Clock3 />
      <span>
        {s.level} · {goals(tr)[s.goal as "daily"]} · {s.minutes}{" "}
        {tr("นาทีต่อวัน", "min/day")}
        <small className="block">
          {pace} · {Math.max(1, Math.floor(s.minutes / 10))}{" "}
          {tr("บทต่อวัน", "lesson(s) per day")}
        </small>
      </span>
      {s.ready && (
        <a className="more" href={"#" + extra}>
          {tr("ฝึกเสริม", "Practice")}
          <ArrowRight />
        </a>
      )}
    </div>
  );
}
export function Profile({
  s,
  save,
  pending,
  uid,
}: EditProps & { uid: string }) {
  const tr = useText(),
    { lang } = useLanguage();
  const [v, set] = useState(s),
    [answers, answer] = useState<number[]>([]),
    [test, show] = useState(false),
    [status, msg] = useState(""),
    [remove, confirmDelete] = useState(false),
    [imageBusy, loading] = useState(false);
  const score =
    answers.filter((x) => x !== undefined).length === questions.length
      ? questions.filter((q, i) => answers[i] === q[2]).length
      : null;
  const level = score === null ? v.level : ["A1", "A2", "B1", "B2"][score];
  const zones = Array.from(
    new Set([
      s.zone,
      "UTC",
      "Asia/Bangkok",
      ...(Intl.supportedValuesOf?.("timeZone") || []),
    ]),
  );
  async function photo(file?: File) {
    if (!file) return;
    loading(true);
    try {
      if (file.size > 8e6) throw Error();
      const bitmap = await createImageBitmap(file);
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      const side = Math.min(bitmap.width, bitmap.height);
      c.getContext("2d")!.drawImage(
        bitmap,
        (bitmap.width - side) / 2,
        (bitmap.height - side) / 2,
        side,
        side,
        0,
        0,
        160,
        160,
      );
      bitmap.close();
      set((old) => ({ ...old, picture: c.toDataURL("image/jpeg", 0.82) }));
      msg("");
    } catch {
      msg(tr("ใช้รูป JPEG หรือ PNG ไม่เกิน 8 MB", "Use a JPEG or PNG up to 8 MB."));
    } finally {
      loading(false);
    }
  }
  return (
    <article className="fields editor">
      <h1>
        {s.ready
          ? tr("โปรไฟล์และเป้าหมาย", "Profile and goals")
          : tr("เริ่มแผนการเรียนของคุณ", "Build your study plan")}
      </h1>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          if (!v.name.trim()) return;
          save(
            {
              name: v.name.trim(),
              picture: v.picture,
              level,
              goal: v.goal,
              minutes: v.minutes,
              zone: v.zone,
              ready: true,
              language: lang,
              placement: score ?? s.placement,
            },
            false,
            () => {
              msg(tr("บันทึกแล้ว", "Saved"));
              if (!s.ready) location.hash = "home";
            },
          );
        }}
      >
        <label>
          {tr("ชื่อที่แสดง", "Display name")}
          <input
            required
            maxLength={35}
            value={v.name}
            onChange={(e) => set({ ...v, name: e.target.value })}
          />
        </label>
        <label>
          {tr("รูปโปรไฟล์ (ไม่บังคับ)", "Photo (optional)")}
          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => photo(e.target.files?.[0])}
          />
        </label>
        {v.picture && (
          <div className="row">
            <img className="avatar" alt="Profile" src={v.picture} />
            <button type="button" onClick={() => set({ ...v, picture: "" })}>
              {tr("ลบรูป", "Remove photo")}
            </button>
          </div>
        )}
        <div className="formgrid">
          <label>
            {tr("ระดับปัจจุบัน", "English level")}
            <select
              value={level}
              disabled={test}
              onChange={(e) => set({ ...v, level: e.target.value })}
            >
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            {tr("เป้าหมาย", "Goal")}
            <select
              value={v.goal}
              onChange={(e) => set({ ...v, goal: e.target.value })}
            >
              {Object.entries(goals(tr)).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {tr("นาทีต่อวัน", "Minutes per day")}
            <select
              value={v.minutes}
              onChange={(e) => set({ ...v, minutes: +e.target.value })}
            >
              {[5, 10, 15, 20, 30, 45, 60].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            {tr("เขตเวลา", "Time zone")}
            <select
              value={v.zone}
              onChange={(e) => set({ ...v, zone: e.target.value })}
            >
              {zones.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          className="soft"
          type="button"
          onClick={() => {
            show(!test);
            answer([]);
          }}
        >
          {test
            ? tr("ข้ามการทดสอบ", "Skip test")
            : tr("ลองวัดระดับเบื้องต้น (ไม่บังคับ)", "Optional placement check")}
        </button>
        {test &&
          questions.map(([q, opts], i) => (
            <fieldset key={q}>
              <legend>{q}</legend>
              {opts.map((opt, j) => (
                <label key={j}>
                  <input
                    type="radio"
                    required
                    name={"question" + i}
                    checked={answers[i] === j}
                    onChange={() => {
                      const a = [...answers];
                      a[i] = j;
                      answer(a);
                    }}
                  />{" "}
                  {opt}
                </label>
              ))}
            </fieldset>
          ))}
        {score !== null && (
          <strong>
            {score}/3 · {tr("ระดับแนะนำโดยประมาณ", "Suggested starting level")}{" "}
            {level}
          </strong>
        )}
        <Plan s={{ ...v, level }} />
        <button
          disabled={pending || imageBusy || !v.name.trim()}
          className="primary"
        >
          <Check />
          {s.ready
            ? tr("บันทึกโปรไฟล์", "Save profile")
            : tr("เริ่มเรียน", "Start learning")}
        </button>
      </form>
      {status && <p role="status">{status}</p>}
      {s.ready && (
        <>
          <ImportGuest s={s} save={save} pending={pending} />
          <button
            disabled={pending}
            className="soft"
            onClick={() => {
              if (
                confirm(
                  tr(
                    "ล้างประวัติ คะแนน และคำศัพท์ของบัญชีนี้ทุกเครื่องหรือไม่",
                    "Reset account progress, scores and vocabulary on all devices?",
                  ),
                )
              )
                save(
                  { ...progress(), placement: null },
                  false,
                  () => (location.hash = "home"),
                );
            }}
          >
            {tr("ล้างผลการเรียน", "Reset progress")}
          </button>
          <button
            disabled={pending}
            className="danger"
            onClick={() => confirmDelete(!remove)}
          >
            {tr("ลบบัญชี", "Delete account")}
          </button>
          {remove && (
            <button
              className="danger"
              disabled={pending}
              onClick={async () => {
                if (
                  !confirm(
                    tr(
                      "ยืนยันลบบัญชีและข้อมูลถาวร กู้คืนไม่ได้",
                      "Permanently delete your account and history? This cannot be undone.",
                    ),
                  )
                )
                  return;
                const { data } = await db!.auth.getUser();
                if (data.user?.id !== uid)
                  return msg(tr("โปรดเข้าสู่ระบบใหม่", "Sign in again"));
                const { error } = await db!.rpc("delete_own_account", {
                  owner_id: data.user.id,
                });
                if (error) return msg(error.message);
                await db!.auth.signOut({ scope: "local" });
                location.replace(location.pathname + "#login");
                location.reload();
              }}
            >
              {tr("ยืนยันลบถาวร", "Confirm permanent deletion")}
            </button>
          )}
        </>
      )}
      <Logout pending={pending} />
    </article>
  );
}
export function Logout({ pending }: { pending: boolean }) {
  const tr = useText(),
    [problem, set] = useState("");
  return (
    <>
      <button
        className="soft"
        disabled={pending}
        onClick={async () => {
          const { error } = await db!.auth.signOut({ scope: "local" });
          if (error) set(error.message);
        }}
      >
        {tr("ออกจากระบบ", "Log out")}
      </button>
      {problem && <p>{problem}</p>}
    </>
  );
}
export function ImportGuest({ s, save, pending }: EditProps) {
  const tr = useText();
  const [data, set] = useState<State | null>(() => {
    try {
      return guest.load();
    } catch {
      return null;
    }
  });
  if (!data || !hasWork(data)) return null;
  return (
    <div className="hint">
      <p>
        {tr(
          "มีประวัติทดลองเรียนในเครื่องนี้ นำเข้าเฉพาะเมื่อเป็นของคุณ ระบบจะเก็บคะแนนเดิมของบัญชีและย้ายประวัติออกจากเครื่อง",
          "Guest progress found. Import only your own history. Account scores take priority. The local copy will be removed after sync.",
        )}
      </p>
      <button
        className="primary"
        disabled={pending}
        onClick={() =>
          save(combine(s, data), false, () => {
            guest.clear();
            set(null);
          })
        }
      >
        <ShieldCheck />
        {tr("นำเข้าประวัติของฉัน", "Import my practice")}
      </button>
    </div>
  );
}
