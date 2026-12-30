import { chromium } from "playwright";
import assert from "node:assert/strict";
import { base, enroll } from "./firebase-test.mjs";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(120000);
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url().split("?")[0]);
  });
  page.on("pageerror", (e) => console.log("Error", e.message.slice(0, 140)));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 170));
  });
  await page.addInitScript(() => {
    localStorage.setItem("unlocked-language", "en");
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext();
      const dest = ctx.createMediaStreamDestination();
      const src = ctx.createBufferSource();
      src.buffer = await ctx.decodeAudioData(
        await (await fetch("./lab/" + window.sample + ".wav")).arrayBuffer(),
      );
      src.connect(dest);
      src.start(ctx.currentTime + 0.1);
      src.onended = () => setTimeout(() => ctx.close(), 1200);
      return dest.stream;
    };
  });
  await enroll(page);
  await page.goto(base + "#lab");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Melody & Intonation");
  async function check(sample, ms) {
    await page.evaluate((s) => (window.sample = s), sample);
    await click("Record yourself");
    await page.waitForTimeout(ms);
    await click("Stop recording");
    const panel = page.locator(".study [role=status]");
    await panel.waitFor();
    await page.waitForFunction(() => {
      const p = document.querySelector(".study [role=status]");
      return p && !p.textContent.includes("Loading model");
    });
    const out = await panel.innerText();
    console.log(sample, out.slice(0, 260));
    assert(!out.includes("Could not check"));
    return out;
  }
  for (let i = 0; i < 3; i++) {
    const s = await check("3-" + i, 1850);
    assert(s.includes("Matches example"));
    await click("Next example");
  }
  await click("Word Stress");
  await check("1-0", 1850);
  await click("Sentence Stress");
  assert((await check("2-0", 2200)).includes("All words matched"));
  assert((await check("2-2", 2450)).includes("Review the highlighted"));
  await page.setViewportSize({ width: 320, height: 830 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    window.events = [];
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor(...args) {
        super(...args);
        for (const event of ["playing", "ended", "error"])
          this.addEventListener(event, () =>
            window.events.push([
              event,
              this.currentSrc,
              this.currentTime,
              this.duration,
              this.playbackRate,
            ]),
          );
      }
    };
  });
  async function listen(n) {
    await page.evaluate(() => (window.events = []));
    await page.locator(".player .icon").first().click();
    await page.waitForFunction(
      (n) => window.events.filter((e) => e[0] === "ended").length === n,
      n,
      { timeout: 30000 },
    );
    const rows = await page.evaluate(() => window.events);
    assert(rows.every((e) => e[0] !== "error"));
    assert(
      rows
        .filter((e) => e[0] === "ended")
        .every((e) => Math.abs(e[2] - e[3]) < 0.1),
    );
    console.log(
      "Played through",
      rows.filter((e) => e[0] === "ended").map((e) => e[1]),
    );
  }
  await click("Word Stress");
  await listen(1);
  await page.locator(".player select").selectOption("0.75");
  await page.evaluate(() => (window.events = []));
  await click("Replay");
  await page.waitForFunction(() => window.events.some((e) => e[0] === "ended"));
  assert.equal(await page.evaluate(() => window.events.at(-1)[4]), 0.75);
  await page.goto(base + "#lessons/0");
  await listen(1);
  await page.goto(base + "#scenes/365");
  await listen(2);

  console.log("Audio checks passed");
} finally {
  await b.close();
}
