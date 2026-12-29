import { useState, useEffect, useRef } from "react";
import { initial, State, writeAccount, date } from "./store";
import { learner } from "./firebase";
import { onSnapshot } from "firebase/firestore";
import { setLanguage, useLanguage } from "./i18n";

export function useLearner(uid: string) {
  const [state, set] = useState<State>(),
    [problem, warn] = useState(""),
    [saving, busy] = useState(false);
  const current = useRef<State | null>(null),
    revision = useRef(0),
    queue = useRef(Promise.resolve()),
    pending = useRef(0),
    blocked = useRef(false);
  const { lang } = useLanguage();
  const note = (thai: string, en: string) => (lang === "th" ? thai : en);
  useEffect(() => {
    const off = onSnapshot(
      learner(uid),
      { includeMetadataChanges: true },
      (snap) => {
        if (
          snap.metadata.hasPendingWrites ||
          snap.metadata.fromCache ||
          pending.current ||
          blocked.current
        )
          return;
        const data = snap.data();
        if ((data?.rev ?? 0) < revision.current) return;
        const next: State = { ...initial(), ...data?.state };
        revision.current = data?.rev ?? 0;
        current.current = next;
        if (next.ready) setLanguage(next.language);
        set(next);
        warn("");
      },
      () =>
        warn(
          note(
            "อ่านข้อมูลไม่ได้ ตรวจสิทธิ์ Firestore แล้วลองใหม่",
            "Check Firestore permissions and retry.",
          ),
        ),
    );
    const timer = setTimeout(() => {
      if (!current.current)
        warn(
          note(
            "กำลังรอเครือข่าย กรุณาตรวจการเชื่อมต่อ",
            "Waiting for the network. Check your connection.",
          ),
        );
    }, 12000);
    const prevent = (e: BeforeUnloadEvent) => {
      if (pending.current || blocked.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", prevent);
    return () => {
      off();
      clearTimeout(timer);
      window.removeEventListener("beforeunload", prevent);
    };
  }, [uid]);

  function update(patch: Partial<State>, active = false, after?: () => void) {
    if (!current.current || blocked.current) return;
    const prev = current.current,
      next = { ...prev, ...patch };
    if (active) {
      const today = date(0, next.zone);
      next.activity = {
        ...next.activity,
        [today]: (next.activity[today] || 0) + 1,
      };
    }
    current.current = next;
    set(next);
    pending.current++;
    busy(true);
    queue.current = queue.current.then(async () => {
      try {
        if (blocked.current) return;
        const rev = await writeAccount(uid, revision.current, next);
        if (rev < 0) {
          blocked.current = true;
          warn(
            note(
              "ข้อมูลเปลี่ยนจากอุปกรณ์อื่น รายการล่าสุดยังไม่ถูกบันทึก โหลดข้อมูลบัญชีใหม่แล้วทำรายการซ้ำ",
              "Another device updated this account. Reload and repeat your unsaved changes.",
            ),
          );
          return;
        }
        revision.current = rev;
        warn("");
        after?.();
      } catch {
        blocked.current = true;
        warn(
          note(
            "บันทึกไม่สำเร็จ อย่าปิดหน้านี้ ตรวจเครือข่ายแล้วลองอีกครั้ง",
            "Save failed. Keep this tab open, check your connection and retry.",
          ),
        );
      } finally {
        pending.current--;
        if (!pending.current) busy(false);
      }
    });
  }
  function retry() {
    if (!current.current || !blocked.current) {
      location.reload();
      return;
    }
    blocked.current = false;
    update({});
  }
  useEffect(() => {
    if (uid && state?.ready && lang !== state.language)
      update({ language: lang });
  }, [lang]);
  return { state, problem, update, saving, retry, blocked: blocked.current };
}
