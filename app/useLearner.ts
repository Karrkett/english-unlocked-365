import { useState, useEffect, useRef } from "react";
import {
  initial,
  State,
  guest,
  readAccount,
  writeAccount,
  date,
  db,
} from "./store";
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
    let disposed = false;
    function apply(next: State) {
      current.current = next;
      set(next);
    }
    if (!uid) {
      try {
        const data = guest.load();
        guest.save(data);
        apply(data);
      } catch {
        warn(
          note(
            "บันทึกไม่ได้ กรุณาเปิดพื้นที่จัดเก็บในเบราว์เซอร์",
            "Enable browser storage to save practice.",
          ),
        );
        apply(initial());
      }
      return;
    }
    async function refresh() {
      if (
        pending.current ||
        blocked.current ||
        (document.hidden && current.current)
      )
        return;
      try {
        const first = !current.current;
        if (!first) {
          const result = await db!
            .from("profiles")
            .select("revision")
            .eq("user_id", uid)
            .maybeSingle();
          if (result.error) throw result.error;
          if (result.data?.revision === revision.current) {
            if (!disposed && !blocked.current) warn("");
            return;
          }
        }
        const data = await readAccount(uid);
        if (
          disposed ||
          pending.current ||
          blocked.current ||
          data.rev < revision.current
        )
          return;
        revision.current = data.rev;
        if (data.state.ready) setLanguage(data.state.language);
        apply(data.state);
        warn("");
      } catch {
        if (!disposed)
          warn(
            note(
              "เชื่อมต่อข้อมูลไม่ได้ ตรวจเครือข่ายและการติดตั้งฐานข้อมูล",
              "Cannot sync. Check the network and database migration.",
            ),
          );
      }
    }
    void refresh();
    const timer = setInterval(refresh, 30000);
    const prevent = (e: BeforeUnloadEvent) => {
      if (pending.current || blocked.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", prevent);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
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
    if (!uid) {
      try {
        guest.save(next);
        warn("");
        after?.();
      } catch {
        warn(
          note(
            "ยังไม่ได้บันทึก อย่าปิดหน้านี้ กรุณาเปิดพื้นที่จัดเก็บ",
            "Not saved. Keep this tab open and enable storage.",
          ),
        );
      }
      return;
    }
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
