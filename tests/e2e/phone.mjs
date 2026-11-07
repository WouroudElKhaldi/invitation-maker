// Editing on a phone: preview stays visible, panels are a bottom sheet, no sideways scroll,
// a swipe scrolls the page, a tap selects, and dragging a selected element moves it.
import { start, out } from "./helpers.mjs";
const t = await start({ phone: true });
const { page: p, ok, ctx } = t;
const cdp = await ctx.newCDPSession(p);
const touch = async (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
const swipe = async (x, y, dx, dy) => {
  await touch("touchStart", x, y);
  for (let i = 1; i <= 10; i++) { await touch("touchMove", x + (dx * i) / 10, y + (dy * i) / 10); await p.waitForTimeout(16); }
  await touch("touchEnd"); await p.waitForTimeout(400);
};
try {
  await t.login();
  const id = await t.newInvitation();
  await p.waitForTimeout(300);

  const wide = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok("no sideways scroll", wide[0] <= wide[1], wide.join(" > "));
  const rail = await p.locator(".st-rail").boundingBox();
  ok("tools at the bottom", rail.y + rail.height >= 840 && rail.y > 760, JSON.stringify(rail));

  // The Text panel is open: a sheet, with the invitation still visible above it.
  const panel = await p.locator(".st-panel").boundingBox(), stage = await p.locator(".st-stage").boundingBox();
  ok("sheet is at most half the screen", panel.height <= 844 * .47, panel.height);
  ok("preview visible above the sheet", stage.height > 250 && stage.y + stage.height <= panel.y + 1, JSON.stringify([stage, panel.y]));
  await p.screenshot({ path: `${out}/phone-1-sheet.png` });
  await p.locator(".st-grab").tap(); await p.waitForTimeout(300);
  ok("sheet grows when its handle is tapped", (await p.locator(".st-panel").boundingBox()).height > panel.height + 100);
  await p.locator(".st-grab").tap(); await p.waitForTimeout(300);
  await p.locator(".st-panel-head button").tap(); await p.waitForTimeout(300);
  ok("closing the sheet gives the page the screen", (await p.locator(".st-stage").boundingBox()).height > 650);
  await p.evaluate(() => document.querySelectorAll(".phone-scroll .opening").forEach((o) => o.remove()));

  // A swipe over a name that is not selected scrolls the page and leaves the name alone.
  const nameSel = '.phone-scroll [data-mv="hero.nameA"]';
  let nm = await p.locator(nameSel).boundingBox();
  await swipe(nm.x + nm.width / 2, nm.y + nm.height / 2, 0, -220);
  const top = await p.locator(".phone-scroll").evaluate((n) => n.scrollTop);
  ok("swipe scrolls the page", top > 100, top);
  await t.saved().catch(() => {});
  ok("swipe did not move the name", !t.read(id).design.moves?.["hero.nameA"]);
  await p.locator(".phone-scroll").evaluate((n) => { n.scrollTop = 0; }); await p.waitForTimeout(300);

  // Tap selects; then dragging it moves it.
  nm = await p.locator(nameSel).boundingBox();
  await p.touchscreen.tap(nm.x + nm.width / 2, nm.y + nm.height / 2); await p.waitForTimeout(400);
  ok("tap selects", await p.locator(".sel-box").isVisible());
  const h = await p.locator(".sel-size").boundingBox();
  ok("handles are finger sized", h.width >= 24, h.width);
  await p.screenshot({ path: `${out}/phone-2-selected.png` });
  ok("tapping keeps the page in view (no sheet)", (await p.locator(".st-panel").count()) === 0);
  const bar = await p.locator(".sel-tools").boundingBox();
  ok("toolbar fits on the screen", bar.x >= 0 && bar.x + bar.width <= 390, JSON.stringify(bar));
  nm = await p.locator(nameSel).boundingBox();
  await swipe(nm.x + nm.width / 2, nm.y + nm.height / 2, 30, 90);
  await t.saved();
  const m = t.read(id).design.moves?.["hero.nameA"];
  ok("drag moves the selected name", m && m.y > 10 && m.x > 3, JSON.stringify(m));
  ok("page did not scroll while dragging", (await p.locator(".phone-scroll").evaluate((n) => n.scrollTop)) < 5);
  await p.screenshot({ path: `${out}/phone-3-moved.png` });

  // Handles work by touch: drag the round arrow to turn.
  const turn = await p.locator(".sel-turn").boundingBox(), box = await p.locator(".sel-box").boundingBox();
  await swipe(turn.x + turn.width / 2, turn.y + turn.height / 2, box.width / 2 + 40, 60);
  await t.saved();
  ok("turn handle works by touch", Math.abs(t.read(id).design.moves?.["hero.nameA"]?.r ?? 0) > 5, JSON.stringify(t.read(id).design.moves?.["hero.nameA"]));

  // Settings opens the sheet and keeps the name visible above it.
  await p.locator('.sel-tools button[title="Settings"]').tap(); await p.waitForTimeout(700);
  const sheetTop = (await p.locator(".st-panel").boundingBox()).y, nb = await p.locator(nameSel).boundingBox();
  ok("settings sheet opens on Arrange", (await p.locator(".st-panel h1").textContent()) === "Arrange");
  ok("name still visible above the sheet", nb.y + nb.height <= sheetTop && nb.y > 90, JSON.stringify([nb.y, nb.height, sheetTop]));
  await p.screenshot({ path: `${out}/phone-5-settings.png` });

  // Other panels as a sheet too.
  await t.tab("Elements");
  const el = await p.locator(".st-panel").boundingBox();
  ok("elements sheet leaves the page visible", el.y > 300, el.y);
  await p.screenshot({ path: `${out}/phone-4-elements.png` });
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
