import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = (process.env.BASE_URL || "http://localhost:3000") + "/";
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const change = async (code) => {
    await page.getByRole("button", { name: code, exact: true }).click();
    await page.waitForSelector("html[lang=" + code.toLowerCase() + "]");
  };
  await page.goto(url);
  await page.getByText("ลองเรียนโดยไม่สมัคร", { exact: true }).waitFor();
  for (const width of [320, 390, 820, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "home",
      "lessons",
      "lessons/0",
      "vocabulary",
      "progress",
      "scenes",
      "scenes/365",
      "lab",
      "settings",
    ]) {
      await page.goto(url + "#" + route);
      await page.waitForSelector("main");
      for (const code of ["EN", "TH"]) {
        await change(code);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          width + " " + route + " " + code,
        );
      }
      if (route === "home")
        await page.screenshot({ path: "/tmp/th-" + width + ".png" });
    }
  }
  await page.goto(url + "#lessons/0");
  await page.getByText("ถัดไป", { exact: true }).click();
  await change("EN");
  await page.reload();
  await page.getByText("See the Sounds").waitFor();
  await change("TH");
  await page.getByText("สังเกตเสียง").waitFor();
  await page.goto(url + "#scenes");
  await page.getByLabel("หมวดหมู่").selectOption({ label: "ภาษาอังกฤษธุรกิจ" });
  await page.getByText("ก่อนนำเสนองาน").waitFor();
  await change("EN");
  await page.getByText("Before the pitch").waitFor();
  assert.equal(await page.locator(".films a").count(), 1);
  assert.deepEqual(errors, []);
  console.log("TH/EN checks passed");
} finally {
  await browser.close();
}
