// Shared steps for the browser tests. Run with: npm run test:e2e (the site must be running).
// Login comes from TEST_EMAIL and TEST_PASSWORD (or ADMIN_EMAIL / ADMIN_PASSWORD in .env.local).
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..", "..");
export const base = process.env.TEST_URL || "http://localhost:3000";
export const out = path.join(ROOT, "tests", "output");
fs.mkdirSync(out, { recursive: true });

function env() {
  const vars = {};
  try {
    for (const line of fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {}
  return vars;
}
const local = env();
export const login = { email: process.env.TEST_EMAIL || local.ADMIN_EMAIL, password: process.env.TEST_PASSWORD || local.ADMIN_PASSWORD };

// { phone: true } gives a touch phone the size of an iPhone 14.
export async function start({ phone = false, args = [] } = {}) {
  const browser = await chromium.launch({ channel: "chrome", args });
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, acceptDownloads: true }
    : { viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => t.errors.push(e.message));
  let fails = 0;
  const ok = (name, cond, extra = "") => { console.log(cond ? "  PASS" : "  FAIL", name, cond ? "" : extra); if (!cond) fails++; };
  const made = [];
  const t = {
    browser, ctx, page, errors, ok, made,
    get fails() { return fails; },
    async login() {
      if (!login.email || !login.password) throw new Error("Set TEST_EMAIL and TEST_PASSWORD for the admin account.");
      await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
      await page.fill("input[name=email]", login.email);
      await page.fill("input[name=password]", login.password);
      await page.click(".auth-submit");
      await page.waitForURL("**/admin", { timeout: 20000 });
    },
    // A fresh invitation with names and a date, opened in the editor.
    async newInvitation() {
      await page.goto(base + "/admin/new");
      await page.locator(".ev").first().click();
      await page.waitForURL(/\/admin\/[a-z0-9]{10,}/, { timeout: 20000 });
      const id = page.url().split("/").pop();
      made.push(id);
      await page.waitForSelector(".studio"); await page.waitForTimeout(1000);
      await page.click('.st-seg button:has-text("EN")');
      await t.tab("Text");
      await page.locator('input[aria-label="First name (English)"]').fill("Layla");
      await page.locator('input[aria-label="Second name (English)"]').fill("Omar");
      await page.locator('input[aria-label="First name (Arabic)"]').fill("ليلى");
      await page.locator('input[aria-label="Second name (Arabic)"]').fill("عمر");
      await page.locator("input[type=date]").first().fill("2027-06-12");
      await page.waitForTimeout(500);
      await page.evaluate(() => document.querySelectorAll(".phone-scroll .opening").forEach((o) => o.remove()));
      return id;
    },
    async tab(name) {
      // Opens a panel; clicking an open one would close it, so that is skipped.
      const btn = page.locator(`.st-rail button:has-text("${name}")`);
      if ((await btn.getAttribute("aria-current")) === "page") return;
      await btn.click(); await page.waitForTimeout(350);
    },
    async saved() { await page.waitForFunction(() => document.querySelector(".st-save")?.textContent === "Saved", null, { timeout: 10000 }); },
    read(id) { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "invitations", `${id}.json`), "utf8")); },
    async put(id, body) {
      return page.evaluate(async ([id, body]) => (await fetch(`/api/invitations/${id}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json(), [id, body]);
    },
    // Test invitations are always removed, even when a step fails.
    async end() {
      for (const id of made) {
        fs.rmSync(path.join(ROOT, "data", "invitations", `${id}.json`), { force: true });
        fs.rmSync(path.join(ROOT, "data", "guests", `${id}.json`), { force: true });
        fs.rmSync(path.join(ROOT, "data", "versions", `${id}.json`), { force: true });
        for (const x of ["jpg", "json"]) fs.rmSync(path.join(ROOT, "data", "previews", `${id}.${x}`), { force: true });
      }
      if (errors.length) { console.log("  page errors:", [...new Set(errors)].slice(0, 5)); fails++; }
      await browser.close();
      return fails;
    },
  };
  return t;
}
