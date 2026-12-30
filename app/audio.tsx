import clips from "./clips.json";
import { prepare, recognize, compare, contour } from "./practice";
import { useLanguage } from "./i18n";
import { useEffect, useState, useRef } from "react";
import { Play, RotateCcw, Square, Mic, Volume2 } from "lucide-react";
export function Wave({ active = false }: { active?: boolean }) {
  return (
    <span aria-hidden className={"wave " + (active ? "pulse" : "")}>
      {Array.from({ length: 68 }, (_, i) => (
        <i
          key={i}
          style={{
            height:
              10 + 80 * Math.abs(Math.sin(i * 0.15) * Math.cos(i * 2.4)) + "%",
            animationDelay: -i * 0.15 + "s",
          }}
        />
      ))}
    </span>
  );
}
const files = new Map(clips.map((line, i) => [line, "./speech/" + i + ".mp3"]));
let halt: (() => void) | undefined;
export function Player({
  line,
  small = false,
  clip,
  reply,
  heard,
}: {
  line: string;
  small?: boolean;
  clip?: string;
  reply?: string;
  heard?: () => void;
}) {
  const { t } = useLanguage();
  const [rate, set] = useState(1),
    [playing, on] = useState(false),
    [error, msg] = useState("");
  const current = useRef<HTMLAudioElement | null>(null);
  function stop() {
    const a = current.current;
    if (a) {
      current.current = null;
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    on(false);
  }
  useEffect(
    () => () => {
      if (current.current) stop();
    },
    [line, clip, reply],
  );
  function play(replay = false) {
    const pause = playing && !replay;
    halt?.();
    if (pause) return;
    halt = stop;
    msg("");
    const sources = [
      clip || files.get(line),
      ...(reply ? [files.get(reply)] : []),
    ];
    const a = new Audio();
    current.current = a;
    a.preload = "auto";
    const fail = () => {
      if (current.current === a) {
        stop();
        msg("Audio unavailable. Please retry.");
      }
    };
    a.onerror = fail;
    a.onplaying = () => {
      if (current.current === a) {
        on(true);
        heard?.();
        a.onplaying = null;
      }
    };
    function next() {
      if (current.current !== a) return;
      if (!sources.length) {
        stop();
        return;
      }
      const src = sources.shift();
      if (!src) return fail();
      a.src = src;
      if (!a.onloadeddata) {
        a.defaultPlaybackRate = rate;
        a.onloadeddata = () => {
          a.playbackRate = a.defaultPlaybackRate;
        };
      }
      a.playbackRate = a.defaultPlaybackRate;
      a.play().catch(fail);
    }
    a.onended = next;
    next();
  }
  return (
    <div className={small ? "inline-flex items-center gap-2" : "player"}>
      <button
        title={t("Play synthesized speech")}
        className="icon"
        onClick={() => play()}
      >
        {playing ? (
          <Square />
        ) : small ? (
          <Volume2 />
        ) : (
          <Play fill="currentColor" />
        )}
      </button>
      {!small && (
        <>
          <button title={t("Replay")} onClick={() => play(true)}>
            <RotateCcw />
          </button>
          <Wave active={playing} />
          <select
            aria-label={t("Speed")}
            value={rate}
            onChange={(e) => {
              const speed = Number(e.target.value);
              set(speed);
              if (current.current) {
                current.current.defaultPlaybackRate = speed;
                current.current.playbackRate = speed;
              }
            }}
          >
            {[0.75, 1, 1.25].map((x) => (
              <option key={x} value={x}>
                {x}×
              </option>
            ))}
          </select>
          <small>{t("Speech synthesis · illustrative waveform")}</small>
        </>
      )}
      {error && <small role="alert">{t(error)}</small>}
    </div>
  );
}
export function Recorder({
  recorded,
  target,
  arrow,
}: {
  recorded?: () => void;
  target: string;
  arrow?: string;
}) {
  const { lang, t } = useLanguage();
  const tr = (th: string, en: string) => (lang === "th" ? th : en);
  const [status, set] = useState(""),
    [url, save] = useState(""),
    [heard, result] = useState<string | null>(null),
    [pitch, measure] = useState(""),
    [failed, fail] = useState(false);
  const ref = useRef<MediaRecorder | null>(null),
    alive = useRef(true),
    timer = useRef<number>(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      ref.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function record() {
    if (ref.current?.state === "recording") {
      ref.current.stop();
      return;
    }
    halt?.();
    set("Waiting");
    save("");
    result(null);
    measure("");
    fail(false);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (ref.current = new MediaRecorder(stream));
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        clearTimeout(timer.current);
        r.stream.getTracks().forEach((t) => t.stop());
        if (!alive.current) return;
        const blob = new Blob(chunks, { type: r.mimeType });
        save(URL.createObjectURL(blob));
        set("checking");
        try {
          const data = await new OfflineAudioContext(
            1,
            1,
            16000,
          ).decodeAudioData(await blob.arrayBuffer());
          const samples = data.getChannelData(0);
          if (!alive.current) return;
          if (arrow) measure(contour(samples));
          if (
            data.duration < 0.18 ||
            !samples.some((x) => Math.abs(x) > 0.012)
          ) {
            result("");
            return;
          }
          recorded?.();
          const text = await recognize(samples);
          if (alive.current) result(text);
        } catch {
          if (alive.current) fail(true);
        } finally {
          if (alive.current) set("");
        }
      };
      r.start();
      void prepare().catch(() => {});
      timer.current = window.setTimeout(() => {
        if (r.state === "recording") r.stop();
      }, 30000);
      set("Stop recording");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      set("Microphone unavailable · Retry");
    }
  }
  const parts = heard ? compare(target, heard) : [];
  const errors = parts.filter((p) => p.actual !== p.target);
  const checking = status === "checking";
  return (
    <div className="flex flex-wrap gap-3 my-4 items-center">
      <button
        className="soft"
        disabled={status === "Waiting" || checking}
        onClick={record}
      >
        <Mic />
        {checking
          ? tr("กำลังตรวจเสียง…", "Checking…")
          : t(status || "Record yourself")}
      </button>
      {url && <audio controls src={url} />}
      <small className="w-full">
        {tr(
          "ตรวจในเครื่อง · โหลดโมเดลประมาณ 40 MB ครั้งแรก · อัดได้ 30 วินาที",
          "On-device check · ~40 MB initial download · 30 seconds max",
        )}
      </small>
      {(failed || heard !== null || checking) && (
        <div
          role="status"
          className="w-full rounded-2xl bg-indigo-50 text-slate-900 p-4 grid gap-2 text-sm"
        >
          {checking ? (
            tr(
              "กำลังเตรียมโมเดลและตรวจคำพูด…",
              "Loading model and checking words…",
            )
          ) : failed ? (
            tr(
              "ตรวจคำไม่ได้ ลองอีกครั้งเมื่อเชื่อมต่ออินเทอร์เน็ต หรือใช้เบราว์เซอร์รุ่นใหม่",
              "Could not check words. Retry online or in a recent browser.",
            )
          ) : !heard ? (
            tr(
              "ได้ยินไม่ชัด ลองอัดใหม่ใกล้ไมค์",
              "No clear words detected. Try closer to the mic.",
            )
          ) : (
            <>
              <strong>
                {errors.length
                  ? tr("ลองทวนคำที่ไฮไลต์", "Review the highlighted words")
                  : tr("ระบบได้ยินครบตรงกับตัวอย่าง", "All words matched")}
              </strong>
              <div>
                {tr("ตัวอย่าง", "Target")} · {target}
              </div>
              <div>
                {tr("ได้ยิน", "Heard")} · {heard}
              </div>
              <div className="flex flex-wrap gap-2">
                {parts.map(({ target: a, actual: b }, i) => (
                  <span
                    key={i}
                    className={
                      "rounded-lg px-2 py-1 " +
                      (a === b
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-950")
                    }
                  >
                    {a === b
                      ? a
                      : !a
                        ? tr("เกิน ", "Extra ") + b
                        : !b
                          ? tr("ขาด ", "Missing ") + a
                          : b + " → " + a}
                  </span>
                ))}
              </div>
              <div>
                {tr(
                  "เทียบคำที่ถอดได้ ระบบอาจฟังผิดและไม่ได้วัดเสียงรายพยัญชนะ",
                  "Transcript comparison can mishear speech and does not grade individual sounds.",
                )}
              </div>
            </>
          )}
          {arrow && (
            <div>
              {tr("ทำนองโดยประมาณ", "Estimated pitch")} ·{" "}
              {pitch || tr("เสียงไม่พอ", "Too little voice")}{" "}
              {pitch &&
                (arrow === pitch
                  ? tr("ตรงกับตัวอย่าง", "Matches example")
                  : tr("ลองอีกครั้ง ", "Try again ") +
                    arrow +
                    " " +
                    (arrow === "↗"
                      ? tr("ยกเสียงท้าย", "Lift the ending")
                      : arrow === "↘"
                        ? tr("ลดเสียงท้าย", "Lower the ending")
                        : tr("ขึ้นกลางแล้วลดท้าย", "Rise then fall")))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
