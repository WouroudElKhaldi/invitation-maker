// Which font families an invitation uses, for the page and for the server that hosts them.
import { FONTS } from "./catalog";
import type { Invitation, Lang } from "./types";

// Google font family names: letters, digits and spaces.
export const SAFE_FAMILY = /^[A-Za-z0-9][A-Za-z0-9 ]{0,59}$/;

export function fontPlan(inv: Invitation) {
  const d = inv.design;
  const font = FONTS.find((f) => f.id === d.font) ?? FONTS[0];
  const mix = { enHead: d.fontEnHead || font.headEn, enBody: d.fontEnBody || font.bodyEn, arHead: d.fontArHead || font.headAr, arBody: d.fontArBody || font.bodyAr };
  const pair = (l: Lang) => [d.customHead?.trim() || (l === "ar" ? mix.arHead : mix.enHead), d.customBody?.trim() || (l === "ar" ? mix.arBody : mix.enBody)];
  const langs: Lang[] = inv.languages === "both" ? ["ar", "en"] : [inv.languages];
  const first: Lang = inv.languages === "both" ? inv.primaryLang : inv.languages;
  const all = [...new Set([...langs.flatMap(pair), ...(d.layers ?? []).filter((l) => !l.hide).map((l) => l.font)])].filter((f): f is string => !!f && SAFE_FAMILY.test(f));
  return { font, mix, all, first, firstFamilies: pair(first) };
}

export const googleFontHref = (family: string) => `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replaceAll("%20", "+")}&display=swap`;
