import fs from "fs";
import { start, base, out } from "./helpers.mjs";
const t = await start();
const { page: p, ok } = t;
const tab = t.tab, b = t.browser, proj = ".";
try {
await t.login();
const id = await t.newInvitation();

const rot = (sel) => p.locator(sel).first().evaluate((e) => { const cs = getComputedStyle(e); return cs.rotate + '|' + cs.transform; });
// ornament layer: turn by toolbar, handle and slider
await tab('Elements'); await p.click('.st-pills button:has-text("Ornaments")');
await p.locator('.el-grid button').nth(4).click(); await p.waitForTimeout(500);
await p.click('.sel-tools button[title="Turn right 15°"]'); await p.click('.sel-tools button[title="Turn right 15°"]'); await p.waitForTimeout(300);
ok('toolbar turns layer 30°', (await rot('.phone-scroll .ly-ornament')).includes('matrix(0.866'), await rot('.phone-scroll .ly-ornament'));
ok('outline turns too', await p.locator('.sel-box').evaluate((e) => e.dataset.deg) === '30', await p.locator('.sel-box').evaluate((e) => e.dataset.deg));
ok('toolbar stays upright', await p.locator('.sel-tools').evaluate((e) => getComputedStyle(e).rotate) === 'none');
const h = await p.locator('.sel-turn').boundingBox(), lb = await p.locator('.phone-scroll .ly-ornament').boundingBox();
const cx = lb.x + lb.width / 2, cy = lb.y + lb.height / 2;
await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down();
await p.mouse.move(cx + 120, cy, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(300);
const deg = Number(await p.locator('.sel-box').evaluate((e) => e.dataset.deg));
ok('handle turns layer', Math.abs(deg) > 60, deg);
await p.screenshot({ path: `${out}/turn-and-type-turn-layer.png` });
await p.keyboard.press('Delete'); await p.waitForTimeout(300);
ok('ornament removed', await p.locator('.phone-scroll .ly-ornament').count() === 0);
// built-in part: the date
await p.keyboard.press('Escape');
const d = await p.locator('.phone-scroll [data-mv="hero.headline"]').boundingBox();
await p.mouse.click(d.x + d.width / 2, d.y + 6); await p.waitForTimeout(300);
for (let i = 0; i < 3; i++) await p.click('.sel-tools button[title="Turn left 15°"]');
await p.waitForTimeout(300);
ok('date turned -45°', (await rot('.phone-scroll [data-mv="hero.headline"]')).startsWith('-45deg'), await rot('.phone-scroll [data-mv="hero.headline"]'));
ok('outline -45', await p.locator('.sel-box').evaluate((e) => e.dataset.deg) === '-45', await p.locator('.sel-box').evaluate((e) => e.dataset.deg));
await p.screenshot({ path: `${out}/turn-and-type-turn-date.png` });
// zoom: outline matches at 70%
await p.locator('input[type=range]').last().fill('70').catch(() => {}); await p.waitForTimeout(500);
const sb = await p.locator('.sel-box').evaluate((e) => [e.offsetWidth, e.offsetHeight]);
const el = await p.locator('.phone-scroll [data-mv="hero.headline"]').evaluate((e) => [e.offsetWidth, e.offsetHeight]);
console.log('box', sb, 'element', el);
await p.screenshot({ path: `${out}/turn-and-type-turn-zoom.png` });
// double-click typing: headline (built-in)
await p.locator('input[type=range]').last().fill('100').catch(() => {}); await p.waitForTimeout(400);
await p.keyboard.press('Escape');
await p.locator('.phone-scroll [data-mv="hero.nameA"]').dblclick(); await p.waitForTimeout(400);
ok('typing box opens', await p.locator('.inline-edit').count() === 1);
ok('text tab opens', (await p.locator('.st-panel, aside').first().textContent()).includes('First name'));
await p.keyboard.type('Sara'); await p.waitForTimeout(200);
await p.screenshot({ path: `${out}/turn-and-type-type-name.png` });
await p.keyboard.press('Enter'); await p.waitForTimeout(300);
ok('typing box closes', await p.locator('.inline-edit').count() === 0);
ok('name changed on page', (await p.locator('.phone-scroll [data-mv="hero.nameA"]').textContent()) === 'Sara', await p.locator('.phone-scroll [data-mv="hero.nameA"]').textContent());
ok('name field updated', await p.locator('input[aria-label="First name (English)"], input[aria-label="Name or title (English)"]').first().inputValue() === 'Sara');
// escape cancels
await p.locator('.phone-scroll [data-mv="hero.nameA"]').dblclick(); await p.waitForTimeout(300);
await p.keyboard.type('Zzz'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
ok('escape keeps old text', (await p.locator('.phone-scroll [data-mv="hero.nameA"]').textContent()) === 'Sara');
// text layer
await tab('Elements'); await p.locator('.el-text button').nth(1).click(); await p.waitForTimeout(400);
await p.locator('.phone-scroll .ly-text .ly-words').dblclick(); await p.waitForTimeout(400);
ok('layer typing box', await p.locator('.inline-edit').count() === 1);
await p.keyboard.type('Our wedding'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('day'); await p.waitForTimeout(200);
ok('arrange text settings open', await p.locator('.sel-name').textContent().then((t) => t.startsWith('Text')));
await p.screenshot({ path: `${out}/turn-and-type-type-layer.png` });
await p.mouse.click(1300, 900); await p.waitForTimeout(300);
ok('layer text saved', (await p.locator('.phone-scroll .ly-words').textContent()).replace(/\s+/g, ' ') === 'Our wedding day', await p.locator('.phone-scroll .ly-words').textContent());
// section title
const ttl = p.locator('.phone-scroll [data-mv$=".title"]').first(); await ttl.scrollIntoViewIfNeeded();
await ttl.dblclick(); await p.waitForTimeout(400);
await p.keyboard.type('Our families'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
ok('section title changed', (await ttl.textContent()) === 'Our families', await ttl.textContent());
await p.screenshot({ path: `${out}/turn-and-type-type-title.png` });
await p.waitForFunction(() => document.querySelector('.st-save')?.textContent === 'Saved', null, { timeout: 10000 });
const saved = t.read(id).design;
ok('turns saved', deg !== 0 && saved.moves['hero.headline'].r === -45 && saved.layers[0].text.en === 'Our wedding\nday', JSON.stringify([saved.moves, saved.layers[0].r]));
 
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
