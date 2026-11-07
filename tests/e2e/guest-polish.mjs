// Guest page polish: fonts served by this site (no Google), link preview picture for WhatsApp,
// and no movement for guests who turned motion off on their phone.
import { start, base, out } from "./helpers.mjs";
import fs from "fs";
const t = await start();
const { page: p, ok } = t;
try {
  await t.login();
  const id = await t.newInvitation();
  await t.saved();

  // Before publishing there is no link picture at all.
  ok("no picture for a draft", (await p.request.get(`${base}/og/${id}`)).status() === 404);

  // Publish with motion on: an effect, an opening and a moving flower.
  let d = t.read(id);
  Object.assign(d.design, { effect: "petals", opening: "envelope", heroAnim: "rise", decorMotion: "sway", scroll: "fade" });
  d.status = "published";
  ok("published", (await t.put(id, d)).ok);
  d = t.read(id);

  // Without a picture from the editor, a simple card stands in.
  const fallback = await p.request.get(`${base}/og/${id}`);
  ok("stand-in picture", fallback.status() === 200 && fallback.headers()["content-type"].startsWith("image/"), fallback.status());

  // Opening Share makes the real picture from the main screen.
  await p.reload(); await p.waitForSelector(".studio"); await p.waitForTimeout(800);
  await t.tab("Share");
  await p.waitForSelector("img.og-shot", { timeout: 20000 });
  const shot = await p.locator("img.og-shot").evaluate(async (img) => { await img.decode(); return [img.naturalWidth, img.naturalHeight]; });
  ok("link picture is 1200 x 630", shot[0] === 1200 && shot[1] === 630, shot.join("x"));
  const jpg = await p.request.get(`${base}/og/${id}`);
  const body = await jpg.body();
  ok("link picture is a small JPEG", jpg.headers()["content-type"] === "image/jpeg" && body.length < 400_000, `${jpg.headers()["content-type"]} ${body.length}`);
  fs.writeFileSync(`${out}/og-${id}.jpg`, body);
  // Opening Share again without changes does not make it again.
  const v1 = await p.locator("img.og-shot").getAttribute("src");
  await t.tab("Text"); await t.tab("Share"); await p.waitForTimeout(1500);
  ok("not remade without changes", (await p.locator("img.og-shot").getAttribute("src")) === v1);

  // The guest page tells WhatsApp about it, with a full address.
  const html = await (await p.request.get(`${base}/i/${d.slug}`)).text();
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
  ok("og:image on the page", ogImage.startsWith("http") && ogImage.includes(`/og/${id}?v=`), ogImage);
  ok("large card for others", html.includes('name="twitter:card" content="summary_large_image"'));
  ok("picture size given", html.includes('property="og:image:width" content="1200"'));

  // Fonts: nothing from Google, the main font preloaded and in use.
  const g = await (await t.browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const asked = [];
  g.on("request", (r) => asked.push(r.url()));
  await g.goto(`${base}/i/${d.slug}`, { waitUntil: "networkidle" });
  ok("no requests to Google fonts", !asked.some((u) => /fonts\.(googleapis|gstatic)\.com/.test(u)), asked.filter((u) => /fonts\./.test(u)).slice(0, 3).join(" "));
  const fontFiles = asked.filter((u) => /\/fonts\/[a-f0-9]{20}\.woff2$/.test(u));
  ok("font files come from this site", fontFiles.length > 0, fontFiles.length);
  ok("main font preloaded", (await g.locator('link[rel="preload"][as="font"]').count()) > 0);
  const used = await g.evaluate(async () => { await document.fonts.ready; const h = getComputedStyle(document.querySelector(".hero h1")).fontFamily.split(",")[0].replaceAll('"', ""); return [h, document.fonts.check(`32px "${h}"`), [...document.fonts].filter((f) => f.status === "loaded").length]; });
  ok("heading font loaded", used[1] && used[2] > 0, JSON.stringify(used));
  const file = fontFiles[0] && await g.request.get(fontFiles[0]);
  ok("font files cached for a year", !!file && /immutable/.test(file.headers()["cache-control"] ?? ""), file && file.headers()["cache-control"]);
  ok("bad font names refused", (await g.request.get(`${base}/fonts/..%2F..%2Fpackage.json`)).status() === 404);
  await g.close();

  // Motion: plenty moves normally, nothing moves when the phone asks for less motion.
  const motion = async (reducedMotion) => {
    const m = await (await t.browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion })).newPage();
    await m.goto(`${base}/i/${d.slug}`); await m.waitForTimeout(700);
    await m.locator(".opening").click({ force: true }).catch(() => {}); await m.waitForTimeout(1600);
    const r = await m.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === "running").length, fx: getComputedStyle(document.querySelector(".fx") ?? document.body).display, blocks: [...document.querySelectorAll(".block")].every((b) => getComputedStyle(b).opacity === "1") }));
    if (reducedMotion === "reduce") await m.screenshot({ path: `${out}/guest-still.png` });
    await m.close(); return r;
  };
  const moving = await motion("no-preference"), still = await motion("reduce");
  ok("motion plays normally", moving.running > 5, moving.running);
  ok("no motion when turned off", still.running === 0 && still.fx === "none", JSON.stringify(still));
  ok("sections visible without motion", still.blocks);
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
