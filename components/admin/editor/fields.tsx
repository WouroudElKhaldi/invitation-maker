"use client";
// Form controls shared by the editor panels.
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Block, BlockData, Invitation, L, Lang, Languages, Layer, Paint } from "@/lib/types";
import { PAINT_FOILS, PAINT_MODES, SHAPES, TEXT_STYLES, paintCss } from "@/lib/canvas";
import { ORNAMENTS, ORNAMENT_GROUPS } from "@/lib/ornaments";
import { isDark, BG_STYLES, BLOCK_GROUPS, BUTTON_STYLES, DECOR_FILTERS, DECOR_MOTIONS, DIVIDERS, EXTRA_ARABIC_FONTS, EXTRA_ENGLISH_FONTS, FONT_GROUPS, HEADING_STYLES, HERO_ANIMS, HERO_POSITIONS, ITEM_BLOCKS, LINK_BLOCKS, MONOGRAM_STYLES, NAME_LAYOUTS, OPENING_MARKS, PALETTE_GROUPS, TEXT_ALIGNS, TEXT_BLOCKS, BLOCKS, FOILS, PAGE_TEXTURES, DATE_STYLES, DECORS, DECOR_GROUPS, DECOR_LAYOUTS, EFFECTS, EVENTS, FONTS, FRAMES, LABELS, MOTIFS, OPENINGS, PALETTES, SCROLLS, SECTION_STYLES, TEMPLATES, TEXTURES, THEMES, decorOf, hasTwoNames, newBlock, uid } from "@/lib/catalog";
import { DecorArt, decorVars } from "@/components/invitation/Decor";

export const el = (): L => ({ en: "", ar: "" });

export function Bi({ label, value, onChange, langs, area }: { label: string; value: L | undefined; onChange: (v: L) => void; langs: Languages; area?: boolean }) {
  const v = value ?? el();
  const field = (lang: Lang) => {
    const props = { dir: lang === "ar" ? "rtl" : "ltr", lang, value: v[lang], "aria-label": `${label} (${lang === "ar" ? "Arabic" : "English"})`, placeholder: lang === "ar" ? "بالعربية" : "In English" } as const;
    const change = (text: string) => onChange({ ...v, [lang]: text });
    return area ? <textarea rows={3} {...props} onChange={(e) => change(e.target.value)} /> : <input {...props} onChange={(e) => change(e.target.value)} />;
  };
  return (
    <div className="field">
      <span>{label}</span>
      <div className={langs === "both" ? "two" : ""}>
        {langs !== "ar" && field("en")}
        {langs !== "en" && field("ar")}
      </div>
    </div>
  );
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="field"><span>{label}</span>
      <div className="chips" role="radiogroup" aria-label={label}>
        {options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>)}
      </div>
    </div>
  );
}

export function Rows<T>({ items, make, onChange, addLabel, render }: { items: T[]; make: () => T; onChange: (v: T[]) => void; addLabel: string; render: (row: T, set: (r: T) => void) => ReactNode }) {
  return (
    <div className="rows">
      {items.map((row, i) => (
        <div className="row-card" key={i}>
          {render(row, (r) => onChange(items.map((x, j) => (j === i ? r : x))))}
          <button type="button" className="link danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="ghost" onClick={() => onChange([...items, make()])}>+ {addLabel}</button>
    </div>
  );
}

export async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Upload failed");
  return json.url;
}

export function Upload({ label, value, accept = "image/jpeg,image/png,image/webp", onChange }: { label: string; value?: string; accept?: string; onChange: (url: string) => void }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="field"><span>{label}</span>
      <input type="file" accept={accept} aria-label={label} onChange={async (e) => {
        const input = e.target;
        const f = input.files?.[0];
        if (!f) return;
        setErr(""); setBusy(true);
        try { onChange(await upload(f)); } catch (x) { setErr((x as Error).message); }
        setBusy(false); input.value = "";
      }} />
      {busy && <small>Uploading…</small>}
      {value && <div className="btn-line"><small>Added</small><button type="button" className="link danger" onClick={() => onChange("")}>Remove</button></div>}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  );
}

export type Opt = { id: string; label: string; group?: string };

// A long list of choices: a search box, and headings when the options have groups.
export function Pick({ label, value, options, onChange }: { label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase();
  const shown = options.filter((o) => !words || `${o.label} ${o.group ?? ""}`.toLowerCase().includes(words));
  const groups = [...new Set(shown.map((o) => o.group ?? ""))];
  return (
    <div className="field pick"><span>{label}</span>
      {options.length > 12 && <input className="st-search" type="search" value={q} placeholder="Search" aria-label={`Search ${label}`} onChange={(e) => setQ(e.target.value)} />}
      <div className="pick-list">
        {groups.map((g) => <div key={g}>{g && <small className="pick-group">{g}</small>}
          <div className="chips" role="radiogroup" aria-label={g || label}>
            {shown.filter((o) => (o.group ?? "") === g).map((o) => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>)}
          </div></div>)}
        {!shown.length && <small>Nothing matches that search.</small>}
      </div>
    </div>
  );
}

export const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const ICON = {
  copy: "M9 9h10v10H9zM5 15V5h10", alignL: "M4 4v16M8 8h12M8 16h7", alignC: "M12 4v16M6 8h12M8 16h8", alignR: "M20 4v16M4 8h12M9 16h7", alignT: "M4 4h16M8 8v12M16 8v7", alignM: "M4 12h16M8 6v12M16 8v8", alignB: "M4 20h16M8 4v12M16 9v7",
  spreadX: "M4 4v16M20 4v16M10 8h4v8h-4z", spreadY: "M4 4h16M4 20h16M8 10h8v4H8z", group: "M3 3h8v8H3zM13 13h8v8h-8zM11 7h3a3 3 0 0 1 3 3v3", sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", pen: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", eyeOff: "M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.8M6.6 6.6A17 17 0 0 0 2 12s3.5 6 10 6a9.4 9.4 0 0 0 4.3-1", left: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4", right: "M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4", up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", flip: "M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", open: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2", reset: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4", x: "M6 6l12 12M18 6L6 18", eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
};
// Any color: metallic foils, a free color, two-color gradients or the page colors.
export function PaintPicker({ value, onChange, natural, fallback }: { value?: Paint; onChange: (p: Paint) => void; natural?: boolean; fallback: Paint }) {
  const v = { ...fallback, ...value };
  const modes = PAINT_MODES.filter((m) => natural || m.id !== "natural");
  return (
    <div className="field paint"><span>Color</span>
      <div className="chips" role="radiogroup" aria-label="Color type">{modes.map((m) => <button key={m.id} type="button" role="radio" aria-checked={v.mode === m.id} onClick={() => onChange({ ...v, mode: m.id as Paint["mode"] })}>{m.label}</button>)}</div>
      {v.mode === "foil" && <div className="foil-grid">{PAINT_FOILS.map((f) => <button key={f.id} type="button" aria-pressed={v.foil === f.id} title={f.label} onClick={() => onChange({ ...v, foil: f.id })}><i style={{ background: f.css }} /><small>{f.label}</small></button>)}</div>}
      {v.mode === "solid" && <div className="paint-row"><input type="color" aria-label="Pick any color" value={v.color || "#b08d47"} onChange={(e) => onChange({ ...v, color: e.target.value })} /><input className="hex" aria-label="Color code" value={v.color || "#b08d47"} onChange={(e) => /^#[0-9a-fA-F]{6}$/.test(e.target.value) && onChange({ ...v, color: e.target.value })} />
        <div className="quick">{["#ffffff", "#f6efe6", "#e9d8c4", "#c9a25e", "#b08d47", "#e8c4d0", "#c9a7e8", "#8e6bbf", "#5d3f7a", "#9fb59a", "#7f9bc4", "#2f2540", "#000000"].map((c) => <button key={c} type="button" aria-label={c} style={{ background: c }} onClick={() => onChange({ ...v, color: c })} />)}</div></div>}
      {v.mode === "gradient" && <><div className="paint-row"><input type="color" aria-label="First color" value={v.color || "#b08d47"} onChange={(e) => onChange({ ...v, color: e.target.value })} /><input type="color" aria-label="Second color" value={v.color2 || "#f4e2a6"} onChange={(e) => onChange({ ...v, color2: e.target.value })} /><i className="paint-prev" style={{ background: paintCss(v, fallback) }} /></div>
        <Slider label="Direction" value={v.angle ?? 120} min={0} max={360} step={5} unit="°" onChange={(angle) => onChange({ ...v, angle })} /></>}
    </div>
  );
}

export const PART_NAMES: Record<string, string> = {
  "hero.names": "Both names", "hero.nameA": "First name", "hero.amp": "& sign", "hero.nameB": "Second name", "hero.headline": "Invitation line", "hero.subline": "Line under the names",
  "hero.date": "Date", "hero.monogram": "Monogram", "hero.motif": "Symbol", "hero.guest": "Guest name", "art.tl": "Art, top left", "art.tr": "Art, top right", "art.bl": "Art, bottom left", "art.br": "Art, bottom right", "art.all": "Decor art",
};
export const layerName = (l: Layer) => l.kind === "text" ? `Text: ${(l.text?.en || l.text?.ar || "").slice(0, 24)}` : l.kind === "ornament" ? ORNAMENTS.find((o) => o.id === l.ref)?.label ?? "Ornament" : l.kind === "shape" ? SHAPES.find((o) => o.id === l.ref)?.label ?? "Shape" : l.kind === "image" ? "Photo" : DECORS_LABEL(l.ref);
export const DECORS_LABEL = (id?: string) => DECORS.find((d) => d.id === id)?.label ?? "Flower";

export function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return <label className="field"><span>{label}: {value}{unit}</span><input className="range" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

export function OptionalColor({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  return <div className="opt-color"><label><input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} /> {label}</label>{value && <button type="button" className="link" onClick={() => onChange("")}>Reset</button>}</div>;
}

