import fs from "fs";
import { start, base, out } from "./helpers.mjs";
const t = await start();
const { page: p, ok } = t;
const tab = t.tab, b = t.browser, proj = ".";
try {
await t.login();
const id = await t.newInvitation();

// a divider right under the names
await p.click('.st-rail button:has-text("Elements")'); await p.click('.st-pills button:has-text("Ornaments")');
await p.locator('.el-grid button[title="Looped line"]').click(); await p.waitForTimeout(400);
const place = await p.evaluate(() => {
  const h1 = document.querySelector('.phone-scroll .hero h1').getBoundingClientRect(), hero = document.querySelector('.phone-scroll .hero').getBoundingClientRect(), sheet = document.querySelector('.phone-scroll .sheet').getBoundingClientRect();
  return { y: (h1.bottom - hero.top) / (sheet.width / 100) + 6 };
});
await p.locator('.field:has-text("Width") input[type=range]').fill('60');
await p.evaluate(() => 0);
// set y through the store: drag precisely is not needed, nudge with keys from current
const cur = await p.evaluate(() => { const l = document.querySelector('.phone-scroll .ly'); return l.style.top; });
console.log('layer top', cur, 'target y', place.y);
const rel = async (pg) => pg.evaluate(() => {
  const sheet = document.querySelector('.sheet').getBoundingClientRect(), u = sheet.width / 100;
  const h1 = document.querySelector('.hero h1').getBoundingClientRect(), ly = document.querySelector('.ly').getBoundingClientRect(), hero = document.querySelector('.hero').getBoundingClientRect();
  return { gap: +((ly.top - h1.bottom) / u).toFixed(2), left: +((ly.left - sheet.left) / u).toFixed(2), hero: +(hero.height / u).toFixed(1), w: Math.round(sheet.width) };
});
const inEditor = await rel(p.locator('.phone-scroll'));
console.log('editor', inEditor);
await p.waitForFunction(() => document.querySelector('.st-save')?.textContent === 'Saved', null, { timeout: 10000 });
const inv = t.read(id);
inv.status = 'published';
const put = await p.evaluate(async ([id, body]) => (await fetch(`/api/invitations/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json(), [id, inv]);
ok('published', put.ok, JSON.stringify(put));
const seen = [];
for (const [w, h] of [[360, 740], [390, 844], [430, 932], [1440, 900]]) {
  const g = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  g.on('pageerror', (e) => t.errors.push('guest ' + e.message));
  await g.goto(`${base}/i/${inv.slug}?lang=en`); await g.waitForTimeout(1200);
  await g.evaluate(() => document.querySelectorAll('.opening').forEach((o) => o.remove()));
  await g.locator('.lang-switch button:has-text("EN")').click().catch(() => {});
  await g.waitForTimeout(600);
  const r = await rel(g);
  seen.push(r); console.log(w, r);
  await g.screenshot({ path: `${out}/same-everywhere-fit-${w}.png` });
  ok(`no sideways scroll at ${w}`, !(await g.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
  await g.close();
}
const same = seen.every((r) => Math.abs(r.gap - seen[0].gap) < 0.3 && Math.abs(r.left - seen[0].left) < 0.3 && Math.abs(r.hero - seen[0].hero) < 0.5);
ok('same layout on every screen', same, JSON.stringify(seen));
ok('editor matches guest', Math.abs(inEditor.gap - seen[0].gap) < 0.3, JSON.stringify([inEditor, seen[0]]));
// photo export is the design size
await p.click('.st-rail button:has-text("Share")'); await p.waitForTimeout(300);
const dl = p.waitForEvent('download', { timeout: 60000 });
await p.click('button:has-text("Save as photo")');
const f = await dl; await f.saveAs(`${out}/same-everywhere-fit-photo.png`);
const buf = fs.readFileSync(`${out}/same-everywhere-fit-photo.png`);
const W = buf.readUInt32BE(16), H = buf.readUInt32BE(20);
ok('photo is design size x3', W === 1260 && Math.abs(H - 2625) < 6, `${W}x${H}`);
ok('editor scale restored', await p.locator('.phone-scroll .inv').evaluate((e) => e.style.getPropertyValue('--fit') !== '1' && !e.dataset.capture));
 
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
