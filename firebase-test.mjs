import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
export const base =
  (process.env.BASE_URL || "http://127.0.0.1:4123/english-unlocked-365") + "/";
assert.equal(new URL(base).hostname, "127.0.0.1");
const host = "http://127.0.0.1:9099";
export async function verify(email, newPassword) {
  const { oobCodes } = await (
    await fetch(host + "/emulator/v1/projects/demo-english365/oobCodes")
  ).json();
  const { oobCode } = oobCodes.filter((x) => x.email === email).at(-1);
  const res = await fetch(
    host +
      "/identitytoolkit.googleapis.com/v1/accounts:" +
      (newPassword ? "resetPassword" : "update") +
      "?key=demo-only",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ oobCode, newPassword }),
    },
  );
  assert(res.ok, await res.text());
}
export async function enroll(
  page,
  email = randomUUID() + "@example.com",
  password = randomUUID(),
) {
  await page.goto(base + "#lessons/364");
  await page.waitForSelector(".firebase-emulator-warning", {
    state: "attached",
  });
  await page.waitForSelector("[name=email]");
  assert.equal(await page.locator(".study").count(), 0);
  await page.goto(base + "#register");
  await page.fill("[name=email]", email);
  await page.fill("[name=password]", password);
  await page.locator("form button").click();
  await page.getByRole("button", { name: "Continue", exact: true }).waitFor();
  await page.waitForSelector("article .primary:enabled");
  await verify(email);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Display name").fill("Tester");
  await page.getByRole("button", { name: "Start learning" }).click();
  await page.waitForSelector(".stats");
  await page.locator("[role=status]").waitFor({ state: "hidden" });
}
