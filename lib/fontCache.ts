// Guest pages serve their fonts from this site instead of Google: each family's stylesheet and
// font files are fetched once, kept in data/cache/fonts and served from /fonts/<file>.
import { promises as fs } from "fs";
import path from "path";
import { createHash } from "crypto";
import type { Invitation } from "./types";
import { SAFE_FAMILY, fontPlan, googleFontHref } from "./fonts";

export const FONT_DIR = path.join(process.cwd(), "data", "cache", "fonts");
// Google sends WOFF2 files split by alphabet only to modern browsers.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const memo = new Map<string, Promise<string | null>>();
const slug = (f: string) => f.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function download(url: string): Promise<string> {
  const name = `${createHash("sha1").update(url).digest("hex").slice(0, 20)}.woff2`;
  const to = path.join(FONT_DIR, name);
  try { await fs.access(to); return name; } catch { /* not kept yet */ }
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  const buf = Buffer.from(await r.arrayBuffer());
  if (!r.ok || buf.length > 3_000_000 || buf.subarray(0, 4).toString("latin1") !== "wOF2") throw new Error("not a font file");
  await fs.writeFile(`${to}.tmp`, buf);
  await fs.rename(`${to}.tmp`, to);
  return name;
}

async function load(family: string): Promise<string | null> {
  const cssFile = path.join(FONT_DIR, `${slug(family)}.css`);
  try { return await fs.readFile(cssFile, "utf8"); } catch { /* not kept yet */ }
  await fs.mkdir(FONT_DIR, { recursive: true });
  const r = await fetch(googleFontHref(family), { headers: { "user-agent": UA }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) return null;
  let css = await r.text();
  const urls = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)\s]+\.woff2)\)/g)].map((m) => m[1]))];
  if (!urls.length) return null;
  const names = await Promise.all(urls.map(download));
  urls.forEach((u, i) => { css = css.replaceAll(u, `/fonts/${names[i]}`); });
  // Only local files and plain font rules are kept.
  if (/https?:|<|@import/i.test(css)) return null;
  await fs.writeFile(cssFile, css);
  return css;
}

export function familyCss(family: string): Promise<string | null> {
  if (!SAFE_FAMILY.test(family)) return Promise.resolve(null);
  let p = memo.get(family);
  if (!p) {
    p = load(family).catch(() => null);
    memo.set(family, p);
    // A failure (no internet) is tried again on the next visit.
    p.then((v) => { if (v === null) memo.delete(family); });
  }
  return p;
}

// The font rules for a guest page, the few files worth preloading, and any family that must still come from Google.
export async function pageFonts(inv: Invitation) {
  const plan = fontPlan(inv);
  const got = await Promise.all(plan.all.map(async (f) => [f, await familyCss(f)] as const));
  const css = got.map(([, c]) => c ?? "").join("\n");
  const local = got.filter(([, c]) => c).map(([f]) => f);
  // The first screen needs the main language's letters in its two fonts.
  const subset = plan.first === "ar" ? "arabic" : "latin";
  const face = new RegExp(`/\\* ${subset} \\*/\\s*@font-face\\s*\\{[^}]*?url\\((/fonts/[a-f0-9]{20}\\.woff2)\\)`);
  const preload = [...new Set(got.filter(([f, c]) => c && plan.firstFamilies.includes(f)).map(([, c]) => c!.match(face)?.[1]).filter((u): u is string => !!u))];
  return { css, preload, local };
}
