// Multi-select, align, spread, group, smart guides, Alt+click, layers list, copy and paste,
// shortcuts, separate Arabic positions and typing in section text.
import { start, base, out } from "./helpers.mjs";
const t = await start();
const { page: p, ok } = t;
const rect = (sel) => p.locator(sel).first().boundingBox();
const sheetMid = async () => { const r = await rect(".phone-scroll .sheet"); return r.x + r.width / 2; };
try {
  await t.login();
  const id = await t.newInvitation();

  // Three small shapes, spread out with the keyboard.
  for (let i = 0; i < 3; i++) {
    await t.tab("Elements"); await p.click('.st-pills button:has-text("Shapes")');
    await p.locator('.el-grid button[title="Diamond"]').click(); await p.waitForTimeout(250);
    for (let k = 0; k < 4 * i; k++) await p.keyboard.press("Shift+ArrowRight");
    for (let k = 0; k < 3 * i; k++) await p.keyboard.press("Shift+ArrowDown");
  }
  await p.keyboard.press("Escape");
  const shapes = p.locator(".phone-scroll .ly-shape");
  ok("three shapes", (await shapes.count()) === 3);

  // Shift+click two, line up their tops.
  await shapes.nth(0).click({ force: true });
  await shapes.nth(1).click({ force: true, modifiers: ["Shift"] });
  ok("two selected", (await p.locator(".sel-name").textContent()).startsWith("2 selected"));
  await p.click('.sel-tools button[title="Line up top"]'); await p.waitForTimeout(300);
  const [a, b] = [await shapes.nth(0).boundingBox(), await shapes.nth(1).boundingBox()];
  ok("tops lined up", Math.abs(a.y - b.y) < 1, `${a.y} ${b.y}`);

  // Add the third, spread across evenly.
  await shapes.nth(2).click({ force: true, modifiers: ["Shift"] });
  await p.click('.sel-tools button[title="Equal space across"]'); await p.waitForTimeout(300);
  const xs = await Promise.all([0, 1, 2].map(async (i) => { const r = await shapes.nth(i).boundingBox(); return r.x + r.width / 2; }));
  xs.sort((m, n) => m - n);
  ok("even spacing", Math.abs((xs[1] - xs[0]) - (xs[2] - xs[1])) < 1, xs.join(","));

  // Group them; clicking one then selects all three, and dragging moves all.
  await p.keyboard.press("Control+g"); await p.waitForTimeout(300);
  await p.keyboard.press("Escape");
  await shapes.nth(1).click({ force: true }); await p.waitForTimeout(200);
  ok("group selects together", (await p.locator(".sel-name").textContent()).startsWith("3 selected"));
  const before = await Promise.all([0, 1, 2].map((i) => shapes.nth(i).boundingBox()));
  const s1 = before[1];
  await p.mouse.move(s1.x + s1.width / 2, s1.y + s1.height / 2); await p.mouse.down();
  await p.mouse.move(s1.x + s1.width / 2 + 37, s1.y + s1.height / 2 + 53, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  const after = await Promise.all([0, 1, 2].map((i) => shapes.nth(i).boundingBox()));
  const moved = after.map((r, i) => [Math.round(r.x - before[i].x), Math.round(r.y - before[i].y)]);
  ok("group moved as one", moved.every(([x, y]) => x === moved[0][0] && y === moved[0][1]) && moved[0][1] > 30, JSON.stringify(moved));
  await p.keyboard.press("Control+Shift+g"); await p.waitForTimeout(200);
  await p.keyboard.press("Escape");
  await shapes.nth(1).click({ force: true }); await p.waitForTimeout(200);
  ok("ungrouped", !(await p.locator(".sel-name").textContent()).includes("selected"));

  // Smart guide: drag a shape to just off the page middle, it snaps onto it.
  const one = await shapes.nth(1).boundingBox(), mid = await sheetMid();
  const dx = mid - (one.x + one.width / 2) + 3;
  await p.mouse.move(one.x + one.width / 2, one.y + one.height / 2); await p.mouse.down();
  await p.mouse.move(one.x + one.width / 2 + dx, one.y + one.height / 2 + 2, { steps: 10 });
  ok("guide line shows", await p.locator(".sel-guide-x").count() === 1);
  const gl = (await p.locator(".sel-guide-x").boundingBox()).x;
  await p.mouse.up(); await p.waitForTimeout(250);
  // It lands on the guide: the middle of the page, or the edge or middle of a shape nearby.
  const sn = await shapes.nth(1).boundingBox();
  const near = Math.min(...[sn.x, sn.x + sn.width / 2, sn.x + sn.width].map((v) => Math.abs(v - gl)));
  ok("snapped onto the guide", near < 1.5, `${near} (guide ${gl}, page middle ${mid})`);

  // Alt+click goes to what is underneath: put a shape over the first name, then Alt+click.
  await p.keyboard.press("Escape");
  const nm = await rect('.phone-scroll [data-mv="hero.nameA"]');
  const sh = await shapes.nth(0).boundingBox();
  await p.mouse.move(sh.x + sh.width / 2, sh.y + sh.height / 2); await p.mouse.down();
  await p.mouse.move(nm.x + nm.width / 2, nm.y + nm.height / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(250);
  const over = await shapes.nth(0).boundingBox();
  const shapeName = await p.locator(".sel-name").textContent();
  const seen = [];
  for (let k = 0; k < 5 && !seen.at(-1)?.includes("First name"); k++) {
    // mouse.click ignores modifiers, so Alt is held with the keyboard.
    await p.keyboard.down("Alt"); await p.mouse.click(over.x + over.width / 2, over.y + over.height / 2); await p.keyboard.up("Alt"); await p.waitForTimeout(250);
    seen.push(await p.locator(".sel-name").textContent());
  }
  ok("alt+click goes under the shape", !!seen[0] && seen[0] !== shapeName, seen.join(" / "));
  ok("alt+click reaches the name underneath", seen.at(-1).includes("First name"), seen.join(" / "));

  // Copy and paste, copy style.
  await shapes.nth(2).click({ force: true });
  await p.keyboard.press("Control+c"); await p.keyboard.press("Control+v"); await p.waitForTimeout(300);
  ok("paste adds a copy", (await shapes.count()) === 4);
  await p.locator('.paint .chips button', { hasText: "Any color" }).click();
  await p.locator(".paint .hex").fill("#3a7a5c"); await p.locator(".paint .hex").blur(); await p.waitForTimeout(200);
  await p.keyboard.press("Control+Alt+c");
  await t.saved();
  const cid = t.read(id).design.layers.at(-1).id;
  await p.locator(`.phone-scroll .ly-shape:not([data-ly="${cid}"])`).first().click({ force: true });
  await p.keyboard.press("Control+Alt+v"); await p.waitForTimeout(400);
  await t.saved();
  let d = t.read(id);
  const painted = d.design.layers.filter((l) => l.paint?.color === "#3a7a5c").length;
  ok("style pasted", painted >= 2, painted);

  // Layers list: rename, hide, reorder.
  await p.keyboard.press("Escape"); await t.tab("Arrange");
  const rows = p.locator(".layer-row:has(.grip:not(:empty))");
  ok("layers listed", (await rows.count()) === 4, await rows.count());
  await rows.nth(0).locator('.icon[title="Rename"]').click();
  await rows.nth(0).locator("input").fill("Top ornament"); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
  ok("renamed", (await rows.nth(0).textContent()).includes("Top ornament"));
  await rows.nth(1).locator('.icon[title="Hide"]').click(); await p.waitForTimeout(200);
  const lastId = (d = t.read(id), d.design.layers.at(-1).id);
  await rows.nth(0).dragTo(rows.nth(3)); await p.waitForTimeout(400);
  await t.saved();
  d = t.read(id);
  ok("reordered by dragging", d.design.layers.at(-1).id !== lastId, d.design.layers.map((l) => l.name || l.id).join(","));
  ok("hidden from the list", d.design.layers.some((l) => l.hide));

  // Shortcuts sheet.
  await p.keyboard.press("?"); await p.waitForTimeout(200);
  ok("shortcuts open", await p.locator(".sc-modal").count() === 1);
  await p.click('.sc-head button'); await p.waitForTimeout(200);

  // Arabic page arranged on its own.
  await p.locator("label.check:has-text('Arrange the Arabic page separately') input").check(); await p.waitForTimeout(200);
  await p.click('.st-seg button:has-text("عربي")'); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelectorAll(".phone-scroll .opening").forEach((o) => o.remove()));
  await p.locator('.phone-scroll [data-mv="hero.headline"]').click({ force: true });
  for (let k = 0; k < 6; k++) await p.keyboard.press("Shift+ArrowDown");
  await t.saved();
  d = t.read(id);
  ok("Arabic move kept apart", (d.design.movesAr?.["hero.headline"]?.y ?? 0) >= 18 && !(d.design.moves?.["hero.headline"]?.y), JSON.stringify([d.design.moves?.["hero.headline"], d.design.movesAr?.["hero.headline"]]));
  await p.keyboard.press("Escape");
  await p.click('.st-seg button:has-text("EN")'); await p.waitForTimeout(600);

  // Typing straight into section text: give the schedule a row first.
  await t.saved();
  d = t.read(id);
  d.blocks.find((b) => b.type === "schedule").data.rows = [{ time: "18:00", title: { en: "Welcome drinks", ar: "استقبال" }, desc: { en: "", ar: "" } }];
  await t.put(id, d);
  await p.reload(); await p.waitForSelector(".studio"); await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelectorAll(".phone-scroll .opening").forEach((o) => o.remove()));
  await p.click('.st-seg button:has-text("EN")'); await p.waitForTimeout(400);
  const ed = p.locator(".phone-scroll [data-edit]").first();
  await ed.scrollIntoViewIfNeeded();
  const key = await ed.getAttribute("data-edit");
  await ed.dblclick(); await p.waitForTimeout(300);
  ok("typing box on section text", await p.locator(".inline-edit").count() === 1);
  await p.keyboard.press("Control+a"); await p.keyboard.type("Typed on the page"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  ok("section text changed", (await p.locator(`.phone-scroll [data-edit="${key}"]`).textContent()) === "Typed on the page", key);
  ok("section settings opened", (await p.locator(".st-panel h1").textContent()).includes("Sections"));
  await p.screenshot({ path: `${out}/arrange-pro.png` });

  // The Arabic and English guest pages differ only where moved.
  await t.saved();
  d = t.read(id);
  const put = await t.put(id, { ...d, status: "published" });
  ok("saved with all of it", put.ok, JSON.stringify(put));
  const pos = async (lang) => {
    const g = await (await t.browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await g.goto(`${base}/i/${d.slug}`); await g.waitForTimeout(900);
    await g.evaluate(() => document.querySelectorAll(".opening").forEach((o) => o.remove()));
    await g.locator(`.lang-switch button:has-text("${lang === "ar" ? "عربي" : "EN"}")`).click(); await g.waitForTimeout(500);
    const r = await g.evaluate(() => { const h = document.querySelector(".hero").getBoundingClientRect(), x = document.querySelector('[data-mv="hero.headline"]').getBoundingClientRect(); return x.top - h.top; });
    await g.close(); return r;
  };
  const en = await pos("en"), ar = await pos("ar");
  ok("guest Arabic headline lower than English", ar - en > 40, `${en} ${ar}`);
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
