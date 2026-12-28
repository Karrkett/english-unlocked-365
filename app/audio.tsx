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
export function Player({
  line,
  small = false,
  pitch = 1,
  heard,
}: {
  line: string;
  small?: boolean;
  pitch?: number;
  heard?: () => void;
}) {
  const { t } = useLanguage();
  const [rate, set] = useState(1),
    [playing, on] = useState(false),
    [error, msg] = useState("");
  useEffect(() => () => window.speechSynthesis?.cancel(), [line]);
  function play(replay = false) {
    const synth = window.speechSynthesis;
    if (!synth) return msg("Speech synthesis unavailable");
    synth.cancel();
    if (playing && !replay) return on(false);
    const a = new SpeechSynthesisUtterance(line);
    a.lang = "en-US";
    a.rate = rate;
    a.pitch = pitch;
    a.onstart = () => {
      on(true);
      heard?.();
    };
    a.onend = () => on(false);
    a.onerror = (e) => {
      on(false);
      if (!["interrupted", "canceled"].includes(e.error))
        msg("Speech unavailable. Check your English voice settings.");
    };
    msg("");
    synth.speak(a);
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
            onChange={(e) => set(+e.target.value)}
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
export function Recorder({ recorded }: { recorded?: () => void } = {}) {
  const { t } = useLanguage();
  const ref = useRef<MediaRecorder | null>(null),
    [status, set] = useState(""),
    [url, save] = useState(""),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      ref.current?.stream.getTracks().forEach((t) => t.stop());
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
    let stream: MediaStream | undefined;
    try {
      set("Waiting");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (ref.current = new MediaRecorder(stream));
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (mounted.current) {
          if (chunks.some((c) => c.size > 0)) recorded?.();
          save(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
          set("");
        }
      };
      r.start();
      set("Stop recording");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      set("Microphone unavailable · Retry");
    }
  }
  return (
    <div className="flex flex-wrap gap-3 my-4">
      <button className="soft" disabled={status === "Waiting"} onClick={record}>
        <Mic />
        {t(status || "Record yourself")}
      </button>
      {url && <audio controls src={url} />}
    </div>
  );
}
