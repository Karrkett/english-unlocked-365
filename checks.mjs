import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() =>
    localStorage.setItem("unlocked-language", "en"),
  );
  page.setDefaultTimeout(7000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto(
    (process.env.BASE_URL || "http://localhost:3000") + "/#settings",
  );
  page.on("dialog", (d) => d.accept());
  await click("Reset progress and start Day 01");
  await page.getByText("Day 01 / 365").waitFor();
  await click("Open navigation");
  await page.getByText("Lesson Library", { exact: true }).first().click();
  await page.getByRole("searchbox").fill("slipped");
  await page.getByText("It slipped my mind.").click();
  await click("Next");
  await page.reload();
  await page.getByText("See the Sounds").waitFor();
  await click("Open navigation");
  await page.getByText("Visual Listening", { exact: true }).first().click();
  await click("Next");
  await page.getByText("Dinner plans").waitFor();
  await page.getByLabel("Difficulty").selectOption("C1");
  await page.getByText("Beyond the pines").click();
  await page.getByLabel("Speed").selectOption("0.75");
  await click("Show transcript");
  await page.getByText("The footprints trail off here.").waitFor();
  await click("Hide transcript");
  await click("Open navigation");
  await page.getByText("Sound Lab", { exact: true }).first().click();
  await click("Record yourself");
  await page.getByText("Stop recording").waitFor();
  await page.waitForTimeout(600);
  await click("Stop recording");
  await page.locator("audio").waitFor();
  assert(
    await page.locator("audio").evaluate((a) => a.src.startsWith("blob:")),
  );
  console.log("passed");
} finally {
  await browser.close();
}
