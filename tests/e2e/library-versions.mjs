// New elements (seals, crests, ribbons, lace), ready-made sets, "My elements", and named versions.
import { start, base, out } from "./helpers.mjs";
const t = await start();
const { page: p, ok } = t;
p.on("dialog", (d) => d.accept());
const layers = (id) => t.read(id).design.layers ?? [];
// The save starts 0.6 s after a change, so wait for it to start before waiting for it to finish.
const settle = async () => { await p.waitForTimeout(900); await t.saved(); };
try {
  await t.login();
  const id = await t.newInvitation();

  // New shapes are in the Shapes list and take a colour.
  await t.tab("Elements"); await p.click('.st-pills button:has-text("Shapes")');
  for (const name of ["Wax seal", "Laurel wreath", "Ribbon bow", "Lace edge", "Lace doily", "Pearl frame", "Bracket corner"]) ok(`shape: ${name}`, await p.locator(`.el-grid button[title="${name}"]`).count() === 1);
  await p.click('.el-grid button[title="Wax seal"]'); await settle();
  const seal = layers(id).at(-1);
  ok("wax seal added in lilac", seal.ref === "seal-wax" && seal.paint?.mode === "solid" && seal.shadow === true, JSON.stringify(seal));
  await p.keyboard.press("Delete"); await p.waitForTimeout(200);

  // A set: seal and initials, grouped, with this couple's initials.
  await t.tab("Elements"); await p.click('.st-pills button:has-text("Sets")');
  await p.click('.el-sets button[title="Wax seal with initials"]'); await settle();
  let all = layers(id);
  const set = all.slice(-2);
  ok("set adds two grouped elements", set.length === 2 && set[0].group && set[0].group === set[1].group, JSON.stringify(set.map((l) => [l.kind, l.group])));
  ok("initials filled in", set[1].text?.en === "L & O", JSON.stringify(set[1].text));
  ok("both selected", (await p.locator(".sel-name").textContent()).startsWith("2 selected"));
  await p.locator('.phone-scroll [data-ly]').last().scrollIntoViewIfNeeded();
  await p.screenshot({ path: `${out}/library-set.png` });

  // Save the selection as my own element, then use it again.
  await p.click('.st-panel button:has-text("Save as my element")');
  await p.fill('.mine-form input[name="name"]', "Lilac seal");
  await p.click('.mine-form button[type="submit"]');
  await p.waitForSelector(".st-flash:has-text('Saved in Elements')", { timeout: 15000 });
  await t.tab("Elements"); await p.click('.st-pills button:has-text("Mine")');
  const tile = p.locator('.mine-tile button[title="Lilac seal"]');
  ok("shows under Mine", await tile.count() === 1);
  ok("with a small picture", (await tile.locator("img").getAttribute("src"))?.startsWith("data:image/png"));
  await tile.click(); await settle();
  all = layers(id);
  const again = all.slice(-2);
  ok("my element adds both parts", again.length === 2 && again[0].group === again[1].group && again[0].group !== set[0].group && again[0].ref === "seal-wax", JSON.stringify(again.map((l) => [l.ref, l.group])));
  ok("same spacing as saved", Math.abs((again[1].x - again[0].x) - (set[1].x - set[0].x)) < .01 && Math.abs((again[1].y - again[0].y) - (set[1].y - set[0].y)) < .01);
  const bad = await p.evaluate(async () => (await fetch("/api/library", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "x", parts: [{ kind: "script", dx: 0, dy: 0 }] }) })).status);
  ok("bad element refused", bad === 400, bad);
  await t.tab("Elements"); await p.click('.st-pills button:has-text("Mine")');
  await p.locator('.mine-tile:has(button[title="Lilac seal"]) .mine-x').click(); await p.waitForTimeout(500);
  ok("removed from Mine", await p.locator('.mine-tile button[title="Lilac seal"]').count() === 0);

  // Versions: save one, change the names and add an element, compare, go back, undo.
  await p.keyboard.press("Escape");
  await t.tab("Versions");
  await p.fill('.mine-form input[name="name"]', "First draft");
  await p.click('.mine-form button:has-text("Save version")');
  await p.waitForSelector('.ver-row:has-text("First draft")', { timeout: 20000 });
  ok("version saved with a picture", (await p.locator('.ver-row:has-text("First draft") img').getAttribute("src"))?.startsWith("data:image/jpeg"));
  await t.tab("Text");
  await p.locator('input[aria-label="First name (English)"]').fill("Laila");
  await t.tab("Elements"); await p.click('.st-pills button:has-text("Shapes")'); await p.click('.el-grid button[title="Ribbon bow"]');
  await settle();
  await t.tab("Versions");
  await p.click('.ver-row:has-text("First draft") button:has-text("Compare")');
  await p.waitForSelector(".vc-modal");
  const chips = await p.locator(".vc-diff li").allTextContents();
  ok("differences listed", chips.includes("Names") && chips.some((c) => /element.* added/.test(c)), chips.join(" | "));
  ok("both pages shown", (await p.locator(".vc-then .hero").textContent()).includes("Layla") && (await p.locator(".vc-now .hero").textContent()).includes("Laila"));
  await p.locator(".vc-then .vc-scroll").evaluate((n) => { n.scrollTop = 900; n.dispatchEvent(new Event("scroll")); }); await p.waitForTimeout(300);
  ok("pages scroll together", await p.locator(".vc-now .vc-scroll").evaluate((n) => n.scrollTop) > 300);
  await p.locator(".vc-now .vc-scroll").evaluate((n) => { n.scrollTop = 0; n.dispatchEvent(new Event("scroll")); }); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/versions-compare.png` });
  await p.click('.vc-head button:has-text("Go back to this version")');
  await p.waitForSelector(".vc-modal", { state: "detached", timeout: 20000 });
  await settle();
  let d = t.read(id);
  ok("went back", d.details.nameA.en === "Layla" && !d.design.layers.some((l) => l.ref === "ribbon-bow"), d.details.nameA.en);
  ok("newer one kept as a version", await p.locator('.ver-row:has-text("Before going back to First draft")').count() === 1);
  await p.keyboard.press("Control+z"); await settle();
  ok("undo brings it back", t.read(id).details.nameA.en === "Laila");
  await p.locator('.ver-row:has-text("First draft"):not(:has-text("Before")) button:has-text("Delete")').click(); await p.waitForTimeout(500);
  ok("version deleted", await p.locator('.ver-row:has-text("First draft"):not(:has-text("Before"))').count() === 0);
  ok("editor saved fine throughout", (await p.locator(".st-save").textContent()) === "Saved");
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
