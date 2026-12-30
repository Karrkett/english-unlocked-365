import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Clapperboard,
  Puzzle,
  Grid3x3,
  Headphones,
  Layers,
  Trophy,
} from "lucide-react";
import { lessons, words, scenes } from "./data";
import { useLanguage } from "./i18n";
import { Player, Recorder } from "./audio";

const menu = [
  [
    "video",
    "ตอบกลับในฉาก",
    "Scene reply",
    "ฟังคลิปแล้วเลือกบทพูดต่อไป",
    "Listen and pick the best reply",
    Clapperboard,
  ],
  [
    "order",
    "เรียงประโยค",
    "Sentence shuffle",
    "แตะคำเรียงตามเสียงที่ได้ยิน",
    "Put the spoken words in order",
    Puzzle,
  ],
  [
    "match",
    "จับคู่คำศัพท์",
    "Word pairs",
    "จับคู่คำอังกฤษกับความหมายไทย",
    "Match English words to Thai meanings",
    Layers,
  ],
  [
    "cross",
    "ปริศนาอักษรไขว้",
    "Crossword",
    "เติมคำจากคำใบ้ภาษาไทย",
    "Solve the Thai clues in English",
    Grid3x3,
  ],
  [
    "listen",
    "ฟังจับคำ",
    "Missing word",
    "ฟังแล้วเติมคำที่หายไป",
    "Listen for the missing word",
    Headphones,
  ],
] as const;
function mix<T>(list: T[], seed: number) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    seed = (Math.imul(seed + 7, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((x, i) => x === list[i])) a.push(a.shift()!);
  return a;
}
const pool = lessons.filter((l) => l.line.trim().split(/\s+/).length >= 3);
const clean = (line: string) =>
  line
    .toLowerCase()
    .replace(/[^a-z'’ -]/g, "")
    .trim()
    .split(/\s+/);
const bank = [
  ...new Set(pool.flatMap((l) => clean(l.line)).filter((x) => x.length >= 3)),
];
const singles = words.filter((w) => /^[a-z]{3,7}$/.test(w.word));
function board(seed: number) {
  const list = mix(singles, seed);
  const down = list.find((w) => w.word.length === 7)!;
  const entries = [{ ...down, start: 5, step: 11 }];
  for (let y = 0; y < 7; y += 2) {
    const w = list.find(
      (w) =>
        !entries.some((e) => e.word === w.word) &&
        w.word.length <= 6 &&
        w.word.includes(down.word[y]),
    );
    if (w)
      entries.push({
        ...w,
        start: y * 11 + 5 - w.word.indexOf(down.word[y]),
        step: 1,
      });
  }
  return entries;
}
function useTr() {
  const { lang } = useLanguage();
  return (th: string, en: string) => (lang === "th" ? th : en);
}
type Props = {
  mode: string;
  games: Record<string, number>;
  win: (key: string, n: number) => void;
};
export default function Games({ mode, games, win }: Props) {
  const tr = useTr();
  const item = menu.find((m) => m[0] === mode);
  const [completed, finish] = useState<number | null>(null);
  if (!item)
    return (
      <section className="arcade">
        <h1>{tr("เกมฝึกภาษา", "English games")}</h1>
        <p>
          {tr(
            "เลือกเกมที่อยากฝึก ระบบจำด่านที่ผ่านแล้วให้คุณ",
            "Pick a game. Completed rounds are saved automatically.",
          )}
        </p>
        <div className="game-menu">
          {menu.map(([key, th, en, a, b, Icon]) => (
            <a key={key} href={"#games/" + key}>
              <Icon />
              <h2>{tr(th, en)}</h2>
              <div>{tr(a, b)}</div>
              <span>
                {tr("ด่านที่ผ่าน", "Rounds cleared")} · {games[key] || 0}
                <ArrowRight />
              </span>
            </a>
          ))}
        </div>
      </section>
    );
  const n = completed ?? games[mode] ?? 0;
  const won = completed !== null;
  function clear() {
    if (!won) {
      finish(n);
      win(mode, n + 1);
    }
  }
  return (
    <section className="arcade">
      <a className="more" href="#games">
        <ArrowLeft />
        {tr("ทุกเกม", "All games")}
      </a>
      <article className="game-box">
        <div className="row">
          <h2>{tr(item[1], item[2])}</h2>
          <b>
            {tr("ด่าน", "Round")} {n + 1}
          </b>
        </div>
        <p>{tr(item[3], item[4])}</p>
        <div key={n}>
          {mode === "match" ? (
            <Pairs n={n} clear={clear} />
          ) : mode === "cross" ? (
            <Cross n={n} clear={clear} won={won} />
          ) : mode === "order" ? (
            <Order n={n} clear={clear} won={won} />
          ) : (
            <Choice video={mode === "video"} n={n} clear={clear} won={won} />
          )}
        </div>
        {won && (
          <div className="victory" role="status">
            <Trophy />
            {tr("ผ่านด่านแล้ว!", "Round cleared!")}
            <button
              className="primary"
              onClick={() => {
                finish(null);
                window.scrollTo(0, 0);
              }}
            >
              {tr("ด่านถัดไป", "Next round")}
              <ArrowRight />
            </button>
          </div>
        )}
      </article>
    </section>
  );
}
type Round = { n: number; clear: () => void; won: boolean };
function Choice({ n, clear, won, video }: Round & { video: boolean }) {
  const tr = useTr(),
    { t } = useLanguage();
  const [miss, set] = useState<string[]>([]),
    [ready, enable] = useState(false),
    [broken, fallback] = useState(false);
  const i = n % scenes.length,
    scene = scenes[i],
    l = pool[(n + 10) % pool.length];
  const tokens = clean(l.line);
  const pos = tokens.reduce(
    (p, w, k) => (w.length > tokens[p].length ? k : p),
    0,
  );
  const answer = video ? scene.reply : tokens[pos];
  const other = video
    ? [1, 3].map((d) => scenes[(i + d) % scenes.length].reply)
    : mix(
        bank.filter((w) => w !== answer && w.length === answer.length),
        n,
      )
        .concat(bank.filter((w) => w !== answer && w.length !== answer.length))
        .slice(0, 2);
  return (
    <>
      {video && !broken ? (
        <video
          controls
          playsInline
          poster={"./" + i + ".jpg"}
          aria-label={t(scene.title)}
          src={"./rounds/" + i + ".mp4"}
          onEnded={() => enable(true)}
          onError={() => fallback(true)}
        />
      ) : (
        <Player line={video ? scene.line : l.line} heard={() => enable(true)} />
      )}
      {video && !ready && (
        <small>
          {tr(
            "กดเล่นและฟังให้จบเพื่อเปิดตัวเลือก",
            "Play the clip to unlock the choices.",
          )}
        </small>
      )}
      {!video && (
        <h3>{tokens.map((w, k) => (k === pos ? "____" : w)).join(" ")}</h3>
      )}
      <div className="choices">
        {mix([answer, ...other], n + 13).map((x) => (
          <button
            className="piece"
            key={x}
            disabled={won || miss.includes(x) || !ready}
            data-mark={
              won && x === answer ? "ok" : miss.includes(x) ? "bad" : ""
            }
            onClick={() => (x === answer ? clear() : set([...miss, x]))}
          >
            {x}
          </button>
        ))}
      </div>
      {!!miss.length && !won && (
        <p role="status">{tr("ยังไม่ตรง ลองฟังอีกครั้ง", "Try listening again.")}</p>
      )}
      {won && (
        <>
          <h3>{video ? scene.line : l.line}</h3>
          <p>{video ? scene.thai : l.thai}</p>
          {video && (
            <>
              <h3>
                {answer} <Player small line={answer} />
              </h3>
              <p>{scene.translation}</p>
              <Recorder target={answer} />
            </>
          )}
        </>
      )}
    </>
  );
}
function Order({ n, clear, won }: Round) {
  const l = pool[n % pool.length],
    tokens = l.line.split(/\s+/),
    tr = useTr();
  const [used, set] = useState<number[]>([]);
  const wrong = used.findIndex((id, i) => tokens[id] !== tokens[i]);
  return (
    <>
      <Player line={l.line} />
      <p>{l.thai}</p>
      <div className="tray">
        {!used.length && tr("แตะคำด้านล่างเพื่อเริ่ม", "Tap words below to start")}
        {used.map((j, k) => (
          <button
            key={j}
            disabled={won}
            className="piece"
            data-mark={
              won
                ? "ok"
                : used.length === tokens.length && wrong === k
                  ? "bad"
                  : ""
            }
            onClick={() => set(used.filter((x) => x !== j))}
          >
            {tokens[j]}
          </button>
        ))}
      </div>
      <div className="tray bank">
        {mix(
          tokens.map((_, i) => i),
          n + 21,
        ).map((j) => (
          <button
            key={j}
            className="piece"
            disabled={used.includes(j)}
            onClick={() => {
              const next = [...used, j];
              set(next);
              if (next.map((i) => tokens[i]).join(" ") === tokens.join(" "))
                clear();
            }}
          >
            {tokens[j]}
          </button>
        ))}
      </div>
      {!won && used.length > 0 && (
        <button className="soft" onClick={() => set([])}>
          {tr("เรียงใหม่", "Clear")}
        </button>
      )}
      {used.length === tokens.length && !won && (
        <p role="status">
          {tr("ตรวจคำตำแหน่งที่ ", "Check word ")}
          {wrong + 1}
        </p>
      )}
    </>
  );
}
function Pairs({ n, clear }: Omit<Round, "won">) {
  const tr = useTr(),
    [pick, set] = useState(-1),
    [done, match] = useState<number[]>([]),
    [error, warn] = useState(-1);
  const group = [0, 1, 2, 3, 4].map((j) => words[(n * 5 + j) % words.length]);
  return (
    <>
      <div className="pairs">
        {[group.map((_, i) => i), mix([0, 1, 2, 3, 4], n + 17)].map(
          (col, k) => (
            <div key={k} className="choices">
              {col.map((i) => (
                <button
                  key={i}
                  className="piece"
                  data-mark={
                    done.includes(i)
                      ? "ok"
                      : k === 1 && error === i
                        ? "bad"
                        : k === 0 && pick === i
                          ? "chosen"
                          : ""
                  }
                  disabled={done.includes(i) || (k === 1 && pick < 0)}
                  onClick={() => {
                    if (!k) {
                      set(i);
                      warn(-1);
                    } else if (i === pick) {
                      match([...done, i]);
                      warn(-1);
                      set(-1);
                      if (done.length === 4) clear();
                    } else warn(i);
                  }}
                >
                  {k ? group[i].meaning : group[i].word}
                </button>
              ))}
            </div>
          ),
        )}
      </div>
      <p role="status">
        {done.length}/5 ·{" "}
        {error >= 0
          ? tr("ลองความหมายอื่น", "Try another meaning")
          : pick >= 0
            ? tr("เลือกความหมายภาษาไทย", "Choose the Thai meaning")
            : done.length < 5
              ? tr("เลือกคำอังกฤษก่อน", "Select an English word first")
              : "✓"}
      </p>
    </>
  );
}
function Cross({ n, clear, won }: Round) {
  const tr = useTr(),
    entries = board(n);
  const [letters, set] = useState<Record<number, string>>({}),
    [selected, select] = useState(0),
    [checked, check] = useState(false);
  const grid: Record<number, string> = {};
  const ids = entries.map((e) =>
    [...e.word].map((c, i) => {
      const id = e.start + i * e.step;
      grid[id] = c;
      return id;
    }),
  );
  const active = ids[selected];
  const next = (id: number) => document.getElementById("cell-" + id)?.focus();
  function enter(id: number, value: string) {
    const v = value
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(-1);
    const a = { ...letters, [id]: v };
    set(a);
    check(false);
    if (Object.keys(grid).every((x) => a[+x] === grid[+x])) clear();
    else if (v) next(active[active.indexOf(id) + 1]);
  }
  return (
    <>
      <div className="crossgrid">
        {Array.from({ length: 77 }, (_, id) =>
          grid[id] ? (
            <label
              key={id}
              data-mark={
                won
                  ? "ok"
                  : checked && letters[id] !== grid[id]
                    ? "bad"
                    : active.includes(id)
                      ? "chosen"
                      : ""
              }
            >
              <sup>
                {entries
                  .map((e, j) => (e.start === id ? j + 1 : ""))
                  .filter(Boolean)
                  .join("/")}
              </sup>
              <input
                id={"cell-" + id}
                aria-label={tr("ช่อง ", "Cell ") + (id + 1)}
                autoComplete="off"
                autoCapitalize="characters"
                disabled={won}
                value={letters[id] || ""}
                onFocus={(e) => {
                  e.target.select();
                  if (!active.includes(id))
                    select(ids.findIndex((a) => a.includes(id)));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !letters[id])
                    next(active[active.indexOf(id) - 1]);
                }}
                onChange={(e) => enter(id, e.target.value)}
              />
            </label>
          ) : (
            <i key={id} />
          ),
        )}
      </div>
      <div className="choices">
        {entries.map((e, j) => (
          <button
            key={e.word}
            disabled={won}
            className="piece"
            data-mark={
              ids[j].every((id) => letters[id] === grid[id])
                ? "ok"
                : selected === j
                  ? "chosen"
                  : ""
            }
            onClick={() => {
              select(j);
              requestAnimationFrame(() =>
                next(ids[j].find((id) => !letters[id]) ?? e.start),
              );
            }}
          >
            {j + 1} {j ? "→" : "↓"} {e.meaning} ({e.word.length})
          </button>
        ))}
      </div>
      {!won && (
        <div className="tray bank">
          <button className="soft" onClick={() => check(true)}>
            {tr("ตรวจตัวอักษร", "Check letters")}
          </button>
          <button
            className="soft"
            onClick={() => {
              const id = active.find((x) => letters[x] !== grid[x]);
              if (id !== undefined) enter(id, grid[id]);
              else
                select(
                  ids.findIndex((a) => a.some((x) => letters[x] !== grid[x])),
                );
            }}
          >
            {tr("ใบ้หนึ่งตัว", "Reveal a letter")}
          </button>
        </div>
      )}
    </>
  );
}
