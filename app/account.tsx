"use client";
import { useEffect, useState } from "react";
import {
  AudioLines,
  ArrowRight,
  Headphones,
  Check,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import { guest, hasWork, combine, progress, State } from "./store";
import { LanguageSwitch, useLanguage } from "./i18n";

function useText() {
  const { lang } = useLanguage();
  return (th: string, en: string) => (lang === "th" ? th : en);
}
import { auth, learner } from "./firebase";
import { deleteDoc } from "firebase/firestore";
import {
  User,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  deleteUser,
} from "firebase/auth";

export function SessionGate({
  children,
}: {
  children: (uid: string) => React.ReactNode;
}) {
  const tr = useText();
  const [user, set] = useState<User | null>(),
    [path, route] = useState(""),
    [info, message] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    const change = () => {
      route(location.hash);
      message("");
    };
    change();
    window.addEventListener("hashchange", change);
    const off = auth
      ? onAuthStateChanged(auth, (u) => {
          if (
            u?.emailVerified &&
            ["#register", "#forgot", "#login"].includes(location.hash)
          )
            location.hash = "home";
          set(u);
        })
      : undefined;
    if (!auth) set(null);
    return () => {
      off?.();
      window.removeEventListener("hashchange", change);
    };
  }, []);
  if (user === undefined)
    return <p className="p-10">{tr("กำลังโหลด…", "Loading…")}</p>;
  if (user?.emailVerified) return children(user.uid);
  const register = path === "#register",
    forgot = path === "#forgot";
  const title = user
    ? tr("ยืนยันอีเมล", "Verify email")
    : forgot
      ? tr("รีเซ็ตรหัสผ่าน", "Reset password")
      : register
        ? tr("สร้างบัญชี", "Create account")
        : tr("เข้าสู่ระบบ", "Sign in");
  async function perform(data?: FormData, resend = false) {
    if (!auth || busy) return;
    wait(true);
    message("");
    const options = { url: location.origin + location.pathname };
    try {
      auth.languageCode = tr("th", "en");
      if (user) {
        if (resend) {
          await sendEmailVerification(user, options);
          message(tr("ส่งแล้ว", "Sent"));
        } else {
          await user.reload();
          await user.getIdToken(true);
          if (user.emailVerified) location.reload();
          else message(tr("ยังไม่ได้ยืนยัน", "Email not verified yet"));
        }
      } else if (!data) await signInWithPopup(auth, new GoogleAuthProvider());
      else {
        const email = String(data.get("email")).trim(),
          pass = String(data.get("password"));
        if (forgot) {
          await sendPasswordResetEmail(auth, email, options);
          message(
            tr("ถ้ามีบัญชีนี้ โปรดตรวจอีเมล", "If registered, check your email."),
          );
        } else if (register) {
          const result = await createUserWithEmailAndPassword(
            auth,
            email,
            pass,
          );
          await sendEmailVerification(result.user, options);
        } else await signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (e) {
      const code = (e as { code?: string }).code;
      message(
        [
          "auth/unauthorized-domain",
          "auth/operation-not-allowed",
          "auth/configuration-not-found",
        ].includes(code || "")
          ? tr(
              "ผู้ดูแลต้องเปิดวิธีเข้าสู่ระบบและอนุญาตโดเมนใน Firebase",
              "Enable this provider and authorize this domain in Firebase.",
            )
          : tr("ตรวจข้อมูลแล้วลองอีกครั้ง", "Check your details and retry.") +
              " " +
              (code || ""),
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
            <img src="./head.png" alt="" />
          </div>
        </section>
        <article className="fields">
          <h1>{title}</h1>
          {!auth && (
            <p className="hint" role="status">
              {tr(
                "ผู้ดูแลต้องตั้งค่า Firebase ก่อนเปิดให้เข้าสู่ระบบ",
                "The administrator must configure Firebase before sign-in.",
              )}
            </p>
          )}
          {user ? (
            <>
              <p>
                {tr(
                  "เปิดลิงก์ยืนยันในอีเมลแล้วกลับมาที่นี่",
                  "Check your email and verify in this browser.",
                )}
              </p>
              <small>{user.email}</small>
              <button
                className="primary"
                disabled={busy}
                onClick={() => perform()}
              >
                {tr("ยืนยันแล้ว", "Continue")}
              </button>
              <button
                className="soft"
                disabled={busy}
                onClick={() => perform(undefined, true)}
              >
                {tr("ส่งอีกครั้ง", "Resend")}
              </button>
              <Logout pending={busy} />
            </>
          ) : (
            <>
              <small>
                {tr(
                  "เข้าสู่ระบบเพื่อบันทึกผลและเรียนต่อได้ทุกเครื่อง",
                  "Sign in to save progress and continue across devices.",
                )}
              </small>
              {!forgot && (
                <button
                  className="soft w-full"
                  disabled={!auth || busy}
                  onClick={() => perform()}
                >
                  {tr("ดำเนินการต่อด้วย Google", "Continue with Google")}
                </button>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  perform(new FormData(e.currentTarget));
                }}
              >
                <label>
                  {tr("อีเมล", "Email")}
                  <input
                    required
                    name="email"
                    type="email"
                    autoComplete="email"
                  />
                </label>
                {!forgot && (
                  <label>
                    {tr("รหัสผ่าน", "Password")}
                    <input
                      required
                      name="password"
                      type="password"
                      minLength={register ? 8 : 1}
                      autoComplete={
                        register ? "new-password" : "current-password"
                      }
                    />
                  </label>
                )}
                <button disabled={!auth || busy} className="primary">
                  {busy ? "…" : title}
                  <ArrowRight />
                </button>
              </form>
              <div className="flex flex-wrap justify-between gap-3">
                <a href={register || forgot ? "#login" : "#register"}>
                  {register || forgot
                    ? tr("เข้าสู่ระบบ", "Sign in")
                    : tr("สร้างบัญชี", "Create account")}
                </a>
                {!forgot && !register && (
                  <a href="#forgot">{tr("ลืมรหัสผ่าน", "Forgot password?")}</a>
                )}
              </div>
            </>
          )}
          {info && <p role="status">{info}</p>}
        </article>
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
                try {
                  const u = auth?.currentUser;
                  if (
                    !u ||
                    u.uid !== uid ||
                    Date.now() -
                      Date.parse((await u.getIdTokenResult(true)).authTime) >
                      240000
                  )
                    return msg(
                      tr(
                        "ออกจากระบบและเข้าใหม่ก่อนลบบัญชี",
                        "Sign out and sign in again before deleting.",
                      ),
                    );
                  await deleteDoc(learner(uid));
                  await deleteUser(u);
                } catch (e) {
                  msg(String(e));
                }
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
          try {
            await signOut(auth!);
          } catch (e) {
            set(String(e));
          }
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
