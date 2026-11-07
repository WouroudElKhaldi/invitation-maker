"use client";
// The editor menu, panel titles, font lists and names shown for parts of the page.
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Block, BlockData, Invitation, L, Lang, Languages, Layer, Paint } from "@/lib/types";
import { PAINT_FOILS, PAINT_MODES, SHAPES, TEXT_STYLES, paintCss } from "@/lib/canvas";
import { ORNAMENTS, ORNAMENT_GROUPS } from "@/lib/ornaments";
import { isDark, BG_STYLES, BLOCK_GROUPS, BUTTON_STYLES, DECOR_FILTERS, DECOR_MOTIONS, DIVIDERS, EXTRA_ARABIC_FONTS, EXTRA_ENGLISH_FONTS, FONT_GROUPS, HEADING_STYLES, HERO_ANIMS, HERO_POSITIONS, ITEM_BLOCKS, LINK_BLOCKS, MONOGRAM_STYLES, NAME_LAYOUTS, OPENING_MARKS, PALETTE_GROUPS, TEXT_ALIGNS, TEXT_BLOCKS, BLOCKS, FOILS, PAGE_TEXTURES, DATE_STYLES, DECORS, DECOR_GROUPS, DECOR_LAYOUTS, EFFECTS, EVENTS, FONTS, FRAMES, LABELS, MOTIFS, OPENINGS, PALETTES, SCROLLS, SECTION_STYLES, TEMPLATES, TEXTURES, THEMES, decorOf, hasTwoNames, newBlock, uid } from "@/lib/catalog";
import { DecorArt, decorVars } from "@/components/invitation/Decor";

export type Tab = "elements" | "arrange" | "templates" | "text" | "sections" | "decor" | "colors" | "fonts" | "background" | "motion" | "versions" | "share";
export const NAV: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "elements", label: "Elements", icon: <><path d="M12 3c1 4 3 6 7 7-4 1-6 3-7 7-1-4-3-6-7-7 4-1 6-3 7-7z" /><path d="M18 15c.4 1.6 1.2 2.4 2.8 2.8-1.6.4-2.4 1.2-2.8 2.8-.4-1.6-1.2-2.4-2.8-2.8 1.6-.4 2.4-1.2 2.8-2.8z" /></> },
  { id: "arrange", label: "Arrange", icon: <path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" /> },
  { id: "templates", label: "Templates", icon: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></> },
  { id: "text", label: "Text", icon: <path d="M5 6V4h14v2M12 4v16M9 20h6" /> },
  { id: "sections", label: "Sections", icon: <path d="M4 6h16M4 12h16M4 18h10" /> },
  { id: "decor", label: "Decor", icon: <><circle cx="12" cy="12" r="2.4" /><path d="M12 9.600C10 6 10.5 3.5 12 3c1.5.5 2 3 0 6.600zM14.4 12c3.6-2 6.1-1.5 6.6 0-.5 1.5-3 2-6.6 0zM12 14.400c2 3.6 1.5 6.1 0 6.6-1.5-.5-2-3-0-6.600zM9.6 12C6 14 3.5 13.5 3 12c.5-1.5 3-2 6.6 0z" /></> },
  { id: "colors", label: "Colors", icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="8.5" cy="10" r="1.2" /><circle cx="12" cy="7.5" r="1.2" /><circle cx="15.5" cy="10" r="1.2" /></> },
  { id: "fonts", label: "Fonts", icon: <path d="M4 19 10 5l6 14M6.5 14h7M16 19c0-3 5-3 5 0v-5" /> },
  { id: "background", label: "Page", icon: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M5 15l4-3 4 3 3-2 3 2" /></> },
  { id: "motion", label: "Motion", icon: <path d="M4 12c3-7 5-7 8 0s5 7 8 0" /> },
  { id: "versions", label: "Versions", icon: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></> },
  { id: "share", label: "Share", icon: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.3 11 7.4-4M8.3 13l7.4 4" /></> },
];
export const TITLES: Record<Tab, string> = { elements: "Add elements", arrange: "Arrange", templates: "Templates", text: "Text and details", sections: "Sections", decor: "Decor", colors: "Colors", fonts: "Fonts", background: "Page style", motion: "Opening and motion", versions: "Versions", share: "Publish and share" };
export const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const fontHref = (list: string[]) => `https://fonts.googleapis.com/css2?${list.map((f) => `family=${encodeURIComponent(f).replaceAll("%20", "+")}`).join("&")}&display=swap`;
export const TEMPLATE_FONTS = fontHref([...new Set(TEMPLATES.map((t) => (FONTS.find((f) => f.id === t.font) ?? FONTS[0]).headEn))]);
// The full list is long, so it loads in parts, and only on the Fonts panel.
export const ALL_FONTS = [...new Set(FONTS.flatMap((f) => [f.headEn, f.headAr]))];
export const ELEMENT_FONTS = fontHref([...new Set(TEXT_STYLES.map((t) => t.font))]);
export const FONT_PARTS = Array.from({ length: Math.ceil(ALL_FONTS.length / 24) }, (_, i) => fontHref(ALL_FONTS.slice(i * 24, i * 24 + 24)));
export const ENGLISH_CHOICES = [...new Set([...FONTS.flatMap((f) => [f.headEn, f.bodyEn]), ...EXTRA_ENGLISH_FONTS])].sort();
export const ARABIC_CHOICES = [...new Set([...FONTS.flatMap((f) => [f.headAr, f.bodyAr]), ...EXTRA_ARABIC_FONTS])].sort();
export const DARK_TEXTURES = ["marble-black", "marble-noir", "charcoal", "brown-paper"];
// Choosing a template clears the fine tuning from the last one.
export const FRESH = { decorFilter: undefined, decorMotion: undefined, dividerStyle: undefined, headingStyle: undefined, buttonStyle: undefined, monogramStyle: undefined, nameLayout: undefined, heroPos: undefined, textAlign: undefined, heroAnim: undefined, openingMark: undefined, nameColor: undefined, headingColor: undefined, letterSpacing: undefined, nameScale: undefined, fontEnHead: undefined, fontEnBody: undefined, fontArHead: undefined, fontArBody: undefined };

export function TemplateTile({ t, active, onPick }: { t: (typeof TEMPLATES)[number]; active: boolean; onPick: () => void }) {
  const c = PALETTES.find((p) => p.id === t.palette)!.colors;
  const font = FONTS.find((f) => f.id === t.font) ?? FONTS[0];
  const style = { background: c.bg, color: c.ink, "--d1": c.accent2, "--d2": `color-mix(in srgb, ${c.accent2} 45%, white)`, "--d3": c.accent, "--d4": c.accent, ...(t.tone === "natural" ? (() => { const n = DECORS.find((d) => d.id === t.decor)?.nat; return n ? { "--d1": n[0], "--d2": n[1], "--d3": n[2], "--d4": n[3] } : {}; })() : {}) } as CSSProperties;
  const tex = "pageTexture" in t && t.pageTexture && t.pageTexture !== "none" ? t.pageTexture : "";
  const foil = "foil" in t && t.foil && t.foil !== "none" ? t.foil : "";
  const look = { ...style, ...(tex ? { backgroundImage: `url(/textures/${tex}.jpg)`, backgroundSize: "cover", backgroundColor: c.bg, backgroundBlendMode: PAGE_TEXTURES.find((x) => x.id === tex)?.tint ? "multiply" : "normal" } : {}) } as CSSProperties;
  const one = t.layout === "one" || t.layout === "crest";
  return (
    <button type="button" className={`tpl ${t.frame === "plate" ? "tpl-plate" : ""} ${foil ? `foil-${foil} tpl-foil${isDark(c.bg) ? " foil-dark" : ""}` : ""}`} aria-pressed={active} style={{ ...look, "--plate": c.surface } as CSSProperties} onClick={onPick}>
      {t.decor !== "none" && <span className="tpl-art"><DecorArt id={t.decor} className="tpl-a" />{!one && <DecorArt id={t.decor} className="tpl-b" />}</span>}
      <span className="tpl-names" style={{ fontFamily: `"${font.headEn}", serif` }}><b>Layla</b><i>&amp;</i><b>Omar</b></span>
      <small>{t.label}</small>
    </button>
  );
}

