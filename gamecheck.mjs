import { chromium } from "playwright";
import { base, enroll } from "./firebase-test.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(50000);
  p.on("pageerror", (e) => console.log(e.message.slice(0, 180)));
  await p.addInitScript(() => localStorage.setItem("unlocked-language", "en"));
  await enroll(p);
  const start = async (mode) => {
    await p.goto(base + "#games/" + mode);
    await p.locator(".game-box").waitFor();
    for (const width of [320, 390, 1300]) {
      await p.setViewportSize({ width, height: 850 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        mode + " overflow at " + width,
      );
    }
    await p.setViewportSize({ width: 390, height: 844 });
  };
  const win = async (name) => {
    await p.locator(".victory").waitFor();
    await p.waitForSelector("main>small[role=status]", { state: "hidden" });
    console.log(name, "cleared");
  };
  const button = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await start("order");
  for (const w of ["What", "are", "you", "up", "to?"])
    await p
      .locator(".bank")
      .getByRole("button", { name: w, exact: true })
      .click();
  await win("order");
  await p.reload();
  await p.getByText("Round 2", { exact: true }).waitFor();
  await start("match");
  for (const [a, b] of [
    ["wrap up", "ปิดงานให้เสร็จ"],
    ["venue", "สถานที่จัดงาน"],
    ["extend", "ขยายเวลา"],
    ["itinerary", "กำหนดการเดินทาง"],
    ["revise", "แก้ไขปรับปรุง"],
  ]) {
    await button(a);
    await button(b);
  }
  await win("match");
  await start("cross");
  for (let i = 0; i < 40 && !(await p.locator(".victory").count()); i++)
    await button("Reveal a letter");
  await win("cross");
  await start("listen");
  await p.locator(".player .icon").click();
  await button("hear");
  await win("listen");
  await start("video");
  await p.locator("video").evaluate((v) => v.play());
  await button("Only if we get it to go.");
  await win("video");
  await p.goto(base + "#games");
  await p.reload();
  await p.locator(".game-menu").waitFor();
  assert.equal(
    await p.getByText("Rounds cleared · 1", { exact: true }).count(),
    5,
  );
  console.log("All 5 games retained progress");
} finally {
  await browser.close();
}
