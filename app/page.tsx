"use client";
import { useLanguage, LanguageSwitch } from "./i18n";

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  ChartNoAxesColumn,
  Clapperboard,
  AudioLines,
  Settings,
  CalendarDays,
  Bell,
  ChevronRight,
  Flame,
  Layers,
  Clock3,
  Play,
  ArrowRight,
  Headphones,
  Check,
  Star,
  Menu,
  Mic,
  Target,
} from "lucide-react";
import { lessons, levels, scenes, words } from "./data";
import { initial, State, date, repository } from "./store";
import { Player, Recorder, Wave } from "./audio";
import Lab from "./lab";
const pages = [
  "Dashboard",
  "Lesson Library",
  "Vocabulary Bank",
  "My Progress",
  "Visual Listening",
  "Sound Lab",
  "Settings",
];
const icons = [
  LayoutDashboard,
  BookOpen,
  Bookmark,
  ChartNoAxesColumn,
  Clapperboard,
  AudioLines,
  Settings,
];
const routes = [
  "home",
  "lessons",
  "vocabulary",
  "progress",
  "scenes",
  "lab",
  "settings",
];
const formatDay = (t: (s: string) => string, id: number) =>
  t("Day") + " " + String(id + 1).padStart(2, "0");
const link = (id: number) => (id < 365 ? "#lessons/" + id : "#scenes/" + id);
const toggle = <T,>(a: T[], v: T) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
const steps = [
  "Listen First",
  "See the Sounds",
  "Understand the Meaning",
  "Learn Vocabulary",
  "Real Conversation",
  "Shadowing Practice",
  "Speaking Practice",
  "Mini Quiz",
];
const filmSteps = [
  "Watch the Scene",
  "Identify the Words",
  "Guess the Meaning",
  "Reveal the Transcript",
  "Connected Speech",
  "Practice Pronunciation",
  "Shadow the Dialogue",
  "Comprehension Quiz",
];
type Update = (patch: Partial<State>, active?: boolean) => void;
export default function App() {
  const { lang, t } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const [state, set] = useState<State>(),
    [hash, route] = useState(""),
    [menu, open] = useState(false),
    [bell, notify] = useState(false),
    [error, warn] = useState("");
  useEffect(() => {
    function read() {
      route(location.hash.slice(1));
      open(false);
      notify(false);
      window.scrollTo(0, 0);
    }
    read();
    window.addEventListener("hashchange", read);
    try {
      const s = repository.load();
      set(s);
      repository.save(s);
    } catch {
      warn("Could not load or save local progress. Check browser storage.");
      set(initial());
    }
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (!state)
    return (
      <div className="p-12 animate-pulse">
        {t("Loading your learning space…")}
      </div>
    );
  const s = state;
  const update: Update = (patch, active = false) => {
    const next = { ...s, ...patch };
    if (active)
      next.activity = {
        ...s.activity,
        [date()]: (s.activity[date()] || 0) + 1,
      };
    set(next);
    try {
      repository.save(next);
      warn("");
    } catch {
      warn("Progress is temporary. Enable browser storage to save.");
    }
  };
  const [path, num] = hash.split("/"),
    p = Math.max(0, routes.indexOf(path)),
    id = Number(num),
    room = p === 4 && !!scenes[id - 365],
    detail = room || (p === 1 && !!lessons[id]),
    current = lessons.find((l) => !s.done.includes(l.id)) || lessons[0],
    count = s.done.filter((i) => i < 365).length;
  let streak = 0;
  const offset = s.activity[date()] ? 0 : -1;
  while (s.activity[date(offset - streak)]) streak++;
  function nav(i: number) {
    const Icon = icons[i];
    return (
      <a
        key={i}
        className={p === i ? "selected" : ""}
        href={"#" + routes[i]}
        onClick={() => open(false)}
      >
        <Icon />
        {t(pages[i])}
      </a>
    );
  }
  const percent = Math.round((count / 365) * 1000) / 10;
  return (
    <div className={menu ? "opened" : ""}>
      {menu && (
        <button
          aria-label={t("Close menu")}
          className="scrim"
          onClick={() => open(false)}
        />
      )}
      <aside>
        <a href="#home" className="logo">
          <b>
            <AudioLines size={29} />
          </b>
          <span>
            English
            <br />
            Unlocked <em>365</em>
          </span>
        </a>
        <label>{t("Menu")}</label>
        {[0, 1, 2, 3].map(nav)}
        <label>{t("Practice")}</label>
        {[4, 5].map(nav)}
        <div className="mt-auto" />
        {nav(6)}
        <a href="#settings" className="profile">
          <b>{s.name[0].toUpperCase()}</b>
          <span>
            {s.name}
            <small>{t("English learner")}</small>
          </span>
          <ChevronRight className="ml-auto" />
        </a>
      </aside>
      <div className="shell">
        <header>
          <button
            className="mobile"
            onClick={() => open(!menu)}
            aria-label={t("Open navigation")}
          >
            <Menu />
          </button>
          <strong>{t(pages[p])}</strong>
          <div className="ml-auto flex items-center gap-4">
            <LanguageSwitch />
            <span className="date">
              <CalendarDays />
              {new Date().toLocaleDateString(
                lang === "th" ? "th-TH" : "en-US",
                {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                },
              )}
            </span>
            <button
              className="bell"
              aria-label={t("Notifications")}
              onClick={() => notify(!bell)}
            >
              <Bell />
            </button>
          </div>
          {bell && (
            <article className="notice">
              <h3>{t("Today's practice")}</h3>
              <a href={link(current.id)} onClick={() => notify(false)}>
                {formatDay(t, current.id)} · {current.line} →
              </a>
            </article>
          )}
        </header>
        <main key={hash} className={room ? "room" : ""}>
          {error && <p role="alert">{t(error)}</p>}
          {(p === 0 || p === 3) && (
            <>
              <h1>
                {p === 0 ? (
                  <>
                    {t("Welcome back,")} {s.name}! <span>👋</span>
                  </>
                ) : (
                  t("Learning progress")
                )}
              </h1>
              <p>
                {p === 0
                  ? t("Let’s keep building your English, one day at a time.")
                  : t("Your journey across all four levels.")}
              </p>
              {!p && (
                <section className="hero">
                  <div className="art">
                    <Wave />
                    <img src="./head.png" alt="" />
                    <b>✦</b>
                    <b>✦</b>
                    <b>✦</b>
                  </div>
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <span className="badge">
                        <i />
                        {t("Today's lesson")}
                      </span>
                      <strong>{formatDay(t, current.id)} / 365</strong>
                    </div>
                    <h2>{current.line}</h2>
                    <div className="meta">
                      <Headphones />
                      {t(current.category)}
                      <span /> <Clock3 />
                      {t("10 min")}
                    </div>
                    <a className="cta" href={link(current.id)}>
                      <Play size={17} fill="currentColor" />
                      {t("Continue Learning")}
                      <ArrowRight />
                    </a>
                  </div>
                </section>
              )}
              <div className="stats">
                <Stat
                  icon={Flame}
                  label={t("Learning streak")}
                  value={streak}
                  unit={t(streak === 1 ? "day" : "days")}
                />
                <Stat
                  icon={Target}
                  label={t("Course progress")}
                  value={percent + "%"}
                  unit={count + " / 365 " + t("lessons")}
                  percent={percent}
                />
                <Stat
                  icon={Layers}
                  label={t("Vocabulary")}
                  value={s.learned.length}
                  unit={t("words learned")}
                />
              </div>
              <div className="panels">
                <Activity s={s} />
                <article>
                  <div className="row">
                    <h3>{t(p ? "Practice summary" : "Up next")}</h3>
                    {!p && (
                      <a className="more" href="#lessons">
                        {t("View all")} <ArrowRight />
                      </a>
                    )}
                  </div>
                  {p
                    ? Object.entries({
                        "Completed lessons": count,
                        "Completed scenes": s.done.length - count,
                        "Average quiz score": s.done.length
                          ? Math.round(
                              Object.values(s.scores).reduce(
                                (a, b) => a + b,
                                0,
                              ) / s.done.length,
                            ) + "%"
                          : "—",
                        "Listening steps": s.listened.length,
                        "Speaking steps": s.spoken.length,
                        "Saved / Difficult":
                          s.saved.length + " / " + s.hard.length,
                      }).map(([k, v]) => (
                        <div key={k} className="row py-2">
                          {t(k)}
                          <b>{v}</b>
                        </div>
                      ))
                    : lessons
                        .slice(current.id + 1, current.id + 4)
                        .map((l) => <LessonRow key={l.id} l={l} s={s} />)}
                </article>
              </div>
              {p ? (
                <article>
                  <h3>{t("Quiz scores")}</h3>
                  {s.done.length
                    ? s.done.map((i) => (
                        <a className="row py-3" href={link(i)} key={i}>
                          {lessons[i]?.line || t(scenes[i - 365]?.title)}
                          <b>{s.scores[i]}%</b>
                        </a>
                      ))
                    : t("Finish a quiz to see scores here.")}
                </article>
              ) : (
                <a href="#scenes" className="feature">
                  <Clapperboard />
                  {t("Cinematic Visual Listening")}
                  <ArrowRight className="ml-auto" />
                </a>
              )}
            </>
          )}
          {detail ? (
            <Study id={id} s={s} update={update} />
          ) : [1, 2, 4].includes(p) ? (
            <Library p={p} s={s} update={update} />
          ) : null}
          {p === 5 && <Lab />}
          {p === 6 && (
            <article>
              <h1>{t("Settings")}</h1>
              <form
                className="flex gap-2 flex-wrap my-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(
                    new FormData(e.currentTarget).get("name"),
                  ).trim();
                  if (name) {
                    update({ name });
                    location.hash = "home";
                  }
                }}
              >
                <input
                  aria-label={t("Name")}
                  name="name"
                  required
                  maxLength={20}
                  defaultValue={s.name}
                />
                <button className="primary">{t("Save name")}</button>
              </form>
              <p>
                {t(
                  "Progress is stored on this device. The first visit includes example activity. Audio uses browser speech synthesis.",
                )}
              </p>
              <button
                className="soft mt-4"
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Clear all activity, scores and saved words on this device?",
                      ),
                    )
                  ) {
                    update({ ...initial(), name: s.name });
                    location.hash = "home";
                  }
                }}
              >
                {t("Reset progress and start Day 01")}
              </button>
            </article>
          )}
        </main>
      </div>
    </div>
  );
}
function Stat({
  icon: Icon,
  label,
  value,
  unit,
  percent,
}: {
  icon: typeof Flame;
  label: string;
  value: string | number;
  unit: string;
  percent?: number;
}) {
  return (
    <article>
      <b className="tile">
        <Icon />
      </b>
      <div>
        <p>{label}</p>
        <strong>{value}</strong> <small>{unit}</small>
        {percent !== undefined && <progress max={100} value={percent} />}
      </div>
    </article>
  );
}
function LessonRow({ l, s }: { l: (typeof lessons)[number]; s: State }) {
  const { t } = useLanguage();
  const Icon = [Headphones, AudioLines, BookOpen, Mic][l.id % 4];
  return (
    <a href={link(l.id)} className="lesson">
      <b className="tile">
        <Icon />
      </b>
      <div>
        <small>{formatDay(t, l.id)}</small>
        {l.line}
      </div>
      {s.done.includes(l.id) ? <Check /> : <ChevronRight />}
    </a>
  );
}
function Activity({ s }: { s: State }) {
  const { lang, t } = useLanguage();
  const [week, set] = useState(0),
    days = Array.from({ length: 7 }, (_, i) => date(i - 6 - week * 7)),
    max = Math.max(4, ...days.map((d) => s.activity[d] || 0)),
    step = Math.ceil(max / 4);
  return (
    <article>
      <div className="row">
        <h3>{t("Weekly activity")}</h3>
        <select
          aria-label={t("Activity period")}
          onChange={(e) => set(+e.target.value)}
        >
          <option value="0">{t("Last 7 days")}</option>
          <option value="1">{t("Previous 7")}</option>
        </select>
      </div>
      <small>{t("Practice steps")}</small>
      <div className="chart">
        {[4, 3, 2, 1, 0].map((v) => (
          <div key={v}>{v * step}</div>
        ))}
        <section>
          {days.map((d) => (
            <span key={d}>
              <i
                title={d + " · " + (s.activity[d] || 0)}
                style={{
                  height: (100 * (s.activity[d] || 0)) / (4 * step) + "%",
                }}
              />
              <small>
                {new Date(d + "T12:00").toLocaleDateString(lang, {
                  weekday: lang === "th" ? "narrow" : "short",
                })}
              </small>
            </span>
          ))}
        </section>
      </div>
    </article>
  );
}
type Props = { s: State; update: Update };
function Library({ p, s, update }: Props & { p: number }) {
  const { t } = useLanguage();
  const [query, search] = useState(""),
    [cat, filter] = useState(""),
    [level, difficulty] = useState(""),
    [page, go] = useState(0),
    [mode, select] = useState("All"),
    [flash, flip] = useState(false);
  const film = p === 4,
    vocab = p === 2,
    data = film ? scenes : vocab ? words : lessons;
  const results = data.filter(
    (l) =>
      (!cat || cat === l.category) &&
      (!level || ("level" in l && l.level === level)) &&
      [
        l.line,
        l.thai,
        l.word,
        l.meaning,
        l.category,
        t(l.category),
        "title" in l ? t(l.title) : "Day " + String(l.id + 1).padStart(2, "0"),
        "title" in l ? l.title : formatDay(t, l.id),
        l.reply,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (mode === "All" ||
        (mode === "Saved"
          ? s.saved
          : mode === "Learned"
            ? s.learned
            : s.hard
        ).includes(l.word)),
  );
  const size = flash ? 1 : film ? 6 : 12,
    index = Math.min(page, Math.max(0, Math.ceil(results.length / size) - 1));
  return (
    <>
      <h1>{film ? t("Cinematic Visual Listening") : t(pages[p])}</h1>
      <p>
        {film
          ? t(
              "Listen to original scenes, uncover the dialogue and shadow each line.",
            )
          : vocab
            ? t(
                "Build your personal review deck. Pronunciation uses speech synthesis.",
              )
            : t("365 daily lessons across four levels.")}
      </p>
      <div className="filters" onChange={() => go(0)}>
        <input
          type="search"
          placeholder={t("Search…")}
          aria-label={t("Search")}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label={t("Category")}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">
            {p === 1 ? t("All levels") : t("All categories")}
          </option>
          {Array.from(new Set(data.map((l) => l.category))).map((c) => (
            <option key={c} value={c}>
              {t(c)}
            </option>
          ))}
        </select>
        {film && (
          <select
            aria-label={t("Difficulty")}
            onChange={(e) => difficulty(e.target.value)}
          >
            <option value="">{t("All difficulties")}</option>
            {["B1", "B2", "C1"].map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        )}
        {vocab && (
          <>
            <select
              aria-label={t("Word status")}
              onChange={(e) => select(e.target.value)}
            >
              {["All", "Saved", "Learned", "Difficult"].map((c) => (
                <option key={c} value={c}>
                  {t(c)}
                </option>
              ))}
            </select>
            <button
              className="primary"
              onClick={() => {
                flip(!flash);
                go(0);
              }}
            >
              {flash ? t("List") : t("Flashcards")}
            </button>
          </>
        )}
      </div>
      <div className={film ? "films" : vocab ? "deck" : "catalog"}>
        {results.slice(index * size, index * size + size).map((l) =>
          vocab ? (
            <Word
              key={l.word + flash}
              l={l}
              flash={flash}
              s={s}
              update={update}
            />
          ) : "title" in l ? (
            <a key={l.id} href={link(l.id)}>
              <img src={"./" + (l.id - 365) + ".jpg"} alt="" />
              <div>
                <small>
                  {t(l.category)} · {l.level}
                </small>
                <h3>
                  {t(l.title)} {s.done.includes(l.id) && "✓"}
                </h3>
                {l.context}
              </div>
            </a>
          ) : (
            <LessonRow key={l.id} l={l} s={s} />
          ),
        )}
      </div>
      {!results.length ? (
        <article>{t("No matches. Try a different search or filter.")}</article>
      ) : (
        <div className="row my-6">
          <button
            className="soft"
            disabled={!index}
            onClick={() => go(index - 1)}
          >
            {t("Previous")}
          </button>
          {index + 1} / {Math.ceil(results.length / size)}
          <button
            className="soft"
            disabled={(index + 1) * size >= results.length}
            onClick={() => go(index + 1)}
          >
            {t("Next")}
          </button>
        </div>
      )}
    </>
  );
}
function Word({
  l,
  s,
  update,
  flash = false,
}: Props & { l: (typeof words)[number]; flash?: boolean }) {
  const { t } = useLanguage();
  const [show, reveal] = useState(!flash);
  return (
    <article>
      <div className="row">
        <h3>{l.word}</h3>
        <Player line={l.word} small />
      </div>
      {show ? (
        <>
          <p>{l.meaning}</p>
          <div className="my-3">{l.example}</div>
        </>
      ) : (
        <button className="soft my-4" onClick={() => reveal(true)}>
          {t("Reveal meaning")}
        </button>
      )}
      <div className="flex flex-wrap gap-2">
        {(["saved", "learned", "hard"] as const).map((k, i) => {
          const active = s[k].includes(l.word),
            Icon = [Bookmark, Check, Star][i];
          return (
            <button
              key={k}
              aria-pressed={active}
              className={active ? "primary" : "soft"}
              onClick={() => update({ [k]: toggle(s[k], l.word) })}
            >
              <Icon />
              {t([active ? "Saved" : "Save", "Learned", "Difficult"][i])}
            </button>
          );
        })}
      </div>
    </article>
  );
}
function Study({ id, s, update }: Props & { id: number }) {
  const { t } = useLanguage();
  const scene = scenes[id - 365],
    l = scene || lessons[id],
    names = scene ? filmSteps : steps,
    step = s.steps[id] || 0;
  const [visible, toggleText] = useState(false),
    [answer, choose] = useState(""),
    [guess, write] = useState(""),
    [score, mark] = useState<number | null>(null);
  const dialogue = l.line + " " + l.reply,
    full = !!scene || [4, 5].includes(step);
  const prompt = scene
    ? [scene.q, scene.right, scene.wrong]
    : ["ประโยคหลักหมายถึงอะไร", l.thai, lessons[(id + 1) % 365].thai];
  const items = [
    prompt,
    [
      l.word + " หมายถึงอะไร",
      l.meaning,
      words.find((w) => w.word !== l.word)?.meaning || "",
    ],
  ];
  function move(next: number) {
    const patch: Partial<State> = { steps: { ...s.steps, [id]: next } };
    if (next > step && step === 0 && !s.listened.includes(id))
      patch.listened = [...s.listened, id];
    if (next > step && step === 6 && !s.spoken.includes(id))
      patch.spoken = [...s.spoken, id];
    if (step === 7 && next === 0 && score !== null) {
      patch.done = Array.from(new Set([...s.done, id]));
      patch.scores = { ...s.scores, [id]: score };
    }
    update(patch, next > step || (step === 7 && next === 0));
    toggleText(false);
    choose("");
    if (next !== 3) write("");
    window.scrollTo(0, 0);
  }
  if (score !== null && s.done.includes(id) && !step)
    return (
      <article>
        <h1>
          {t("Practice complete")} · {score}%
        </h1>
        <a className="primary mt-5" href={scene ? "#scenes" : "#home"}>
          {t("Continue")} <ArrowRight />
        </a>
      </article>
    );
  return (
    <div className="study">
      <a href={scene ? "#scenes" : "#lessons"}>
        ← {scene ? t("Cinematic Visual Listening") : t("Lesson Library")}
      </a>
      <div className="row mt-6">
        <strong>
          {scene ? t(scene.title) : formatDay(t, id) + " · " + t(l.category)}
        </strong>
        <small>{step + 1} / 8</small>
      </div>
      <progress value={step + 1} max="8" />
      <section key={step}>
        <h1>{t(names[step])}</h1>
        {scene && (
          <>
            <div className="screen">
              <img src={"./" + (id - 365) + ".jpg"} alt={scene.context} />
              <strong>{scene.context}</strong>
            </div>
          </>
        )}
        {step !== 7 && <Player line={full ? dialogue : l.line} />}
        {scene && step < 7 && (
          <button className="soft" onClick={() => toggleText(!visible)}>
            {t(visible ? "Hide transcript" : "Show transcript")}
          </button>
        )}
        {scene && step === 1 && (
          <>
            <p>ได้ยินคำไหนในบทสนทนา</p>
            {(id % 2
              ? [scene.word.split(" ")[0], "wander"]
              : ["settle", scene.word.split(" ")[0]]
            ).map((w) => (
              <button key={w} className="soft mr-2" onClick={() => choose(w)}>
                {w}
              </button>
            ))}
            {answer &&
              (answer === scene.word.split(" ")[0]
                ? " ✓ ถูกต้อง"
                : " ลองฟังอีกครั้ง")}
          </>
        )}
        {scene && step === 2 && (
          <>
            <p>ลองเดาความหมายแล้วตรวจในขั้นต่อไป</p>
            <input
              placeholder="เขียนคำตอบ…"
              value={guess}
              onChange={(e) => write(e.target.value)}
            />
          </>
        )}
        {scene
          ? visible && step < 7 && <Transcript l={scene} />
          : step > 0 && step < 7 && <h2>{l.line}</h2>}
        {step === 0 && <p>ฟังโดยไม่อ่านคำบรรยาย ลองจับอารมณ์และคำสำคัญ</p>}
        {!scene && step === 1 && (
          <>
            <h3>{lessons[id].sound}</h3>
            <p>{lessons[id].join}</p>
          </>
        )}
        {!scene && step === 2 && (
          <>
            <h3>{l.thai}</h3>
            <p>{lessons[id].note}</p>
            <p>อีกสำนวนที่ใช้ได้</p>
            <strong>{lessons[id].alt}</strong>{" "}
            <Player small line={lessons[id].alt} />
          </>
        )}
        {!scene && step === 4 && <Transcript l={l} />}
        {scene && step === 4 && (
          <>
            <h2>{scene.link}</h2>
            <p>เชื่อมเสียงท้ายคำแรกเข้ากับสระคำถัดไปโดยไม่หยุดตรงเครื่องหมาย ‿</p>
            <Player line={scene.link.replace("‿", " ")} small />
          </>
        )}
        {scene && step === 3 && guess && <p>คำตอบของคุณ · {guess}</p>}
        {step === 3 && <Word l={l} s={s} update={update} />}
        {step >= 5 && step <= 6 && (
          <>
            <p>
              {scene
                ? step === 5
                  ? "ฝึกออกเสียงทีละประโยค แล้วฟังเสียงของตัวเอง"
                  : "พูดตามหลังผู้พูดครึ่งจังหวะ เลียนแบบน้ำเสียงทั้งสองบทบาท"
                : step === 5
                  ? "พูดตามทันที พยายามรักษาจังหวะและการเน้นเสียง"
                  : "ลองตอบคู่สนทนาด้วยคำของตัวเอง แล้วอัดเสียงฟังทบทวน"}
            </p>
            {!scene && step === 6 ? (
              <h3>{l.reply}</h3>
            ) : !scene ? (
              <Transcript l={l} />
            ) : null}
            <Recorder />
          </>
        )}
        {step === 7 && <Quiz items={items} id={id} finish={mark} />}
        <div className="row mt-7">
          <button
            className="soft"
            disabled={!step}
            onClick={() => {
              mark(null);
              move(step - 1);
            }}
          >
            {t("Back")}
          </button>
          <button
            className="primary"
            disabled={step === 7 && score === null}
            onClick={() => {
              move((step + 1) % 8);
              if (scene && [2, 4, 5].includes(step)) toggleText(true);
            }}
          >
            {step === 7 ? t("Mark complete") : t("Next")}
            <ArrowRight />
          </button>
        </div>
      </section>
    </div>
  );
}
function Transcript({ l }: { l: (typeof words)[number] }) {
  return (
    <div>
      {[l.line, l.reply].map((a, i) => (
        <div className="my-5" key={a}>
          <h3>
            {a} <Player line={a} small />
          </h3>
          <p>{i ? ("translation" in l ? l.translation : "") : l.thai}</p>
        </div>
      ))}
    </div>
  );
}
function Quiz({
  items,
  id,
  finish,
}: {
  items: string[][];
  id: number;
  finish: (n: number) => void;
}) {
  const { t } = useLanguage();
  const [answers, set] = useState<string[]>([]);
  return (
    <>
      {items.map(([q, a, b], i) => (
        <div key={q} className="my-5">
          <h3>{q}</h3>
          {((id + i) % 2 ? [a, b] : [b, a]).map((v) => (
            <button
              className={"mt-2 mr-2 " + (answers[i] === v ? "primary" : "soft")}
              disabled={!!answers[i]}
              key={v}
              onClick={() => {
                const next = [...answers];
                next[i] = v;
                set(next);
                if (items.every((_, j) => next[j]))
                  finish(items.filter((x, j) => next[j] === x[1]).length * 50);
              }}
            >
              {v}
            </button>
          ))}
          {answers[i] && (
            <p>{answers[i] === a ? "✓ ถูกต้อง" : "คำตอบที่ถูกคือ " + a}</p>
          )}
        </div>
      ))}
      {answers.filter(Boolean).length === 2 && (
        <h3>
          {t("Score")} · {items.filter((x, j) => answers[j] === x[1]).length} /
          2
        </h3>
      )}
    </>
  );
}
