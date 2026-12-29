import { base, enroll } from "./firebase-test.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.addInitScript(() =>
    localStorage.setItem("unlocked-language", "en"),
  );
  page.setDefaultTimeout(40000);
  page.on("pageerror", (e) => console.log(e));
  const visit = async (hash) => {
    await page.goto(base.slice(0, -1) + "/#" + hash);
    await page.waitForTimeout(450);
  };
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await enroll(page);
  for (const width of [1400, 390, 320, 820]) {
    await page.setViewportSize({ width, height: 920 });
    await visit("home");
    await page.waitForSelector(".hero");
    await page.screenshot({ path: "/tmp/" + width + ".png" });
    for (const path of [
      "home",
      "lessons",
      "scenes",
      "vocabulary",
      "progress",
      "lab",
      "settings",
      "lessons/0",
      "scenes/365",
    ]) {
      await visit(path);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " " + path,
      );
    }
  }
  for (const id of ["lessons/0", "scenes/365"]) {
    await visit(id);
    for (let i = 0; i < 7; i++) {
      if (i === 3) await click("Save");
      await click("Next");
    }
    for (const b of await page
      .locator("section div.my-5 button:nth-of-type(1)")
      .all())
      await b.click();
    await click("Mark complete");
    await page.waitForSelector("text=Practice complete");
  }
  await page.reload();
  await page.waitForSelector("aside");
  await visit("progress");
  await page.getByText("1 / 365 lessons", { exact: true }).waitFor();
  await visit("vocabulary");
  await click("Flashcards");
  await click("Reveal meaning");
  await visit("lab");
  for (const tab of [
    "Sound Joining",
    "Word Stress",
    "Sentence Stress",
    "Melody & Intonation",
  ]) {
    await click(tab);
    await click("Next example");
  }
  console.log("passed");
} finally {
  await browser.close();
}
