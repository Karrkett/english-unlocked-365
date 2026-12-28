import { useLanguage } from "./i18n";
import { useState } from "react";
import { Player, Recorder } from "./audio";
const labs = [
  "Sound Joining",
  "Word Stress",
  "Sentence Stress",
  "Melody & Intonation",
];
const samples = [
  [
    ["Pick it up", "Pic|k‿i|t‿u|p", "เชื่อมเสียง k กับ i และ t กับ u"],
    ["Turn it off", "Tur|n‿i|t‿o|ff", "ส่งเสียง n เข้าหา i แล้วเชื่อม t กับ o"],
  ],
  [
    ["proposal", "pro|PO|sal", "เน้นพยางค์ที่สอง ลดเสียงพยางค์ที่เหลือ"],
    ["confident", "CON|fi|dent", "เน้นพยางค์แรก"],
    ["understand", "un|der|STAND", "เน้นพยางค์สุดท้าย"],
  ],
  [
    ["I ordered tea", "I| ordered tea", "เน้นว่าเป็นฉันที่สั่ง"],
    ["I ordered tea", "I ordered |tea", "เน้นว่าสั่งชา ไม่ใช่กาแฟ"],
    ["She called yesterday", "She called |yesterday", "เน้นว่าโทรเมื่อวาน ไม่ใช่วันนี้"],
  ],
  [
    ["Really?", "↗", "ขึ้นเสียงเพื่อแสดงความประหลาดใจ"],
    ["Really.", "↘", "ลงเสียงเพื่อยืนยันอย่างหนักแน่น"],
    ["You made it!", "↗↘", "ขึ้นแล้วลงเพื่อแสดงความดีใจ"],
  ],
];
export default function Lab() {
  const { t } = useLanguage();
  const [tab, set] = useState(0),
    [i, pick] = useState(0),
    [join, connect] = useState(true);
  const [line, parts, note] = samples[tab][i];
  return (
    <>
      <h1>{t("Sound Lab")}</h1>
      <div className="filters">
        {labs.map((x, j) => (
          <button
            className={j === tab ? "primary" : "soft"}
            key={x}
            onClick={() => {
              set(j);
              pick(0);
            }}
          >
            {t(x)}
          </button>
        ))}
      </div>
      <article className="study" key={tab + "-" + i}>
        <h3>{t(labs[tab])}</h3>
        {tab === 0 && (
          <button className="soft mt-4" onClick={() => connect(!join)}>
            {join ? t("Hear separate words") : t("Hear connected speech")}
          </button>
        )}
        {tab === 3 && (
          <>
            <svg viewBox="0 0 400 90" className="max-w-md">
              <path
                d={
                  [
                    "M10 74 Q270 90 390 10",
                    "M10 10 Q220 32 390 80",
                    "M10 74 Q240 -56 390 76",
                  ][i]
                }
                fill="none"
                stroke="#6754ff"
                strokeWidth="5"
              />
            </svg>
            <small>{t("Illustrative pitch contour")}</small>
          </>
        )}
        <h2>
          {tab === 3
            ? line + " " + parts
            : tab === 0 && !join
              ? line
              : parts.split("|").map((part, k) => (
                  <span
                    key={k}
                    className={
                      (
                        tab === 0
                          ? part.includes("‿")
                          : tab === 1
                            ? part === part.toUpperCase()
                            : k === (i ? 1 : 0)
                      )
                        ? "text-indigo-600"
                        : ""
                    }
                  >
                    {part}
                    {tab === 1 && k < 2 ? "·" : ""}
                  </span>
                ))}
        </h2>
        <p>{note}</p>
        <Player
          line={
            tab === 0 && !join
              ? line.split(" ").join(". ")
              : tab === 2
                ? parts.split("|").join(", ")
                : line
          }
          pitch={tab === 3 ? [1.35, 0.75, 1.2][i] : 1}
        />
        <Recorder />
        <div className="row">
          <small>
            {t("Example")} {i + 1} / {samples[tab].length}
          </small>
          <button
            className="primary"
            onClick={() => pick((i + 1) % samples[tab].length)}
          >
            {t("Next example")}
          </button>
        </div>
      </article>
    </>
  );
}
