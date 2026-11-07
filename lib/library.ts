// More vector elements (seals, crests, ribbons, lace, frames and corners) and ready-made sets.
// Each is a mask, so it takes any paint: foil, any colour, two colours or the page colours.
import type { Layer } from "./types";

const svg = (w: number, h: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const S = "fill='none' stroke='#000'";
const f = (n: number) => n.toFixed(1);
const rad = (deg: number) => (deg * Math.PI) / 180;
// A circle as a path, so it can be cut out of another shape (even-odd).
const ring = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

// Wax: a slightly uneven round, with a pressed ring that shows lighter.
function wax(drips: boolean) {
  const pts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    let r = 88 + 4 * Math.sin(3 * a) + 2.5 * Math.sin(7 * a + 1) + 1.5 * Math.sin(11 * a + 2);
    if (drips && [5, 6, 17, 27].includes(i)) r += i === 6 ? 9 : 6;
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[35], pts[0]).map(f).join(" ")}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % 36]); d += `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`; });
  return `<path fill-rule='evenodd' d='${d}Z${ring(100, 100, 68)}${ring(100, 100, 61)}'/><path fill-opacity='.4' fill-rule='evenodd' d='${ring(100, 100, 68)}${ring(100, 100, 61)}'/>`;
}

// A round with scalloped edge.
function scallops(cx: number, cy: number, r: number, n: number, bump: number) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = rad((i / n) * 360), a1 = rad(((i + 1) / n) * 360);
    const [x0, y0, x1, y1] = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r];
    d += `${i ? "" : `M${f(x0)} ${f(y0)}`}A${bump} ${bump} 0 0 1 ${f(x1)} ${f(y1)}`;
  }
  return `${d}Z`;
}
const holes = (cx: number, cy: number, r: number, n: number, size: number, turn = 0) => Array.from({ length: n }, (_, i) => { const a = rad((i / n) * 360 + turn); return ring(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size); }).join("");

function rosette() {
  return `<path fill-rule='evenodd' d='${scallops(100, 100, 86, 22, 13)}${ring(100, 100, 66)}${ring(100, 100, 60)}'/><path fill-opacity='.4' fill-rule='evenodd' d='${ring(100, 100, 66)}${ring(100, 100, 60)}'/>`;
}

function doily(cx: number, cy: number, k: number) {
  return `<path fill-rule='evenodd' d='${scallops(cx, cy, 90 * k, 26, 12 * k)}${holes(cx, cy, 80 * k, 26, 3.4 * k, 360 / 52)}${holes(cx, cy, 64 * k, 18, 4.2 * k)}${ring(cx, cy, 50 * k)}${ring(cx, cy, 45 * k)}${holes(cx, cy, 30 * k, 10, 4 * k)}'/>`;
}

// Laurel: two leafy branches around a circle, open at the top.
function laurel() {
  let leaves = "";
  for (const s of [1, -1]) {
    for (let i = 0; i < 11; i++) {
      const deg = s === 1 ? 104 + i * 14 : 76 - i * 14;
      const a = rad(deg);
      for (const [out, tilt] of [[8, 38], [-7, -38]]) {
        const r = 76 + out, x = 100 + Math.cos(a) * r, y = 100 + Math.sin(a) * r;
        leaves += `<ellipse cx='${f(x)}' cy='${f(y)}' rx='11' ry='4.2' transform='rotate(${f(deg + 90 + tilt * s)} ${f(x)} ${f(y)})'/>`;
      }
    }
  }
  const arc = (from: number, to: number) => { const [a, b] = [rad(from), rad(to)]; return `M${f(100 + Math.cos(a) * 76)} ${f(100 + Math.sin(a) * 76)}A76 76 0 0 1 ${f(100 + Math.cos(b) * 76)} ${f(100 + Math.sin(b) * 76)}`; };
  return `${leaves}<path ${S} stroke-width='2' d='${arc(98, 248)}'/><path ${S} stroke-width='2' d='${arc(-68, 82)}'/><circle cx='100' cy='178' r='5'/>`;
}

function pearlFrame() {
  const dots: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 0; i < n; i++) dots.push(`<circle cx='${f(x0 + ((x1 - x0) * i) / n)}' cy='${f(y0 + ((y1 - y0) * i) / n)}' r='${i % 2 ? 1.6 : 2.4}'/>`); };
  edge(4, 4, 136, 4); edge(136, 4, 136, 196); edge(136, 196, 4, 196); edge(4, 196, 4, 4);
  return dots.join("");
}

function laceEdge() {
  let d = "M0 0H600V12H0Z";
  let dots = "";
  for (let i = 0; i < 20; i++) {
    const x = i * 30;
    d += `M${x} 12A15 15 0 0 0 ${x + 30} 12Z${ring(x + 15, 19, 4)}${ring(x + 15, 6, 2.2)}`;
    dots += `<circle cx='${x + 15}' cy='31' r='2.2'/>`;
  }
  return `<path fill-rule='evenodd' d='${d}'/>${dots}`;
}

export const LIBRARY_SHAPES: { id: string; label: string; ratio: number; mask: string; group: string; w: number }[] = [
  { id: "seal-wax", label: "Wax seal", group: "Seals", ratio: 1, w: 24, mask: svg(200, 200, wax(false)) },
  { id: "seal-wax-drip", label: "Wax seal, poured", group: "Seals", ratio: 1, w: 24, mask: svg(200, 200, wax(true)) },
  { id: "seal-rosette", label: "Rosette seal", group: "Seals", ratio: 1, w: 24, mask: svg(200, 200, rosette()) },
  { id: "crest-laurel", label: "Laurel wreath", group: "Crests", ratio: 1, w: 44, mask: svg(200, 200, laurel()) },
  { id: "crest-oval", label: "Oval crest", group: "Crests", ratio: 0.78, w: 34, mask: svg(156, 200, `<ellipse cx='78' cy='100' rx='74' ry='96' ${S} stroke-width='2.2'/><ellipse cx='78' cy='100' rx='66' ry='87' ${S} stroke-width='.9'/><path d='M78 0l6 6-6 6-6-6z'/><path d='M78 188l6 6-6 6-6-6z'/>`) },
  { id: "crest-shield", label: "Shield", group: "Crests", ratio: 0.82, w: 30, mask: svg(164, 200, `<path ${S} stroke-width='2.4' d='M4 6H160V96C160 150 120 180 82 196 44 180 4 150 4 96Z'/><path ${S} stroke-width='1' d='M13 15H151V96C151 144 115 170 82 185 49 170 13 144 13 96Z'/>`) },
  { id: "crest-cartouche", label: "Cartouche", group: "Crests", ratio: 1.5, w: 52, mask: svg(300, 200, `<path ${S} stroke-width='2.4' d='M40 10H260C260 30 290 40 290 60V140C290 160 260 170 260 190H40C40 170 10 160 10 140V60C10 40 40 30 40 10Z'/><path ${S} stroke-width='1' d='M48 20H252C254 36 280 46 280 64V136C280 154 254 164 252 180H48C46 164 20 154 20 136V64C20 46 46 36 48 20Z'/>`) },
  { id: "ribbon-bow", label: "Ribbon bow", group: "Ribbons", ratio: 1.6, w: 30, mask: svg(200, 125, "<path d='M100 52C74 18 30 8 22 34 16 58 58 72 96 62ZM100 52C126 18 170 8 178 34 184 58 142 72 104 62Z'/><path fill-opacity='.45' d='M96 60C66 66 34 54 38 38 44 26 76 34 98 56ZM104 60C134 66 166 54 162 38 156 26 124 34 102 56Z'/><ellipse cx='100' cy='60' rx='11' ry='13'/><path d='M94 68 66 120 78 112 86 123 100 72ZM106 68 134 120 122 112 114 123 100 72Z'/>") },
  { id: "ribbon-banner", label: "Curved banner", group: "Ribbons", ratio: 3.8, w: 80, mask: svg(500, 132, "<path fill-opacity='.6' d='M70 48 8 56 30 82 8 108 70 100ZM430 48 492 56 470 82 492 108 430 100Z'/><path d='M60 40Q250 -6 440 40V96Q250 50 60 96Z'/>") },
  { id: "ribbon-sash", label: "Corner sash", group: "Ribbons", ratio: 1, w: 30, mask: svg(100, 100, "<path d='M0 42 42 0H64L0 64Z'/><path fill-opacity='.45' d='M0 70 70 0H74L0 74Z'/>") },
  { id: "lace-edge", label: "Lace edge", group: "Lace", ratio: 600 / 36, w: 100, mask: svg(600, 36, laceEdge()) },
  { id: "lace-doily", label: "Lace doily", group: "Lace", ratio: 1, w: 50, mask: svg(200, 200, doily(100, 100, 1)) },
  { id: "lace-corner", label: "Lace corner", group: "Lace", ratio: 1, w: 34, mask: svg(200, 200, doily(0, 0, 2.1)) },
  { id: "frame-pearls", label: "Pearl frame", group: "Frames", ratio: 0.7, w: 82, mask: svg(140, 200, pearlFrame()) },
  { id: "frame-cut", label: "Cut-corner frame", group: "Frames", ratio: 0.7, w: 82, mask: svg(140, 200, `<path ${S} stroke-width='1.4' d='M14 1H126V14H139V186H126V199H14V186H1V14H14Z'/><rect x='8' y='8' width='124' height='184' ${S} stroke-width='.7'/>`) },
  { id: "frame-dotted", label: "Dotted frame", group: "Frames", ratio: 0.7, w: 82, mask: svg(140, 200, `<rect x='3' y='3' width='134' height='194' ${S} stroke-width='2.4' stroke-linecap='round' stroke-dasharray='0 6.5'/><rect x='9' y='9' width='122' height='182' ${S} stroke-width='.7'/>`) },
  { id: "corner-bracket", label: "Bracket corner", group: "Corners", ratio: 1, w: 18, mask: svg(100, 100, `<path ${S} stroke-width='2.4' d='M3 70V3H70'/><path ${S} stroke-width='1' d='M12 50V12H50'/><path d='M20 14l6 6-6 6-6-6z'/>`) },
  { id: "corner-double", label: "Double corner", group: "Corners", ratio: 1, w: 18, mask: svg(100, 100, `<path ${S} stroke-width='2' d='M3 97V3H97'/><path ${S} stroke-width='1' d='M11 70V11H70'/><circle cx='11' cy='11' r='4'/>`) },
  { id: "corner-dots", label: "Dotted corner", group: "Corners", ratio: 1, w: 18, mask: svg(100, 100, Array.from({ length: 13 }, (_, i) => `<circle cx='${4 + (i < 7 ? 0 : (i - 6) * 13)}' cy='${4 + (i < 7 ? (6 - i) * 13 : 0)}' r='${i === 6 ? 4 : 2.4}'/>`).join("")) },
];

// Ready-made sets: several elements placed together and grouped. dx is across (% of the width),
// dy up and down (in the same units as y), both from the middle of the set.
export type SetPart = Omit<Layer, "id" | "block" | "x" | "y"> & { dx: number; dy: number };
export const SETS: { id: string; label: string; preview: string; parts: SetPart[] }[] = [
  { id: "set-wax-initials", label: "Wax seal with initials", preview: "seal-wax", parts: [
    { kind: "shape", ref: "seal-wax", w: 26, paint: { mode: "solid", color: "#8e6bb8" }, shadow: true, dx: 0, dy: 0 },
    { kind: "text", text: { en: "L & O", ar: "ل و ع" }, font: "Cinzel Decorative", size: 4.6, w: 20, paint: { mode: "solid", color: "#f6effa" }, dx: 0, dy: 0 },
  ] },
  { id: "set-rosette-initials", label: "Rosette seal with initials", preview: "seal-rosette", parts: [
    { kind: "shape", ref: "seal-rosette", w: 26, paint: { mode: "solid", color: "#d9a7bf" }, dx: 0, dy: 0 },
    { kind: "text", text: { en: "L & O", ar: "ل و ع" }, font: "Pinyon Script", size: 6, w: 20, paint: { mode: "solid", color: "#ffffff" }, dx: 0, dy: 0 },
  ] },
  { id: "set-laurel", label: "Laurel monogram", preview: "crest-laurel", parts: [
    { kind: "shape", ref: "crest-laurel", w: 44, paint: { mode: "accent" }, dx: 0, dy: 0 },
    { kind: "text", text: { en: "L & O", ar: "ل و ع" }, font: "Cinzel Decorative", size: 7, w: 30, paint: { mode: "ink" }, dx: 0, dy: 0 },
  ] },
  { id: "set-cartouche", label: "Cartouche with names", preview: "crest-cartouche", parts: [
    { kind: "shape", ref: "crest-cartouche", w: 60, paint: { mode: "accent" }, dx: 0, dy: 0 },
    { kind: "text", text: { en: "Layla & Omar", ar: "ليلى و عمر" }, font: "Pinyon Script", size: 7.5, w: 50, paint: { mode: "ink" }, dx: 0, dy: 0 },
  ] },
  { id: "set-banner", label: "Banner with names", preview: "ribbon-banner", parts: [
    { kind: "shape", ref: "ribbon-banner", w: 82, paint: { mode: "solid", color: "#b996d4" }, dx: 0, dy: 0 },
    { kind: "text", text: { en: "Layla & Omar", ar: "ليلى و عمر" }, font: "Cormorant Garamond", size: 5, italic: true, w: 56, paint: { mode: "solid", color: "#ffffff" }, dx: 0, dy: -1.2 },
  ] },
  { id: "set-lace-frame", label: "Lace top and bottom", preview: "lace-edge", parts: [
    { kind: "shape", ref: "lace-edge", w: 100, paint: { mode: "solid", color: "#ffffff" }, o: .9, dx: 0, dy: -60 },
    { kind: "shape", ref: "lace-edge", w: 100, paint: { mode: "solid", color: "#ffffff" }, o: .9, flipY: true, dx: 0, dy: 60 },
  ] },
  { id: "set-corners", label: "Four corners", preview: "corner-bracket", parts: [
    { kind: "shape", ref: "corner-bracket", w: 16, paint: { mode: "accent" }, dx: -38, dy: -60 },
    { kind: "shape", ref: "corner-bracket", w: 16, paint: { mode: "accent" }, r: 90, dx: 38, dy: -60 },
    { kind: "shape", ref: "corner-bracket", w: 16, paint: { mode: "accent" }, r: 180, dx: 38, dy: 60 },
    { kind: "shape", ref: "corner-bracket", w: 16, paint: { mode: "accent" }, r: 270, dx: -38, dy: 60 },
  ] },
];
