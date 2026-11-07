// Checks shared by the save routes.
import type { Invitation } from "./types";

export const hex = /^#[0-9a-fA-F]{6}$/;
export const file = /^\/api\/files\/[a-z0-9]+\.(jpg|png|webp|mp3)$/;
export const fontName = /^[A-Za-z0-9 ]*$/;
export const num = (v: unknown, lo: number, hi: number) => v === undefined || (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi);
const KINDS = ["ornament", "art", "bloom", "shape", "text", "image"];
const MODES = ["foil", "solid", "gradient", "accent", "ink", "natural"];

// Free elements and moved parts: only known kinds, plain numbers, real colors and own files.
export function badCanvas(d: Invitation["design"]): string {
  if (d.splitAr !== undefined && typeof d.splitAr !== "boolean") return "A design option is not valid.";
  const moves = { ...(d.moves ?? {}), ...Object.fromEntries(Object.entries(d.movesAr ?? {}).map(([k, v]) => [`ar:${k}`, v])) };
  if (typeof moves !== "object" || Object.keys(moves).length > 600) return "Too many moved parts.";
  for (const [k0, m] of Object.entries(moves)) {
    const k = k0.replace(/^ar:/, "");
    if (!/^[a-zA-Z0-9.-]{1,60}$/.test(k) || !m || typeof m !== "object") return "A moved part is not valid.";
    if (!num(m.x, -1000, 1000) || !num(m.y, -2000, 2000) || !num(m.s, 0, 20) || !num(m.r, -720, 720) || !num(m.o, 0, 1) || (m.hide !== undefined && typeof m.hide !== "boolean")) return "A moved part is not valid.";
  }
  const layers = d.layers ?? [];
  if (!Array.isArray(layers) || layers.length > 400) return "Too many added elements.";
  for (const l of layers) {
    if (!l || !/^[a-z0-9]{1,24}$/.test(l.id) || !/^[a-z0-9-]{1,40}$/.test(l.block) || !KINDS.includes(l.kind)) return "An added element is not valid.";
    if (l.ref !== undefined && !/^[a-z0-9-]{1,60}$/.test(l.ref)) return "An added element is not valid.";
    if (l.name !== undefined && (typeof l.name !== "string" || l.name.length > 60)) return "An element name is too long.";
    if (l.group !== undefined && !/^[a-z0-9]{1,24}$/.test(l.group)) return "An added element is not valid.";
    if (l.ar !== undefined && (typeof l.ar !== "object" || ![num(l.ar.x, -200, 300), num(l.ar.y, -500, 5000), num(l.ar.w, 0, 500), num(l.ar.r, -720, 720)].every(Boolean))) return "An added element is not valid.";
    if (l.src !== undefined && !file.test(l.src)) return "One of the uploaded files is not valid.";
    if (l.text !== undefined && (typeof l.text.en !== "string" || typeof l.text.ar !== "string" || l.text.en.length > 2000 || l.text.ar.length > 2000)) return "An added text is too long.";
    if (!fontName.test(l.font ?? "") || (l.font ?? "").length > 60) return "A font name can use only letters and numbers.";
    if (![num(l.x, -200, 300), num(l.y, -500, 5000), num(l.w, 0, 500), num(l.r, -720, 720), num(l.o, 0, 1), num(l.size, 0, 100), num(l.weight, 100, 900), num(l.spacing, -50, 200), num(l.hue, -360, 360), num(l.sat, 0, 400), num(l.light, 0, 300)].every(Boolean)) return "An added element is not valid.";
    const p = l.paint;
    if (p && (!MODES.includes(p.mode ?? "foil") || ![p.color, p.color2].every((c) => !c || hex.test(c)) || !/^[a-z0-9-]{0,30}$/.test(p.foil ?? "") || !num(p.angle, 0, 360))) return "One of the colors is not valid.";
  }
  return "";
}

