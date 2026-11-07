// What changed between two versions of an invitation, in plain words.
import { BLOCKS } from "@/lib/catalog";
import type { Invitation } from "@/lib/types";

type Snap = Pick<Invitation, "design" | "details" | "blocks" | "languages" | "primaryLang">;
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Design settings grouped under the names used in the editor.
const DESIGN_GROUPS: [string, string[]][] = [
  ["Colors", ["palette", "nameColor", "headingColor", "foil"]],
  ["Fonts", ["font", "fontEnHead", "fontEnBody", "fontArHead", "fontArBody", "customHead", "customBody", "fontScale", "nameScale", "letterSpacing"]],
  ["Flowers and decor", ["decor", "decorLayout", "decorTone", "decorSize", "decorOpacity", "decorColor", "decorImage", "decorFilter", "decorMotion", "frame", "motif", "monogram", "monogramStyle", "dividerStyle"]],
  ["Page style", ["theme", "pageTexture", "texture", "bgStyle", "bgImage", "sectionStyle", "headingStyle", "buttonStyle", "radius", "spacing", "textAlign", "heroPos", "nameLayout", "dateStyle"]],
  ["Opening and motion", ["opening", "openingMark", "openingImage", "effect", "effectAmount", "effectSpeed", "effectColor", "scroll", "heroAnim", "motionSpeed"]],
  ["Music", ["music"]],
  ["Moved parts", ["moves", "movesAr", "splitAr"]],
];

export function differences(a: Snap, b: Snap): string[] {
  const out: string[] = [];
  const known = new Set(DESIGN_GROUPS.flatMap(([, keys]) => keys).concat("layers"));
  for (const [label, keys] of DESIGN_GROUPS) if (keys.some((k) => !same(a.design[k as keyof Snap["design"]], b.design[k as keyof Snap["design"]]))) out.push(label);

  const la = a.design.layers ?? [], lb = b.design.layers ?? [];
  const ia = new Set(la.map((l) => l.id)), ib = new Set(lb.map((l) => l.id));
  const added = lb.filter((l) => !ia.has(l.id)).length, removed = la.filter((l) => !ib.has(l.id)).length;
  const changed = lb.filter((l) => ia.has(l.id) && !same(l, la.find((x) => x.id === l.id))).length;
  if (added) out.push(`${added} element${added > 1 ? "s" : ""} added`);
  if (removed) out.push(`${removed} element${removed > 1 ? "s" : ""} removed`);
  if (changed) out.push(`${changed} element${changed > 1 ? "s" : ""} changed or moved`);
  const other = Object.keys({ ...a.design, ...b.design }).filter((k) => !known.has(k) && !same(a.design[k as keyof Snap["design"]], b.design[k as keyof Snap["design"]]));
  if (other.length) out.push("Other design settings");

  const d1 = a.details, d2 = b.details;
  if (!same([d1.nameA, d1.nameB], [d2.nameA, d2.nameB])) out.push("Names");
  if (!same([d1.date, (d1 as Record<string, unknown>).time], [d2.date, (d2 as Record<string, unknown>).time])) out.push("Date and time");
  const rest = (d: Snap["details"]) => Object.fromEntries(Object.entries(d).filter(([k]) => !["nameA", "nameB", "date", "time"].includes(k)));
  if (!same(rest(d1), rest(d2))) out.push("Wording");
  if (a.languages !== b.languages || a.primaryLang !== b.primaryLang) out.push("Languages");

  const name = (t: string) => BLOCKS[t as keyof typeof BLOCKS]?.label ?? t;
  const ba = a.blocks.filter((x) => x.enabled), bb = b.blocks.filter((x) => x.enabled);
  const on = bb.filter((x) => !ba.some((y) => y.id === x.id)).map((x) => name(x.type));
  const off = ba.filter((x) => !bb.some((y) => y.id === x.id)).map((x) => name(x.type));
  if (on.length) out.push(`Sections shown: ${on.join(", ")}`);
  if (off.length) out.push(`Sections hidden: ${off.join(", ")}`);
  const both = bb.filter((x) => ba.some((y) => y.id === x.id));
  if (!same(both.map((x) => x.id), ba.filter((x) => bb.some((y) => y.id === x.id)).map((x) => x.id))) out.push("Sections in a new order");
  const edited = both.filter((x) => !same([x.data, x.style, x.variant], (([y]) => [y.data, y.style, y.variant])([ba.find((y) => y.id === x.id)!]))).map((x) => name(x.type));
  if (edited.length) out.push(`Changed in ${edited.join(", ")}`);
  return out;
}
