import { chromium } from "playwright";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base = "http://127.0.0.1:3555/",
  inbox = "http://127.0.0.1:58025/api/v1/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const password = randomUUID();
async function verify(page, email) {
  for (let i = 0; i < 25; i++) {
    const list = await (await fetch(inbox + "messages")).json();
    const mail = list.messages.find((m) =>
      m.To.some((t) => t.Address === email),
    );
    if (mail) {
      const body = await (await fetch(inbox + "message/" + mail.ID)).json();
      const url = body.HTML.match(/href="([^"]+verify[^"]+)"/)?.[1].replaceAll(
        "&amp;",
        "&",
      );
      assert(url && new URL(url).hostname === "127.0.0.1");
      await page.goto(url);
      return;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw Error("Verification email missing");
}
async function account() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", (e) => console.log("page error", e.message));
  page.setDefaultTimeout(25000);
  await page.addInitScript(() =>
    localStorage.setItem("unlocked-language", "en"),
  );
  const email = "test" + randomUUID() + "@example.com";
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const text = (name) =>
    page.getByText(name, { exact: true }).first().waitFor();
  const login = async () => {
    await page.goto(base + "#login");
    await page.fill("[name=email]", email);
    await page.fill("[name=password]", password);
    await click("Sign in");
    await page.waitForSelector(".stats");
  };
  await page.goto(base + "#register");
  await page.fill("[name=email]", email);
  await page.fill("[name=password]", password);
  await click("Create account");
  await text("Check your email and verify in this browser.");
  await verify(page, email);
  await text("Build your study plan");
  await page.getByLabel("Display name").fill("Tester");
  await click("Start learning");
  await text("Day 01 / 365");
  await page.locator("[role=status]").waitFor({ state: "hidden" });
  await page.waitForSelector(".stats");
  assert.deepEqual(await page.locator(".stats strong").allTextContents(), [
    "0",
    "0%",
    "0",
  ]);
  assert.equal(await page.locator(".chart").count(), 0);
  console.log("Verified email, onboarding and zero state");
  return { page, click, text, login, email };
}
try {
  const { page, click, text, login, email } = await account();
  await page.goto(base + "#lessons/0");
  for (let i = 0; i < 7; i++) {
    if (i === 3) await click("Learned");
    await click("Next");
  }
  for (const b of await page
    .locator("section div.my-5 button:nth-of-type(1)")
    .all())
    await b.click();
  await click("Mark complete");
  await page.waitForSelector("text=Practice complete");
  await page.goto(base + "#settings");
  await click("Log out");
  await login();
  await text("Day 02 / 365");
  assert.deepEqual(await page.locator(".stats strong").allTextContents(), [
    "1",
    "0.3%",
    "1",
  ]);
  await page.reload();
  await text("Day 02 / 365");
  await text("1 / 365 lessons");
  console.log("Progress persisted after logout and reload");
  const phone = await browser.newPage();
  await phone.goto(base + "#lessons/364");
  await phone.locator(".study").waitFor();
  await phone.locator(".study .primary").last().click();
  await phone.goto(base + "#login");
  await phone.fill("[name=email]", email);
  await phone.fill("[name=password]", password);
  await phone.locator("form button").click();
  await phone.getByText("Day 02 / 365", { exact: true }).waitFor();
  await phone.getByRole("button", { name: "Import my practice" }).click();
  await phone.waitForSelector("[role=status]", { state: "hidden" });
  await phone.reload();
  await phone.getByText("Day 365 / 365", { exact: true }).waitFor();
  await phone.close();
  await page.reload();
  await text("Day 365 / 365");
  await page.locator(".cta").click();
  await text("See the Sounds");
  console.log("Cross-device and guest transfer passed");
  const second = await account();
  await second.page.goto(base + "#settings");
  second.page.on("dialog", (d) => d.accept());
  await second.click("Delete account");
  await second.click("Confirm permanent deletion");
  await second.page.waitForSelector("[name=email]");
  console.log("Independent account and deletion passed");
  await page.goto(base + "#settings");
  await click("Log out");
  await page.goto(base + "#forgot");
  await page.fill("[name=email]", email);
  await click("Reset password");
  await text("If registered, open your reset email in this browser.");
  await verify(page, email);
  await text("New password");
  await page.fill("[name=password]", randomUUID());
  await click("New password");
  await page.waitForSelector(".stats");
  console.log("Password recovery passed");
  await page.goto(base + "#settings");
  page.on("dialog", (d) => d.accept());
  await click("Reset progress");
  await text("Day 01 / 365");
  await page.goto(base + "#settings");
  await click("Delete account");
  await click("Confirm permanent deletion");
  await page.waitForSelector("[name=email]");
  console.log("Reset passed");
} finally {
  await browser.close();
}
