// Free elements on the page: what can be placed, and how it is painted.
import { LIBRARY_SHAPES } from "./library";
import type { CSSProperties } from "react";
import type { Design, Lang, Layer, Move, Paint } from "./types";

// Metallic finishes as gradients. Any color can also be picked by hand.
export const PAINT_FOILS: { id: string; label: string; css: string }[] = [
  { id: "gold", label: "Gold", css: "linear-gradient(115deg, #7d5d22, #c9a24e 20%, #f4e2a6 36%, #b38a3a 52%, #e8cd85 70%, #8a6a2c)" },
  { id: "rose-gold", label: "Rose gold", css: "linear-gradient(115deg, #8d4f45, #c98a7c 20%, #f6d3c6 36%, #b77364 52%, #e7b3a3 70%, #8d4f45)" },
  { id: "champagne", label: "Champagne", css: "linear-gradient(115deg, #8b7550, #cbb58c 20%, #f5ead2 36%, #b49c74 52%, #e3d3b2 70%, #8b7550)" },
  { id: "antique-gold", label: "Antique gold", css: "linear-gradient(115deg, #5a4318, #977433 22%, #c9a95c 38%, #7c5e26 55%, #b08d47 72%, #5a4318)" },
  { id: "silver", label: "Silver", css: "linear-gradient(115deg, #6f7278, #b9bcc2 20%, #f4f5f7 36%, #9a9da4 52%, #d9dbdf 70%, #6f7278)" },
  { id: "platinum", label: "Platinum", css: "linear-gradient(115deg, #7c7a80, #c4c1c8 22%, #faf8fc 38%, #a9a6ae 55%, #e3e0e6 72%, #7c7a80)" },
  { id: "copper", label: "Copper", css: "linear-gradient(115deg, #6e3417, #b5683e 22%, #f0b48c 38%, #94512b 55%, #d68e63 72%, #6e3417)" },
  { id: "bronze", label: "Bronze", css: "linear-gradient(115deg, #4d3418, #8a6635 22%, #c9a670 38%, #6d4f28 55%, #a88452 72%, #4d3418)" },
  { id: "pearl", label: "Pearl", css: "linear-gradient(115deg, #b9aeb6, #e6dde3 22%, #fffafd 38%, #d3c7ce 55%, #f3edf1 72%, #b9aeb6)" },
  { id: "lilac", label: "Lilac foil", css: "linear-gradient(115deg, #5d4290, #9a7fcb 22%, #e4d8f7 38%, #7d61b0 55%, #c3b0e6 72%, #5d4290)" },
  { id: "blush", label: "Blush foil", css: "linear-gradient(115deg, #a34d72, #d98fae 22%, #fde3ee 38%, #c06b90 55%, #eeb4cc 72%, #a34d72)" },
  { id: "emerald", label: "Emerald", css: "linear-gradient(115deg, #0c4a37, #2f8466 22%, #8fd3b6 38%, #1d6a50 55%, #5fae8e 72%, #0c4a37)" },
  { id: "sapphire", label: "Sapphire", css: "linear-gradient(115deg, #162f6e, #3a5fb0 22%, #a9c2f0 38%, #28479a 55%, #6f90d6 72%, #162f6e)" },
  { id: "onyx", label: "Onyx", css: "linear-gradient(115deg, #0e0d10, #3a3840 25%, #6f6c76 40%, #26242b 58%, #4b4952 75%, #0e0d10)" },
  { id: "iridescent", label: "Iridescent", css: "linear-gradient(115deg, #c9b6e8, #f6d3e4 20%, #fff6dc 36%, #cdeee6 52%, #c7d6f6 70%, #e3c8ef)" },
];

export const PAINT_MODES = [
  { id: "foil", label: "Foil" }, { id: "solid", label: "Any color" }, { id: "gradient", label: "Two colors" },
  { id: "accent", label: "Page accent" }, { id: "ink", label: "Page text" }, { id: "natural", label: "Original" },
];

export function paintCss(p: Paint | undefined, fallback: Paint): string {
  const v = { ...fallback, ...p };
  switch (v.mode) {
    case "solid": return v.color || "#b08d47";
    case "gradient": return `linear-gradient(${v.angle ?? 120}deg, ${v.color || "#b08d47"}, ${v.color2 || "#f4e2a6"})`;
    case "accent": return "var(--accent)";
    case "ink": return "var(--ink)";
    default: return (PAINT_FOILS.find((f) => f.id === v.foil) ?? PAINT_FOILS[0]).css;
  }
}

// Paints text, including foil, which fills the letters with the gradient.
export function textPaint(p: Paint | undefined): CSSProperties {
  const mode = p?.mode ?? "ink";
  const css = paintCss(p, { mode: "ink" });
  if (mode === "solid" || mode === "accent" || mode === "ink") return { color: css };
  return { backgroundImage: css, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" };
}

// Where something sits after it was moved by hand. Sizes are in parts of the
// page width, so the layout is the same on any phone, on desktop and in a photo.
// Where a part sits for a language: the Arabic page can have its own positions.
// Decor art is the same in both languages.
export function moveOf(d: Design, key: string, lang: Lang): Move | undefined {
  return d.splitAr && lang === "ar" && !key.startsWith("art.") ? d.movesAr?.[key] : d.moves?.[key];
}
export function posOf(l: Layer, d: Design, lang: Lang): Layer {
  return d.splitAr && lang === "ar" && l.ar ? { ...l, ...l.ar } : l;
}

export function moveStyle(m?: Move): CSSProperties {
  if (!m) return {};
  return {
    ...(m.x || m.y ? { translate: `${m.x ?? 0}cqi ${m.y ?? 0}cqi` } : {}),
    ...(m.s && m.s !== 1 ? { scale: String(m.s) } : {}),
    ...(m.r ? { rotate: `${m.r}deg` } : {}),
    ...(m.o !== undefined && m.o !== 1 ? { opacity: m.o } : {}),
    ...(m.hide ? { display: "none" } : {}),
  };
}

// Vector shapes, drawn in black and used as a mask, so any paint fills them.
const svg = (w: number, h: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const S = "fill='none' stroke='#000'";
// w: the width it starts at, when it is not the usual one for its group.
export const SHAPES: { id: string; label: string; ratio: number; mask: string; group: string; w?: number }[] = [
  { id: "line", label: "Fine line", group: "Lines", ratio: 60, mask: svg(600, 10, "<rect y='4' width='600' height='2'/>") },
  { id: "line-double", label: "Double line", group: "Lines", ratio: 40, mask: svg(600, 15, "<rect y='2' width='600' height='2'/><rect y='11' width='600' height='2'/>") },
  { id: "line-thick-thin", label: "Thick and thin", group: "Lines", ratio: 40, mask: svg(600, 15, "<rect y='1' width='600' height='5'/><rect y='11' width='600' height='1.5'/>") },
  { id: "line-diamond", label: "Line with diamond", group: "Lines", ratio: 20, mask: svg(600, 30, "<rect y='14' width='270' height='2'/><rect x='330' y='14' width='270' height='2'/><path d='M300 3 312 15 300 27 288 15z'/>") },
  { id: "line-dots", label: "Line with dots", group: "Lines", ratio: 30, mask: svg(600, 20, "<rect y='9' width='250' height='2'/><rect x='350' y='9' width='250' height='2'/><circle cx='275' cy='10' r='4'/><circle cx='300' cy='10' r='6'/><circle cx='325' cy='10' r='4'/>") },
  { id: "line-taper", label: "Tapered line", group: "Lines", ratio: 60, mask: svg(600, 10, "<path d='M0 5 300 1.5 600 5 300 8.5z'/>") },
  { id: "pearls", label: "Pearl string", group: "Lines", ratio: 30, mask: svg(600, 20, Array.from({ length: 30 }, (_, i) => `<circle cx='${10 + i * 20}' cy='10' r='${i % 2 ? 4 : 6}'/>`).join("")) },
  { id: "ring", label: "Fine ring", group: "Circles", ratio: 1, mask: svg(200, 200, `<circle cx='100' cy='100' r='97' ${S} stroke-width='2'/>`) },
  { id: "ring-double", label: "Double ring", group: "Circles", ratio: 1, mask: svg(200, 200, `<circle cx='100' cy='100' r='97' ${S} stroke-width='2'/><circle cx='100' cy='100' r='88' ${S} stroke-width='1'/>`) },
  { id: "ring-dotted", label: "Dotted ring", group: "Circles", ratio: 1, mask: svg(200, 200, Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return `<circle cx='${(100 + Math.cos(a) * 94).toFixed(1)}' cy='${(100 + Math.sin(a) * 94).toFixed(1)}' r='2.6'/>`; }).join("")) },
  { id: "disc", label: "Circle", group: "Circles", ratio: 1, mask: svg(200, 200, "<circle cx='100' cy='100' r='100'/>") },
  { id: "oval", label: "Fine oval", group: "Circles", ratio: 0.7, mask: svg(140, 200, `<ellipse cx='70' cy='100' rx='68' ry='98' ${S} stroke-width='1.6'/>`) },
  { id: "oval-double", label: "Double oval", group: "Circles", ratio: 0.7, mask: svg(140, 200, `<ellipse cx='70' cy='100' rx='68' ry='98' ${S} stroke-width='1.6'/><ellipse cx='70' cy='100' rx='61' ry='90' ${S} stroke-width='.8'/>`) },
  { id: "frame", label: "Fine frame", group: "Frames", ratio: 0.7, mask: svg(140, 200, `<rect x='1' y='1' width='138' height='198' ${S} stroke-width='1.4'/>`) },
  { id: "frame-double", label: "Double frame", group: "Frames", ratio: 0.7, mask: svg(140, 200, `<rect x='1' y='1' width='138' height='198' ${S} stroke-width='1.4'/><rect x='7' y='7' width='126' height='186' ${S} stroke-width='.7'/>`) },
  { id: "frame-notched", label: "Notched frame", group: "Frames", ratio: 0.7, mask: svg(140, 200, `<path d='M14 1H126Q126 14 139 14V186Q126 186 126 199H14Q14 186 1 186V14Q14 14 14 1Z' ${S} stroke-width='1.4'/>`) },
  { id: "frame-corners", label: "Corner frame", group: "Frames", ratio: 0.7, mask: svg(140, 200, `<path d='M1 30V1H30M110 1H139V30M139 170V199H110M30 199H1V170' ${S} stroke-width='2'/>`) },
  { id: "frame-round", label: "Rounded frame", group: "Frames", ratio: 0.7, mask: svg(140, 200, `<rect x='1' y='1' width='138' height='198' rx='16' ${S} stroke-width='1.4'/>`) },
  { id: "plaque", label: "Plaque", group: "Frames", ratio: 2.4, mask: svg(240, 100, "<path d='M20 0H220Q220 20 240 20V80Q220 80 220 100H20Q20 80 0 80V20Q20 20 20 0Z'/>") },
  { id: "ribbon", label: "Ribbon band", group: "Frames", ratio: 5, mask: svg(500, 100, "<path d='M0 20H60V0H440V20H500L470 55 500 90H440V100H60V90H0L30 55Z'/>") },
  { id: "label", label: "Tag", group: "Frames", ratio: 3, mask: svg(300, 100, "<path d='M0 50 30 0H270L300 50 270 100H30Z'/>") },
  { id: "diamond", label: "Diamond", group: "Small", ratio: 1, mask: svg(100, 100, "<path d='M50 0 100 50 50 100 0 50Z'/>") },
  { id: "diamond-line", label: "Diamond outline", group: "Small", ratio: 1, mask: svg(100, 100, `<path d='M50 2 98 50 50 98 2 50Z' ${S} stroke-width='2'/>`) },
  { id: "heart", label: "Heart", group: "Small", ratio: 1.1, mask: svg(110, 100, "<path d='M55 100S0 62 0 28C0 3 34-8 55 20 76-8 110 3 110 28 110 62 55 100 55 100Z'/>") },
  { id: "heart-line", label: "Heart outline", group: "Small", ratio: 1.1, mask: svg(110, 100, `<path d='M55 96S3 61 3 29C3 6 34-4 55 22 76-4 107 6 107 29 107 61 55 96 55 96Z' ${S} stroke-width='3'/>`) },
  { id: "sparkle", label: "Sparkle", group: "Small", ratio: 1, mask: svg(100, 100, "<path d='M50 0C54 38 62 46 100 50 62 54 54 62 50 100 46 62 38 54 0 50 38 46 46 38 50 0Z'/>") },
  { id: "dot", label: "Dot", group: "Small", ratio: 1, mask: svg(100, 100, "<circle cx='50' cy='50' r='50'/>") },
  ...LIBRARY_SHAPES,
];

// Ready text styles to start from. Every one can be changed afterwards.
export const TEXT_STYLES: { id: string; label: string; font: string; size: number; weight?: number; italic?: boolean; spacing?: number; caps?: boolean; text: { en: string; ar: string }; paint: Paint }[] = [
  { id: "script", label: "Script names", font: "Pinyon Script", size: 13, text: { en: "Layla & Omar", ar: "ليلى و عمر" }, paint: { mode: "foil", foil: "gold" } },
  { id: "title", label: "Classic title", font: "Cormorant Garamond", size: 10, weight: 500, text: { en: "Save the Date", ar: "احفظوا الموعد" }, paint: { mode: "ink" } },
  { id: "caps", label: "Spaced capitals", font: "Cinzel", size: 3.6, spacing: 30, caps: true, text: { en: "TOGETHER WITH THEIR FAMILIES", ar: "بحضور العائلتين" }, paint: { mode: "accent" } },
  { id: "italic", label: "Italic line", font: "Cormorant Garamond", size: 5.5, italic: true, text: { en: "request the pleasure of your company", ar: "يتشرفون بدعوتكم" }, paint: { mode: "ink" } },
  { id: "body", label: "Small text", font: "Cormorant Garamond", size: 4.2, text: { en: "Your words here", ar: "اكتبوا هنا" }, paint: { mode: "ink" } },
  { id: "monogram", label: "Monogram letters", font: "Cinzel Decorative", size: 14, text: { en: "L & O", ar: "ل و ع" }, paint: { mode: "foil", foil: "gold" } },
  { id: "number", label: "Large number", font: "Bodoni Moda", size: 22, text: { en: "12", ar: "١٢" }, paint: { mode: "foil", foil: "champagne" } },
  { id: "ar-ruqaa", label: "Arabic calligraphy", font: "Aref Ruqaa", size: 12, text: { en: "Layla & Omar", ar: "ليلى و عمر" }, paint: { mode: "foil", foil: "gold" } },
  { id: "ar-naskh", label: "Arabic classic", font: "Amiri", size: 7, text: { en: "With love", ar: "بكل الحب" }, paint: { mode: "ink" } },
];
