import fs from "fs";
import { start, base, out } from "./helpers.mjs";
const t = await start();
const { page: p, ok } = t;
const tab = t.tab, b = t.browser, proj = ".";
try {
await t.login();
const id = await t.newInvitation();
let step = "";
const box = (sel) => p.locator(sel).first().boundingBox();


// 1. drag the first name
step = 'drag name';
const nameA = await box('.phone-scroll [data-mv="hero.nameA"]');
await p.mouse.move(nameA.x + nameA.width / 2, nameA.y + nameA.height / 2);
await p.mouse.down(); await p.mouse.move(nameA.x + nameA.width / 2 + 40, nameA.y + nameA.height / 2 + 60, { steps: 8 }); await p.mouse.up();
await p.waitForTimeout(400);
const after = await box('.phone-scroll [data-mv="hero.nameA"]');
ok('name moved by dragging', Math.abs(after.y - nameA.y - 60) < 12 && Math.abs(after.x - nameA.x - 40) < 12, JSON.stringify([nameA, after]));
ok('arrange panel opened', await p.locator('.sel-name').count() === 1);
ok('selection box shows', await p.locator('.sel-box').evaluate((e) => getComputedStyle(e).display) === 'block');
await p.screenshot({ path: `${out}/editor-01-drag.png` });

// 2. resize with the corner handle
step = 'resize';
const h = await box('.sel-size');
await p.mouse.move(h.x + 6, h.y + 6); await p.mouse.down(); await p.mouse.move(h.x + 60, h.y + 40, { steps: 8 }); await p.mouse.up();
await p.waitForTimeout(300);
const big = await box('.phone-scroll [data-mv="hero.nameA"]');
ok('name grew', big.width > after.width * 1.15, `${after.width} -> ${big.width}`);
// 3. turn
step = 'turn';
const tb = await box('.sel-turn');
await p.mouse.move(tb.x + 6, tb.y + 6); await p.mouse.down(); await p.mouse.move(tb.x + 120, tb.y + 40, { steps: 8 }); await p.mouse.up();
await p.waitForTimeout(300);
const rot = await p.locator('.phone-scroll [data-mv="hero.nameA"]').evaluate((e) => getComputedStyle(e).rotate);
ok('name turned', rot !== 'none' && rot !== '0deg', rot);
// 4. keys
step = 'keys';
const k0 = await box('.phone-scroll [data-mv="hero.nameA"]');
await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(200);
const k1 = await box('.phone-scroll [data-mv="hero.nameA"]');
ok('arrow keys move', k1.x > k0.x + 2, `${k0.x} -> ${k1.x}`);
await p.screenshot({ path: `${out}/editor-02-turn.png` });
// slider in panel
await p.locator('.stack .field:has-text("Opacity") input[type=range]').first().fill('50').catch(() => {});
await t.saved();
let d = t.read(id);
ok('move saved', d.design.moves?.['hero.nameA']?.x > 0 && d.design.moves['hero.nameA'].s > 1, JSON.stringify(d.design.moves));
// reset
await p.click('button:has-text("Back to its place")');
await p.waitForTimeout(300);
const back = await box('.phone-scroll [data-mv="hero.nameA"]');
ok('reset puts it back', Math.abs(back.y - nameA.y) < 4, JSON.stringify([nameA, back]));
await p.keyboard.press('Escape');

// 5. add elements
step = 'elements';
await tab('Elements');
await p.screenshot({ path: `${out}/editor-03-elements.png` });
const textBtns = await p.locator('.el-text button').count();
ok('text styles listed', textBtns >= 6, textBtns);
await p.locator('.el-text button').first().click(); await p.waitForTimeout(500);
ok('text layer on page', await p.locator('.phone-scroll .ly-text').count() === 1);
await p.locator('.stack textarea, .stack input[aria-label^="Text"]').first().fill('With love').catch(() => {});
// paint: any color
await p.click('.paint .chips button:has-text("Color")').catch(async () => { await p.locator('.paint .chips button').nth(1).click(); });
await p.waitForTimeout(200);
await p.locator('.paint .hex').fill('#7a3fa0').catch(() => {});
await p.waitForTimeout(300);
const col = await p.locator('.phone-scroll .ly-words').evaluate((e) => getComputedStyle(e).color + ' ' + getComputedStyle(e).backgroundImage.slice(0, 40));
console.log('text color', col);
// gradient
await p.locator('.paint .chips button', { hasText: /Gradient/ }).click().catch(() => {});
await p.waitForTimeout(300);
await p.screenshot({ path: `${out}/editor-04-text.png` });
await p.keyboard.press('Escape');
// ornaments
await tab('Elements'); await p.click('.st-pills button:has-text("Ornaments")');
const orns = await p.locator('.el-grid button').count();
ok('ornaments listed', orns >= 20, orns);
await p.locator('.el-grid button').nth(2).click(); await p.waitForTimeout(400);
ok('ornament on page', await p.locator('.phone-scroll .ly-ornament').count() === 1);
await p.locator('.foil-grid button').nth(3).click();
await p.keyboard.press('Escape');
await tab('Elements'); await p.click('.st-pills button:has-text("Ornaments")');
await p.screenshot({ path: `${out}/editor-03b-ornaments.png` });
await tab('Arrange');
// shapes
await tab('Elements');
await p.click('.st-pills button:has-text("Shapes")');
const shapes = await p.locator('.el-grid button').count();
ok('shapes listed', shapes >= 15, shapes);
for (let i = 0; i < 3; i++) { if (i) await tab('Elements'); await p.click('.st-pills button:has-text("Shapes")'); await p.locator('.el-grid button').nth(i * 5).click(); await p.waitForTimeout(300); }
ok('shapes on page', await p.locator('.phone-scroll .ly-shape').count() === 3);
// foil change on a shape
await p.locator('.foil-grid button').nth(4).click().catch(() => {});
// flowers
await tab('Elements'); await p.click('.st-pills button:has-text("Flowers")');
const fl = await p.locator('.el-grid button').count();
ok('flowers listed', fl >= 40, fl);
await p.locator('.el-grid button').nth(3).click(); await p.waitForTimeout(400);
await tab('Elements'); await p.click('.st-pills button:has-text("Flowers")');
await p.locator('.el-grid button').nth(10).click(); await p.waitForTimeout(400);
ok('flowers on page', await p.locator('.phone-scroll .ly-art, .phone-scroll .ly-bloom').count() === 2);
// recolor the bloom with foil
await p.locator('.paint .chips button', { hasText: /Foil/ }).click().catch(() => {});
await p.waitForTimeout(300);
// duplicate with ctrl+d
await p.keyboard.press('Control+d'); await p.waitForTimeout(300);
ok('ctrl+d duplicates', await p.locator('.phone-scroll .ly-art, .phone-scroll .ly-bloom').count() === 3);
await p.keyboard.press('Delete'); await p.waitForTimeout(300);
ok('delete removes', await p.locator('.phone-scroll .ly-art, .phone-scroll .ly-bloom').count() === 2);
// photo
await tab('Elements'); await p.click('.st-pills button:has-text("Photo")');
await p.locator('.stack input[type=file]').first().setInputFiles(`${proj}/public/art/fa-anemone-mini.webp`).catch(async (e) => console.log('upload input', e.message.slice(0, 100)));
await p.waitForTimeout(2500);
ok('photo on page', await p.locator('.phone-scroll .ly-image').count() === 1);
// drag a layer
step = 'drag layer';
await p.keyboard.press('Escape');
const lyr = p.locator('.phone-scroll .ly-image').first();
const l0 = await lyr.boundingBox();
await p.mouse.move(l0.x + l0.width / 2, l0.y + l0.height / 2); await p.mouse.down(); await p.mouse.move(l0.x + l0.width / 2 - 50, l0.y + l0.height / 2 + 30, { steps: 6 }); await p.mouse.up();
await p.waitForTimeout(300);
const l1 = await lyr.boundingBox();
ok('layer dragged', Math.abs(l1.x - l0.x + 50) < 10 && Math.abs(l1.y - l0.y - 30) < 10, JSON.stringify([l0, l1]));
await p.screenshot({ path: `${out}/editor-05-layers.png` });
await p.keyboard.press('Escape');
// arrange list (the panel is already open on Arrange)
await p.waitForTimeout(500);
await p.screenshot({ path: `${out}/editor-06-arrange-list.png` });
ok('arrange list shows parts', await p.locator('.layer-list .layer-name').count() >= 8, await p.locator('.layer-list .layer-name').count());
// pick a decor corner from the list and move with slider
const art = p.locator('.part-list button', { hasText: 'Art' }).first();
if (await art.count()) { await art.click(); await p.locator('.field:has-text("Across") input[type=range]').first().fill('20'); await p.waitForTimeout(300); }
await t.saved();
d = t.read(id);
ok('layers saved', (d.design.layers ?? []).length === 8, (d.design.layers ?? []).map((l) => l.kind).join(','));
const txt = d.design.layers.find((l) => l.kind === 'text');
console.log('text layer', JSON.stringify(txt));

// photo export with layers
step = 'export';
await p.keyboard.press('Escape');
await tab('Share');
for (const [btn, name] of [['Save as photo', 'photo.png'], ['Card for printing', 'card.pdf']]) {
  const dl = p.waitForEvent('download', { timeout: 60000 });
  await p.click(`button:has-text("${btn}")`);
  const f = await dl; await f.saveAs(`${out}/editor-${name}`);
  ok('download ' + name, fs.statSync(`${out}/editor-${name}`).size > 20000, fs.statSync(`${out}/editor-${name}`).size);
  await p.waitForTimeout(800);
}
ok('editing mode back after export', await p.locator('.phone-scroll .inv.is-editing').count() === 1);

// guest view: publish-free preview link
step = 'guest';
const g = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
g.on('pageerror', (e) => t.errors.push('guest: ' + e.message));
await g.goto(`${base}/admin/${id}`); // not logged in, should redirect
const slug = d.slug;
// publish to test guest view
await p.evaluate(async ([id]) => {
  const r = await fetch(`/api/invitations/${id}`); return r.status;
}, [id]);
const body = { ...d, status: 'published' };
const put = await p.evaluate(async ([id, body]) => (await fetch(`/api/invitations/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json(), [id, body]);
ok('publish accepted', put.ok, JSON.stringify(put));
// bad layer rejected
const bad = await p.evaluate(async ([id, body]) => (await fetch(`/api/invitations/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json(), [id, { ...body, design: { ...body.design, layers: [{ ...body.design.layers[0], src: 'javascript:alert(1)' }] } }]);
ok('bad layer rejected', !!bad.error, JSON.stringify(bad));
const bad2 = await p.evaluate(async ([id, body]) => (await fetch(`/api/invitations/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json(), [id, { ...body, design: { ...body.design, layers: [{ ...body.design.layers[0], paint: { mode: 'solid', color: 'red;}' } }] } }]);
ok('bad color rejected', !!bad2.error, JSON.stringify(bad2));
await g.goto(`${base}/i/${slug}`, { waitUntil: 'domcontentloaded' }); await g.waitForTimeout(1500);
await g.mouse.click(195, 420); await g.waitForTimeout(2500);
ok('guest sees layers', await g.locator('.ly').count() === 8, await g.locator('.ly').count());
ok('guest not editing', await g.locator('.inv.is-editing').count() === 0);
ok('guest layers not clickable', await g.locator('.ly').first().evaluate((e) => getComputedStyle(e).pointerEvents) === 'none');
await g.screenshot({ path: `${out}/editor-07-guest.png` });
await g.locator('.lang-switch button:has-text("عربي")').click().catch(() => {}); await g.waitForTimeout(800);
await g.screenshot({ path: `${out}/editor-08-guest-ar.png` });

// Arabic in the editor
await p.click('.st-seg button:has-text("AR")').catch(() => {}); await p.waitForTimeout(800);
await p.evaluate(() => document.querySelectorAll('.phone-scroll .opening').forEach((o) => o.remove()));
await p.locator('.device').screenshot({ path: `${out}/editor-09-editor-ar.png` });

} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
