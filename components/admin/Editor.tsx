"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Block, BlockData, Invitation, L, Lang, Languages, Layer, Paint } from "@/lib/types";
import { PAINT_FOILS, PAINT_MODES, SHAPES, TEXT_STYLES, paintCss } from "@/lib/canvas";
import { ORNAMENTS, ORNAMENT_GROUPS } from "@/lib/ornaments";
import { InlineEdit, SelectionBox, duplicate, newId, removeLayer, restack, setLayer, setMove, useArrange, type Sel } from "./Arrange";
import { isDark, BG_STYLES, BLOCK_GROUPS, BUTTON_STYLES, DECOR_FILTERS, DECOR_MOTIONS, DIVIDERS, EXTRA_ARABIC_FONTS, EXTRA_ENGLISH_FONTS, FONT_GROUPS, HEADING_STYLES, HERO_ANIMS, HERO_POSITIONS, ITEM_BLOCKS, LINK_BLOCKS, MONOGRAM_STYLES, NAME_LAYOUTS, OPENING_MARKS, PALETTE_GROUPS, TEXT_ALIGNS, TEXT_BLOCKS, BLOCKS, FOILS, PAGE_TEXTURES, DATE_STYLES, DECORS, DECOR_GROUPS, DECOR_LAYOUTS, EFFECTS, EVENTS, FONTS, FRAMES, LABELS, MOTIFS, OPENINGS, PALETTES, SCROLLS, SECTION_STYLES, TEMPLATES, TEXTURES, THEMES, decorOf, hasTwoNames, newBlock, uid } from "@/lib/catalog";
import InvitationView from "@/components/invitation/InvitationView";
import { DecorArt, decorVars } from "@/components/invitation/Decor";
import QrBox from "./QrBox";
import "./guests.css";
import "./editor.css";

type Tab = "elements" | "arrange" | "templates" | "text" | "sections" | "decor" | "colors" | "fonts" | "background" | "motion" | "share";
const el = (): L => ({ en: "", ar: "" });

function Bi({ label, value, onChange, langs, area }: { label: string; value: L | undefined; onChange: (v: L) => void; langs: Languages; area?: boolean }) {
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

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="field"><span>{label}</span>
      <div className="chips" role="radiogroup" aria-label={label}>
        {options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>)}
      </div>
    </div>
  );
}

function Rows<T>({ items, make, onChange, addLabel, render }: { items: T[]; make: () => T; onChange: (v: T[]) => void; addLabel: string; render: (row: T, set: (r: T) => void) => ReactNode }) {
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

async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Upload failed");
  return json.url;
}

function Upload({ label, value, accept = "image/jpeg,image/png,image/webp", onChange }: { label: string; value?: string; accept?: string; onChange: (url: string) => void }) {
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

type Opt = { id: string; label: string; group?: string };

// A long list of choices: a search box, and headings when the options have groups.
function Pick({ label, value, options, onChange }: { label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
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

const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const ICON = {
  copy: "M9 9h10v10H9zM5 15V5h10", left: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4", right: "M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4", up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", flip: "M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", open: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2", reset: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4", x: "M6 6l12 12M18 6L6 18", eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
};
// Any color: metallic foils, a free color, two-color gradients or the page colors.
function PaintPicker({ value, onChange, natural, fallback }: { value?: Paint; onChange: (p: Paint) => void; natural?: boolean; fallback: Paint }) {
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

const PART_NAMES: Record<string, string> = {
  "hero.names": "Both names", "hero.nameA": "First name", "hero.amp": "& sign", "hero.nameB": "Second name", "hero.headline": "Invitation line", "hero.subline": "Line under the names",
  "hero.date": "Date", "hero.monogram": "Monogram", "hero.motif": "Symbol", "hero.guest": "Guest name", "art.tl": "Art, top left", "art.tr": "Art, top right", "art.bl": "Art, bottom left", "art.br": "Art, bottom right", "art.all": "Decor art",
};
const layerName = (l: Layer) => l.kind === "text" ? `Text: ${(l.text?.en || l.text?.ar || "").slice(0, 24)}` : l.kind === "ornament" ? ORNAMENTS.find((o) => o.id === l.ref)?.label ?? "Ornament" : l.kind === "shape" ? SHAPES.find((o) => o.id === l.ref)?.label ?? "Shape" : l.kind === "image" ? "Photo" : DECORS_LABEL(l.ref);
const DECORS_LABEL = (id?: string) => DECORS.find((d) => d.id === id)?.label ?? "Flower";

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return <label className="field"><span>{label}: {value}{unit}</span><input className="range" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

function OptionalColor({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  return <div className="opt-color"><label><input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} /> {label}</label>{value && <button type="button" className="link" onClick={() => onChange("")}>Reset</button>}</div>;
}

function BlockForm({ block, langs, set, inv, setDesign, onCopy, onDelete }: { block: Block; langs: Languages; set: (b: Block) => void; inv: Invitation; setDesign: (photo: string) => void; onCopy: () => void; onDelete: () => void }) {
  const d = block.data;
  const data = (patch: Partial<BlockData>) => set({ ...block, data: { ...d, ...patch } });
  const meta = BLOCKS[block.type];
  const [err, setErr] = useState("");
  const look = (patch: NonNullable<Block["style"]>) => set({ ...block, style: { ...block.style, ...patch } });
  const named = ["people", "family", "party", "speakers", "sponsors", "vendors"].includes(block.type);
  const linked = ["stay", "transport", "parking", "registry", "tips", "activities", "speakers", "sponsors", "vendors"].includes(block.type);
  const addFiles = async (files: FileList | null, done: (urls: string[]) => void) => {
    if (!files?.length) return;
    setErr("");
    try { done(await Promise.all([...files].map(upload))); } catch (e) { setErr((e as Error).message); }
  };
  return (
    <div className="block-form">
      {meta.variants && <Choice label="Layout" value={block.variant} options={meta.variants} onChange={(variant) => set({ ...block, variant })} />}
      {!["hero", "blessing", "spacer", "line", "banner"].includes(block.type) && <Bi label="Section title" value={block.title} langs={langs} onChange={(title) => set({ ...block, title })} />}
      {block.type === "hero" && block.variant === "photo" && (
        <div className="field"><span>Photo</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => addFiles(e.target.files, ([u]) => setDesign(u))} />
          {inv.design.photo ? <small>Photo added</small> : <small>Until a photo is added, the ornament layout shows.</small>}</div>
      )}
      {block.type === "blessing" && <><Bi area label="Text" value={d.text} langs={langs} onChange={(text) => data({ text })} /><Bi label="Source" value={d.reference} langs={langs} onChange={(reference) => data({ reference })} /></>}
      {block.type === "hosts" && <><Bi area label="First family" value={d.left} langs={langs} onChange={(left) => data({ left })} /><Bi area label="Second family (optional)" value={d.right} langs={langs} onChange={(right) => data({ right })} /></>}
      {block.type === "venue" && <>
        <Bi label="Venue name" value={d.name} langs={langs} onChange={(name) => data({ name })} />
        <Bi label="Address" value={d.address} langs={langs} onChange={(address) => data({ address })} />
        <label className="field"><span>Map search (optional)</span><input value={d.mapQuery ?? ""} placeholder="Example: Phoenicia Hotel Beirut" onChange={(e) => data({ mapQuery: e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={!!d.showMap} onChange={(e) => data({ showMap: e.target.checked })} /> Show the map on the page</label>
      </>}
      {block.type === "schedule" && <Rows items={d.rows ?? []} addLabel="Add a moment" make={() => ({ time: "", title: el(), desc: el() })} onChange={(rows) => data({ rows })}
        render={(r, s) => <><label className="field"><span>Time</span><input value={r.time} placeholder="7:00 PM" onChange={(e) => s({ ...r, time: e.target.value })} /></label><Bi label="What happens" value={r.title} langs={langs} onChange={(title) => s({ ...r, title })} /><Bi label="Details (optional)" value={r.desc} langs={langs} onChange={(desc) => s({ ...r, desc })} /></>} />}
      {block.type === "dress" && <>
        <Bi area label="Description" value={d.text} langs={langs} onChange={(text) => data({ text })} />
        <div className="field"><span>Color circles</span><div className="swatch-edit">
          {(d.colors ?? []).map((c, i) => <span key={i}><input type="color" aria-label={`Color ${i + 1}`} value={c} onChange={(e) => data({ colors: (d.colors ?? []).map((x, j) => (j === i ? e.target.value : x)) })} /><button type="button" className="link danger" aria-label={`Remove color ${i + 1}`} onClick={() => data({ colors: (d.colors ?? []).filter((_, j) => j !== i) })}>×</button></span>)}
          <button type="button" className="ghost" onClick={() => data({ colors: [...(d.colors ?? []), "#c9a25e"] })}>+ Color</button>
        </div></div>
      </>}
      {block.type === "gallery" && <div className="field"><span>Photos</span>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => addFiles(e.target.files, (u) => data({ photos: [...(d.photos ?? []), ...u] }))} />
        <div className="thumbs">{(d.photos ?? []).map((p) => <button type="button" key={p} aria-label="Remove photo" onClick={() => data({ photos: (d.photos ?? []).filter((x) => x !== p) })}><img src={p} alt="" /></button>)}</div>
        {!!d.photos?.length && <small>Click a photo to remove it.</small>}
      </div>}
      {block.type === "note" && <><Bi area label="Message" value={d.text} langs={langs} onChange={(text) => data({ text })} /><Bi label="Signature" value={d.signature} langs={langs} onChange={(signature) => data({ signature })} /></>}
      {block.type === "gifts" && <>
        <Bi area label="Message" value={d.text} langs={langs} onChange={(text) => data({ text })} />
        <Rows items={d.bank ?? []} addLabel="Add bank detail" make={() => ({ label: el(), value: "" })} onChange={(bank) => data({ bank })}
          render={(r, s) => <><Bi label="Label" value={r.label} langs={langs} onChange={(label) => s({ ...r, label })} /><label className="field"><span>Value</span><input dir="ltr" value={r.value} onChange={(e) => s({ ...r, value: e.target.value })} /></label></>} />
      </>}
      {block.type === "faq" && <Rows items={d.faq ?? []} addLabel="Add a question" make={() => ({ q: el(), a: el() })} onChange={(faq) => data({ faq })}
        render={(r, s) => <><Bi label="Question" value={r.q} langs={langs} onChange={(q) => s({ ...r, q })} /><Bi area label="Answer" value={r.a} langs={langs} onChange={(a) => s({ ...r, a })} /></>} />}
      {block.type === "events" && <Rows items={d.events ?? []} addLabel="Add an event" make={() => ({ name: el(), date: "", time: "", place: el(), map: "", audience: el() })} onChange={(events) => data({ events })}
        render={(r, s) => <>
          <Bi label="Event name" value={r.name} langs={langs} onChange={(name) => s({ ...r, name })} />
          <Bi label="Who it is for (optional: Women, Men, Family)" value={r.audience} langs={langs} onChange={(audience) => s({ ...r, audience })} />
          <div className="two"><label className="field"><span>Date</span><input type="date" value={r.date} onChange={(e) => s({ ...r, date: e.target.value })} /></label><label className="field"><span>Time</span><input type="time" value={r.time} onChange={(e) => s({ ...r, time: e.target.value })} /></label></div>
          <Bi label="Place" value={r.place} langs={langs} onChange={(place) => s({ ...r, place })} />
          <label className="field"><span>Map search (optional)</span><input value={r.map} onChange={(e) => s({ ...r, map: e.target.value })} /></label>
        </>} />}
      {ITEM_BLOCKS.includes(block.type) && <Rows items={d.items ?? []} addLabel="Add an item" make={() => ({ title: el(), text: el(), url: "" })} onChange={(items) => data({ items })}
        render={(r, s) => <>
          <Bi label={named ? "Name" : "Title"} value={r.title} langs={langs} onChange={(title) => s({ ...r, title })} />
          <Bi area label={named ? "Role" : "Text"} value={r.text} langs={langs} onChange={(text) => s({ ...r, text })} />
          {linked && <label className="field"><span>Link (optional, starts with https://)</span><input dir="ltr" value={r.url} onChange={(e) => s({ ...r, url: e.target.value })} /></label>}
        </>} />}
      {TEXT_BLOCKS.includes(block.type) && <><Bi area label="Text" value={d.text} langs={langs} onChange={(text) => data({ text })} /><Bi label="Signature or source (optional)" value={d.signature} langs={langs} onChange={(signature) => data({ signature })} /></>}
      {LINK_BLOCKS.includes(block.type) && <>
        <Bi area label="Message" value={d.text} langs={langs} onChange={(text) => data({ text })} />
        <Bi label="Button text" value={d.button} langs={langs} onChange={(button) => data({ button })} />
        <label className="field"><span>Link (starts with https://)</span><input dir="ltr" value={d.url ?? ""} onChange={(e) => data({ url: e.target.value })} /></label>
      </>}
      {block.type === "social" && <Rows items={d.items ?? []} addLabel="Add a link" make={() => ({ title: el(), text: el(), url: "" })} onChange={(items) => data({ items })}
        render={(r, s) => <><Bi label="Button text" value={r.title} langs={langs} onChange={(title) => s({ ...r, title })} /><label className="field"><span>Link (starts with https://)</span><input dir="ltr" value={r.url} onChange={(e) => s({ ...r, url: e.target.value })} /></label></>} />}
      {block.type === "banner" && <><Upload label="Picture" value={d.image} onChange={(image) => data({ image })} /><Bi label="Caption (optional)" value={d.text} langs={langs} onChange={(text) => data({ text })} /></>}
      {block.type === "spacer" && <Slider label="Height" value={d.height ?? 40} min={10} max={200} step={5} unit="px" onChange={(height) => data({ height })} />}
      {block.type === "hashtag" && <Bi label="Hashtag" value={d.text} langs={langs} onChange={(text) => data({ text })} />}
      {block.type === "qr" && <><Bi label="Line under the code (optional)" value={d.text} langs={langs} onChange={(text) => data({ text })} /><small>The code opens this invitation.</small></>}
      {block.type === "audio" && <><Upload label="Voice message (MP3)" value={d.audio} accept="audio/mpeg" onChange={(audio) => data({ audio })} /><Bi area label="Message (optional)" value={d.text} langs={langs} onChange={(text) => data({ text })} /></>}
      {block.type === "pass" && <small>Guests see this on their personal link, with their name, seats, table and QR code. The shared link hides it. Set tables in the guest list.</small>}
      {block.type === "datecard" && <small>Uses the date and time from the Text panel.</small>}
      {block.type === "video" && <label className="field"><span>YouTube link</span><input dir="ltr" value={d.url ?? ""} onChange={(e) => data({ url: e.target.value })} /></label>}
      {block.type === "live" && <><label className="field"><span>Stream link (starts with https://)</span><input dir="ltr" value={d.url ?? ""} onChange={(e) => data({ url: e.target.value })} /></label><Bi label="Button text" value={d.button} langs={langs} onChange={(button) => data({ button })} /></>}
      {block.type === "contact" && <label className="field"><span>Phone with country code</span><input dir="ltr" value={d.phone ?? ""} placeholder="+961 70 000 000" onChange={(e) => data({ phone: e.target.value })} /></label>}
      {block.type === "custom" && <>
        <Bi area label="Text" value={d.text} langs={langs} onChange={(text) => data({ text })} />
        <Upload label="Image" value={d.image} onChange={(image) => data({ image })} />
        <Bi label="Button text" value={d.button} langs={langs} onChange={(button) => data({ button })} />
        <label className="field"><span>Button link (starts with https://)</span><input dir="ltr" value={d.url ?? ""} onChange={(e) => data({ url: e.target.value })} /></label>
      </>}
      {block.type === "rsvp" && <>
        <label className="field"><span>Last day to reply (optional)</span><input type="date" value={d.deadline ?? ""} onChange={(e) => data({ deadline: e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={d.askCount !== false} onChange={(e) => data({ askCount: e.target.checked })} /> Ask how many people are coming</label>
        <label className="check"><input type="checkbox" checked={d.askNote !== false} onChange={(e) => data({ askNote: e.target.checked })} /> Let guests leave a message</label>
        <label className="check"><input type="checkbox" checked={!!d.openReplies} onChange={(e) => data({ openReplies: e.target.checked })} /> Anyone with the shared link can reply</label>
        {d.openReplies && <label className="field"><span>Most people per reply on the shared link</span><input type="number" min={1} max={50} value={d.maxSeats ?? 5} onChange={(e) => data({ maxSeats: Math.min(50, Math.max(1, Number(e.target.value) || 1)) })} /></label>}
        <small>Personal links always work, with the seats you set for each guest. The buttons are not active in this preview. You can reword them in the Text panel.</small>
      </>}
      {(block.type === "countdown" || block.type === "calendar") && <small>Uses the date and time from the Text panel.</small>}
      {block.type !== "hero" && <details className="block-style"><summary>Style this section</summary>
        <OptionalColor label="Background" value={block.style?.bg} onChange={(bg) => set({ ...block, style: { ...block.style, bg } })} />
        <OptionalColor label="Text color" value={block.style?.ink} onChange={(ink) => set({ ...block, style: { ...block.style, ink } })} />
        <Upload label="Background image" value={block.style?.image} onChange={(image) => set({ ...block, style: { ...block.style, image } })} />
        <Choice label="Text alignment" value={block.style?.align ?? "center"} options={[{ id: "center", label: "Center" }, { id: "start", label: "Side" }]} onChange={(align) => set({ ...block, style: { ...block.style, align } })} />
        <Pick label="Look of this section" value={block.style?.look ?? ""} options={[{ id: "", label: "Same as the page" }, ...SECTION_STYLES]} onChange={(l) => look({ look: l })} />
        <Pick label="How it appears" value={block.style?.anim ?? ""} options={[{ id: "", label: "Same as the page" }, ...SCROLLS]} onChange={(anim) => look({ anim })} />
        <Slider label="Space inside" value={block.style?.pad || 100} min={40} max={220} step={10} unit="%" onChange={(pad) => look({ pad })} />
        <Slider label="Text size" value={block.style?.size || 100} min={80} max={140} step={5} unit="%" onChange={(size) => look({ size })} />
      </details>}
      {err && <p className="error" role="alert">{err}</p>}
      <div className="btn-line"><button type="button" className="link" onClick={onCopy}>Duplicate section</button><button type="button" className="link danger" onClick={onDelete}>Delete section</button></div>
    </div>
  );
}

const NAV: { id: Tab; label: string; icon: ReactNode }[] = [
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
  { id: "share", label: "Share", icon: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.3 11 7.4-4M8.3 13l7.4 4" /></> },
];
const TITLES: Record<Tab, string> = { elements: "Add elements", arrange: "Arrange", templates: "Templates", text: "Text and details", sections: "Sections", decor: "Decor", colors: "Colors", fonts: "Fonts", background: "Page style", motion: "Opening and motion", share: "Publish and share" };
const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const fontHref = (list: string[]) => `https://fonts.googleapis.com/css2?${list.map((f) => `family=${encodeURIComponent(f).replaceAll("%20", "+")}`).join("&")}&display=swap`;
const TEMPLATE_FONTS = fontHref([...new Set(TEMPLATES.map((t) => (FONTS.find((f) => f.id === t.font) ?? FONTS[0]).headEn))]);
// The full list is long, so it loads in parts, and only on the Fonts panel.
const ALL_FONTS = [...new Set(FONTS.flatMap((f) => [f.headEn, f.headAr]))];
const ELEMENT_FONTS = fontHref([...new Set(TEXT_STYLES.map((t) => t.font))]);
const FONT_PARTS = Array.from({ length: Math.ceil(ALL_FONTS.length / 24) }, (_, i) => fontHref(ALL_FONTS.slice(i * 24, i * 24 + 24)));
const ENGLISH_CHOICES = [...new Set([...FONTS.flatMap((f) => [f.headEn, f.bodyEn]), ...EXTRA_ENGLISH_FONTS])].sort();
const ARABIC_CHOICES = [...new Set([...FONTS.flatMap((f) => [f.headAr, f.bodyAr]), ...EXTRA_ARABIC_FONTS])].sort();
const DARK_TEXTURES = ["marble-black", "marble-noir", "charcoal", "brown-paper"];
// Choosing a template clears the fine tuning from the last one.
const FRESH = { decorFilter: undefined, decorMotion: undefined, dividerStyle: undefined, headingStyle: undefined, buttonStyle: undefined, monogramStyle: undefined, nameLayout: undefined, heroPos: undefined, textAlign: undefined, heroAnim: undefined, openingMark: undefined, nameColor: undefined, headingColor: undefined, letterSpacing: undefined, nameScale: undefined, fontEnHead: undefined, fontEnBody: undefined, fontArHead: undefined, fontArBody: undefined };

function TemplateTile({ t, active, onPick }: { t: (typeof TEMPLATES)[number]; active: boolean; onPick: () => void }) {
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

export default function Editor({ initial }: { initial: Invitation }) {
  const [inv, setInv] = useState(initial);
  const [tab, setTab] = useState<Tab>("templates");
  const [panel, setPanel] = useState(true);
  const [openBlock, setOpenBlock] = useState<string | null>(null);
  const [state, setState] = useState<"saved" | "saving" | "error">("saved");
  const [message, setMessage] = useState("");
  const [previewLang, setPreviewLang] = useState<Lang>(initial.primaryLang);
  const [replay, setReplay] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [sel, setSel] = useState<Sel>(null);
  const [target, setTarget] = useState("");
  const [parts, setParts] = useState<string[]>([]);
  const [typing, setTyping] = useState<{ el: HTMLElement; key: string } | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [zoom, setZoom] = useState(85);
  const [photo, setPhoto] = useState("");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [, setTick] = useState(0);
  const drag = useRef<number | null>(null);
  const first = useRef(true);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const past = useRef<Invitation[]>([]);
  const future = useRef<Invitation[]>([]);
  const snap = useRef(initial);
  const langs = inv.languages;

  const fit = () => { const h = stage.current?.clientHeight ?? 700; setZoom(Math.max(40, Math.min(100, Math.floor(((h - 28) / 812) * 100)))); };
  useEffect(() => { setOrigin(window.location.origin); fit(); }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setState("saving");
    const t = setTimeout(async () => {
      const res = await fetch(`/api/invitations/${inv.id}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(inv) }).catch(() => null);
      if (res?.ok) { setState("saved"); setMessage(""); }
      else { setState("error"); setMessage((await res?.json().catch(() => null))?.error ?? "Could not save. Check your connection."); }
    }, 600);
    return () => clearTimeout(t);
  }, [inv]);

  // Undo history: nearby edits, such as typing a word, count as one step.
  const commit = (v: Invitation) => {
    if (v === snap.current) return;
    past.current = [...past.current.slice(-59), snap.current];
    future.current = [];
    snap.current = v;
    setTick((n) => n + 1);
  };
  useEffect(() => { const t = setTimeout(() => commit(inv), 450); return () => clearTimeout(t); }, [inv]);
  const restore = (from: typeof past, to: typeof past) => {
    commit(inv);
    const v = from.current.at(-1);
    if (!v) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, snap.current];
    snap.current = v;
    setInv(v);
    setTick((n) => n + 1);
  };
  const undo = () => restore(past, future);
  const redo = () => restore(future, past);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).matches("input, textarea")) return;
      const k = e.key.toLowerCase();
      if (k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (k === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const patch = (p: Partial<Invitation>) => setInv((v) => ({ ...v, ...p }));
  const details = (p: Partial<Invitation["details"]>) => setInv((v) => ({ ...v, details: { ...v.details, ...p } }));
  const design = (p: Partial<Invitation["design"]>) => setInv((v) => ({ ...v, design: { ...v.design, ...p } }));
  const arrange = useArrange({ screen, inv, setInv, sel, setSel, onPick: (s) => {
    if (!s) return;
    setTab("arrange"); setPanel(true);
    const el = screen.current?.querySelector(s.kind === "ly" ? `[data-ly="${s.id}"]` : `[data-mv="${CSS.escape(s.key)}"]`);
    const b = el?.closest<HTMLElement>("[data-block]")?.dataset.block;
    if (b) setTarget(b);
  } });
  // The list of movable parts comes from the page itself, so it always matches what is shown.
  useEffect(() => {
    const t = setTimeout(() => setParts([...new Set([...(screen.current?.querySelectorAll<HTMLElement>("[data-mv]") ?? [])].map((e) => e.dataset.mv!))]), 300);
    return () => clearTimeout(t);
  }, [inv, previewLang]);
  const heroId = inv.blocks.find((b) => b.type === "hero")?.id ?? "";
  const partName = (key: string) => PART_NAMES[key] ?? (key.endsWith(".title") ? `${BLOCKS[inv.blocks.find((b) => b.id === key.split(".")[0])?.type ?? "custom"].label} title` : key);
  const blockName = (id: string) => (id === heroId ? "Main screen" : BLOCKS[inv.blocks.find((b) => b.id === id)?.type ?? "custom"].label);
  // New elements go to the middle of what is on screen, in the chosen part of the page.
  const addLayer = (l: Omit<Layer, "id" | "block" | "x" | "y">) => {
    const root = screen.current;
    let block = target && inv.blocks.some((b) => b.id === target && b.enabled) ? target : "";
    if (!block && root) {
      const r = root.getBoundingClientRect();
      const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((e) => e.closest?.("[data-block]"));
      block = (hit?.closest("[data-block]") as HTMLElement | null)?.dataset.block ?? heroId;
    }
    block ||= heroId;
    const blockEl = root?.querySelector<HTMLElement>(`[data-block="${block}"]`);
    let y = 60;
    if (root && blockEl) {
      const r = root.getBoundingClientRect(), br = blockEl.getBoundingClientRect(), unit = (blockEl.closest(".sheet")?.getBoundingClientRect().width ?? br.width) / 100;
      const mid = Math.min(Math.max(r.top + r.height / 2, br.top + 20), br.bottom - 20);
      y = Math.round((mid - br.top) / unit);
      if (!blockEl.getBoundingClientRect().height) y = 20;
    }
    const id = newId();
    setInv((v) => ({ ...v, design: { ...v.design, layers: [...(v.design.layers ?? []), { ...l, id, block, x: 50, y } as Layer] } }));
    setSel({ kind: "ly", id }); setTarget(block); setTab("arrange"); setPanel(true);
  };
  // Text presets show this invitation's own names.
  const fillNames = (t: L): L => {
    const nm = inv.details, ini = (s: string) => s.trim().charAt(0).toUpperCase();
    const both = (l: Lang, amp: string) => [nm.nameA[l] || nm.nameA.en || nm.nameA.ar, nm.nameB?.[l] || nm.nameB?.en || nm.nameB?.ar].filter(Boolean).join(amp);
    const map: Record<string, L> = {
      "Layla & Omar": { en: both("en", " & ") || t.en, ar: both("ar", " و ") || t.ar },
      "L & O": { en: [ini(nm.nameA.en), ini(nm.nameB?.en ?? "")].filter(Boolean).join(" & ") || t.en, ar: [nm.nameA.ar.trim().charAt(0), (nm.nameB?.ar ?? "").trim().charAt(0)].filter(Boolean).join(" و ") || t.ar },
    };
    return { ...(map[t.en] ?? t) };
  };
  const selLayer = sel?.kind === "ly" ? inv.design.layers?.find((l) => l.id === sel.id) : undefined;
  const selMove = sel?.kind === "mv" ? inv.design.moves?.[sel.key] ?? {} : undefined;
  const lp = (p: Partial<Layer>) => selLayer && setLayer(setInv, selLayer.id, p);
  const mp = (p: Parameters<typeof setMove>[2]) => sel?.kind === "mv" && setMove(setInv, sel.key, p);
  const turnBy = (d: number) => {
    const cur = selLayer ? selLayer.r ?? 0 : selMove?.r ?? 0;
    const r = Math.round((((cur + d) % 360) + 540) % 360 - 180);
    if (selLayer) lp({ r }); else mp({ r });
  };
  // Double-clicking a text lets you type on the page and opens its settings.
  const HERO_TEXT: Record<string, "nameA" | "nameB" | "headline" | "subline"> = { "hero.nameA": "nameA", "hero.nameB": "nameB", "hero.headline": "headline", "hero.subline": "subline" };
  const textOf = (key: string) => {
    const lang = shownLang;
    if (key.startsWith("ly:")) {
      const l = inv.design.layers?.find((x) => x.id === key.slice(3));
      if (!l || l.kind !== "text") return null;
      return { value: l.text?.[lang] ?? "", multiline: true, set: (v: string) => setInv((s) => ({ ...s, design: { ...s.design, layers: (s.design.layers ?? []).map((x) => (x.id === l.id ? { ...x, text: { ...(x.text ?? { en: "", ar: "" }), [lang]: v } } : x)) } })) };
    }
    const f = HERO_TEXT[key];
    if (f) return { value: inv.details[f]?.[lang] ?? "", multiline: f === "headline" || f === "subline", set: (v: string) => setInv((s) => ({ ...s, details: { ...s.details, [f]: { ...s.details[f], [lang]: v } } })) };
    if (key.endsWith(".title")) {
      const id = key.slice(0, -6);
      const b = inv.blocks.find((x) => x.id === id);
      if (!b) return null;
      return { value: b.title?.[lang] ?? "", multiline: false, set: (v: string) => setInv((s) => ({ ...s, blocks: s.blocks.map((x) => (x.id === id ? { ...x, title: { ...x.title, [lang]: v } } : x)) })) };
    }
    return null;
  };
  const onDouble = (e: MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const ly = t.closest<HTMLElement>("[data-ly]"), mvEl = t.closest<HTMLElement>("[data-mv]");
    const key = ly ? `ly:${ly.dataset.ly}` : mvEl?.dataset.mv ?? "";
    const target = ly ? ly.querySelector<HTMLElement>(".ly-words") : mvEl;
    if (!key || !target || !textOf(key)) return;
    e.preventDefault();
    getSelection()?.removeAllRanges();
    if (ly) { setSel({ kind: "ly", id: ly.dataset.ly! }); setTab("arrange"); }
    else if (key.endsWith(".title")) { const b = inv.blocks.find((x) => x.id === key.slice(0, -6)); setSel({ kind: "mv", key }); if (b) { setTab("sections"); setOpenBlock(b.id); } }
    else { setSel({ kind: "mv", key }); setTab("text"); }
    setPanel(true);
    setTyping({ el: target, key });
  };
  const tools = sel && <>
    <button type="button" title="Turn left 15°" onClick={() => turnBy(-15)}><Ico d={ICON.left} /></button>
    <button type="button" title="Turn right 15°" onClick={() => turnBy(15)}><Ico d={ICON.right} /></button>
    {selLayer && <button type="button" title="Duplicate (Ctrl+D)" onClick={() => setSel({ kind: "ly", id: duplicate(setInv, selLayer.id) })}><Ico d={ICON.copy} /></button>}
    {selLayer && <button type="button" title="Bring forward" onClick={() => restack(setInv, selLayer.id, "up")}><Ico d={ICON.up} /></button>}
    {selLayer && <button type="button" title="Send backward" onClick={() => restack(setInv, selLayer.id, "down")}><Ico d={ICON.down} /></button>}
    {selLayer && <button type="button" title="Flip" onClick={() => lp({ flip: !selLayer.flip })}><Ico d={ICON.flip} /></button>}
    {selLayer && <button type="button" title={selLayer.lock ? "Unlock" : "Lock"} aria-pressed={!!selLayer.lock} onClick={() => lp({ lock: !selLayer.lock })}><Ico d={selLayer.lock ? ICON.lock : ICON.open} /></button>}
    {sel.kind === "mv" && <button type="button" title="Back to its place" onClick={() => setMove(setInv, sel.key, null)}><Ico d={ICON.reset} /></button>}
    <button type="button" title={selLayer ? "Delete" : "Hide"} className="danger" onClick={() => { if (selLayer) { removeLayer(setInv, selLayer.id); setSel(null); } else if (sel.kind === "mv") setMove(setInv, sel.key, { hide: true }); }}><Ico d={selLayer ? ICON.x : ICON.eye} /></button>
  </>;
  const setBlock = (b: Block) => setInv((v) => ({ ...v, blocks: v.blocks.map((x) => (x.id === b.id ? b : x)) }));
  const move = (from: number, to: number) => setInv((v) => {
    if (to < 0 || to >= v.blocks.length) return v;
    const blocks = [...v.blocks];
    const [b] = blocks.splice(from, 1);
    blocks.splice(to, 0, b);
    return { ...v, blocks };
  });
  const go = (t: Tab) => { if (t === tab && panel) setPanel(false); else { setTab(t); setPanel(true); setSearch(""); setGroup("All"); } };
  const moved = (p: Partial<Invitation["design"]>) => { design(p); setAnimKey((k) => k + 1); };

  const select = (b: Block) => {
    if (b.type === "hero") { setTab("text"); setPanel(true); setOpenBlock(null); screen.current?.scrollTo({ top: 0, behavior: "smooth" }); return; }
    setTab("sections"); setPanel(true); setOpenBlock(b.id);
    screen.current?.querySelector(`#b-${b.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  // Clicking the page selects what was clicked, as in a design tool.
  const onCanvas = (e: MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.closest(".lang-switch, .opening, .music")) return;
    e.preventDefault();
    if (t.closest("[data-ly], [data-mv]")) return;
    const id = t.closest('[id^="b-"]')?.id.slice(2);
    if (id) { setTab("sections"); setPanel(true); setOpenBlock(id); }
    else if (t.closest(".hero")) { setTab("text"); setPanel(true); setOpenBlock(null); }
  };

  // Pictures are made from a copy that loses the page's color variables,
  // so the artwork gets its final colors for the moment of the capture.
  const capture = async (node: HTMLElement, make: () => Promise<void>) => {
    const before = zoom;
    setZoom(100);
    const page = node.closest(".inv") ?? node.querySelector(".inv");
    page?.classList.add("no-anim");
    page?.classList.remove("is-editing");
    // Files are made at the design size, so they match every screen exactly.
    if (page instanceof HTMLElement) { page.dataset.capture = "1"; page.style.setProperty("--fit", "1"); }
    setSel(null);
    // Masks from files are turned into inline data, which the picture maker can read.
    const masked = [...node.querySelectorAll<HTMLElement>(".ly-mask")].filter((m) => /url\("?\//.test(m.style.maskImage || m.style.webkitMaskImage));
    const inlined = await Promise.all(masked.map(async (m) => {
      const before = m.style.maskImage || m.style.webkitMaskImage;
      const src = before.match(/url\("?([^")]+)"?\)/)?.[1] ?? "";
      const blob = await fetch(src).then((r) => r.blob()).catch(() => null);
      const data = blob ? await new Promise<string>((ok) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.readAsDataURL(blob); }) : "";
      if (data) { m.style.maskImage = `url("${data}")`; m.style.webkitMaskImage = `url("${data}")`; }
      return { m, before };
    }));
    await new Promise((r) => setTimeout(r, 120));
    const painted = [...node.querySelectorAll<SVGElement>("svg [fill], svg [stroke]")].map((el) => ({ el, fill: el.getAttribute("fill"), stroke: el.getAttribute("stroke") }));
    painted.forEach(({ el, fill, stroke }) => {
      const css = getComputedStyle(el);
      if (fill) el.setAttribute("fill", css.fill);
      if (stroke) el.setAttribute("stroke", css.stroke);
    });
    try {
      await document.fonts.ready;
      await make();
    } catch { setPhoto("The file could not be made. Please try again."); }
    painted.forEach(({ el, fill, stroke }) => {
      if (fill) el.setAttribute("fill", fill);
      if (stroke) el.setAttribute("stroke", stroke);
    });
    page?.classList.remove("no-anim");
    page?.classList.add("is-editing");
    if (page instanceof HTMLElement) { delete page.dataset.capture; page.style.setProperty("--fit", String(Math.min(page.clientWidth || 420, 520) / 420)); }
    inlined.forEach(({ m, before }) => { m.style.maskImage = before; m.style.webkitMaskImage = before; });
    setZoom(before);
  };

  // The main screen, with its decor and fonts, saved as a picture to send.
  const savePhoto = async () => {
    const hero = screen.current?.querySelector<HTMLElement>(".hero");
    if (!hero) { setPhoto("Turn on the Main screen section first."); return; }
    setPhoto("Preparing your photo…");
    await capture(hero, async () => {
      const { toPng } = await import("html-to-image");
      const url = await toPng(hero, { pixelRatio: 3, backgroundColor: inv.design.palette.bg, cacheBust: true });
      const a = document.createElement("a");
      a.href = url; a.download = `${inv.slug}.png`; a.click();
      setPhoto("Saved to your downloads.");
    });
  };

  // "card" is the main screen on an A5 page for printing. "whole" is every section on one long page.
  const savePdf = async (kind: "card" | "whole") => {
    const node = screen.current?.querySelector<HTMLElement>(kind === "card" ? ".hero" : ".sheet");
    if (!node) { setPhoto("Turn on the Main screen section first."); return; }
    setPhoto("Preparing your PDF…");
    await capture(node, async () => {
      const { toJpeg } = await import("html-to-image");
      const { PDFDocument } = await import("pdf-lib");
      const base = { quality: 0.94, backgroundColor: inv.design.palette.bg, cacheBust: true };
      // The real page is laid out for the file, then put back as it was.
      const undo: (() => void)[] = [];
      const set = (el: HTMLElement, styles: Record<string, string>) => {
        const before = el.getAttribute("style");
        Object.entries(styles).forEach(([k, v]) => el.style.setProperty(k, v, "important"));
        undo.push(() => { if (before === null) el.removeAttribute("style"); else el.setAttribute("style", before); });
      };
      let shot: string;
      try {
        if (kind === "card") {
          const device = node.closest<HTMLElement>(".device");
          if (device) set(device, { width: "600px", "max-width": "none" });
          const h = `${Math.round(node.clientWidth * 1.4142)}px`;
          set(node, { height: h, "min-height": h });
          await new Promise((r) => setTimeout(r, 200));
          shot = await toJpeg(node, { ...base, pixelRatio: 3 });
        } else {
          node.querySelectorAll(".block").forEach((b) => b.classList.add("shown"));
          // Maps and the reply form do nothing on paper.
          const form = node.querySelector<HTMLElement>(".block-rsvp");
          const line = form?.previousElementSibling as HTMLElement | null;
          [form, line?.classList.contains("divider") ? line : null, ...node.querySelectorAll<HTMLElement>("iframe")].forEach((el) => { if (el) set(el, { display: "none" }); });
          await new Promise((r) => setTimeout(r, 900));
          shot = await toJpeg(node, { ...base, pixelRatio: Math.min(3, 14000 / node.scrollHeight) });
        }
      } finally { undo.reverse().forEach((u) => u()); }
      const doc = await PDFDocument.create();
      doc.setTitle(inv.slug);
      const picture = await doc.embedJpg(shot);
      const width = 419.53; // A5 width in points
      const height = kind === "card" ? 595.28 : (width * picture.height) / picture.width;
      doc.addPage([width, height]).drawImage(picture, { x: 0, y: 0, width, height });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([await doc.save() as BlobPart], { type: "application/pdf" }));
      a.download = `${inv.slug}${kind === "card" ? "-card" : ""}.pdf`; a.click();
      URL.revokeObjectURL(a.href);
      setPhoto("Saved to your downloads.");
    });
  };

  const event = EVENTS.find((e) => e.id === inv.eventType);
  const two = hasTwoNames(inv.eventType);
  const link = `${origin}/i/${inv.slug}`;
  const missing = [!inv.details.nameA.en.trim() && !inv.details.nameA.ar.trim() && "a name or title", !inv.details.date && "a date"].filter(Boolean);
  const currentPalette = PALETTES.find((p) => JSON.stringify(p.colors) === JSON.stringify(inv.design.palette))?.id;
  const shownLang: Lang = langs === "both" ? previewLang : langs;
  const typed = typing ? textOf(typing.key) : null;
  const dec = decorOf(inv.design);
  const c = inv.design.palette;
  const tileVars = { "--d1": c.accent2, "--d2": `color-mix(in srgb, ${c.accent2} 45%, white)`, "--d3": c.accent, "--d4": c.accent, ...decorVars(inv.design) } as CSSProperties;
  const words = search.trim().toLowerCase();
  const found = (label: string, g: string) => (group === "All" || g === group) && (!words || `${label} ${g}`.toLowerCase().includes(words));
  const palettes = PALETTES.filter((p) => found(p.label, p.group));
  const fontList = FONTS.filter((f) => found(f.label, f.group));
  const decors = DECORS.filter((d) => (group === "All" || d.group === group) && (!words || d.label.toLowerCase().includes(words) || d.group.toLowerCase().includes(words)));
  const title = [inv.details.nameA.en || inv.details.nameA.ar, inv.details.nameB.en || inv.details.nameB.ar].filter(Boolean).join(" & ") || event?.label.en || "Invitation";

  return (
    <div className="studio">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={TEMPLATE_FONTS} />
      {tab === "fonts" && FONT_PARTS.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      {(tab === "elements" || tab === "arrange") && <link rel="stylesheet" href={ELEMENT_FONTS} />}
      <header className="st-top">
        <Link href="/admin" className="st-back" aria-label="All invitations">‹ Invitations</Link>
        <div className="st-title"><strong>{title}</strong><small>{event?.label.en}</small></div>
        <div className="st-tools">
          <button type="button" onClick={undo} disabled={!past.current.length && inv === snap.current} aria-label="Undo" title="Undo (Ctrl+Z)"><Icon><path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2" transform="translate(0 -3)" /></Icon></button>
          <button type="button" onClick={redo} disabled={!future.current.length} aria-label="Redo" title="Redo (Ctrl+Y)"><Icon><path d="m15 7 5 5-5 5M20 12H9a5 5 0 0 0 0 10h2" transform="translate(0 -3)" /></Icon></button>
          <span className={`st-save ${state}`} role="status">{state === "saved" ? "Saved" : state === "saving" ? "Saving…" : "Not saved"}</span>
        </div>
        <div className="st-right">
          {langs === "both" && <div className="st-seg" role="group" aria-label="Preview language">{(["ar", "en"] as Lang[]).map((l) => <button key={l} type="button" aria-pressed={previewLang === l} onClick={() => setPreviewLang(l)}>{l === "ar" ? "عربي" : "EN"}</button>)}</div>}
          <div className="st-seg" role="group" aria-label="Preview size">
            <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>Phone</button>
            <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
          </div>
          {inv.design.opening !== "none" && <button type="button" className="st-btn" onClick={() => setReplay((r) => r + 1)}>▶ Play opening</button>}
          <button type="button" className="st-cta" onClick={() => { setTab("share"); setPanel(true); }}>{inv.status === "published" ? "Share" : "Publish"}</button>
        </div>
      </header>

      <nav className="st-rail" aria-label="Editor tools">
        {NAV.map((n) => <button key={n.id} type="button" aria-current={panel && tab === n.id ? "page" : undefined} onClick={() => go(n.id)}><Icon>{n.icon}</Icon><span>{n.label}</span></button>)}
      </nav>

      {panel && <aside className="st-panel">
        <div className="st-panel-head"><h1>{TITLES[tab]}</h1><button type="button" aria-label="Close panel" onClick={() => setPanel(false)}>×</button></div>
        {message && <p className="error" role="alert">{message}</p>}

        {tab === "elements" && <div className="stack">
          <label className="field"><span>Add to</span><select value={target || ""} onChange={(e) => setTarget(e.target.value)}>
            <option value="">The part in the middle of the screen</option>
            {inv.blocks.filter((b) => b.enabled).map((b) => <option key={b.id} value={b.id}>{blockName(b.id)}</option>)}
          </select></label>
          <input className="st-search" type="search" value={search} placeholder="Search frames, roses, lines…" aria-label="Search elements" onChange={(e) => setSearch(e.target.value)} />
          <div className="st-pills" role="group" aria-label="Element type">{["All", "Text", "Ornaments", "Flowers", "Shapes", "Photo"].map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
          {(group === "All" || group === "Text") && <div className="field"><span>Text</span><div className="el-text">
            {TEXT_STYLES.filter((t) => !words || t.label.toLowerCase().includes(words)).map((t) => <button key={t.id} type="button" onClick={() => addLayer({ kind: "text", text: fillNames(t.text), font: t.font, size: t.size, weight: t.weight, italic: t.italic, spacing: t.spacing, caps: t.caps, paint: { ...t.paint }, w: 84 })}>
              <span style={{ fontFamily: `"${t.font}", serif`, fontStyle: t.italic ? "italic" : "normal", letterSpacing: t.spacing ? `${t.spacing / 100}em` : undefined, textTransform: t.caps ? "uppercase" : "none" }}>{t.text[shownLang] || t.text.en}</span><small>{t.label}</small></button>)}
          </div></div>}
          {(group === "All" || group === "Ornaments") && ORNAMENT_GROUPS.map((g) => {
            const list = ORNAMENTS.filter((o) => o.group === g && (!words || `${o.label} ${g}`.toLowerCase().includes(words)));
            return list.length ? <div className="field" key={g}><span>{g}</span><div className="el-grid">
              {list.map((o) => <button key={o.id} type="button" title={o.label} onClick={() => addLayer({ kind: "ornament", ref: o.id, w: g === "Frames" || g === "Borders" ? 86 : g === "Corners" ? 40 : 62, paint: { mode: "foil", foil: "gold" } })}>
                <i className="el-mask" style={{ WebkitMaskImage: `url(/orn/${o.id}.webp)`, maskImage: `url(/orn/${o.id}.webp)`, background: PAINT_FOILS[0].css }} /></button>)}
            </div></div> : null;
          })}
          {(group === "All" || group === "Flowers") && <div className="field"><span>Flowers</span>
            <div className="el-grid">{DECORS.filter((d) => d.fine && (!words || `${d.label} ${d.group}`.toLowerCase().includes(words))).map((d) => <button key={d.id} type="button" title={d.label} onClick={() => addLayer({ kind: "art", ref: d.id, w: 58, paint: { mode: "natural" } })}><img src={`/art/${d.id}-mini.webp`} alt="" loading="lazy" /></button>)}</div></div>}
          {(group === "All" || group === "Shapes") && [...new Set(SHAPES.map((x) => x.group))].map((g) => {
            const list = SHAPES.filter((x) => x.group === g && (!words || `${x.label} ${g}`.toLowerCase().includes(words)));
            return list.length ? <div className="field" key={g}><span>{g}</span><div className="el-grid">
              {list.map((x) => <button key={x.id} type="button" title={x.label} onClick={() => addLayer({ kind: "shape", ref: x.id, w: g === "Lines" ? 70 : g === "Frames" ? (x.ratio > 1.5 ? 70 : 82) : g === "Circles" ? 46 : 9, paint: { mode: "foil", foil: "gold" } })}>
                <i className="el-mask" style={{ WebkitMaskImage: x.mask, maskImage: x.mask, background: PAINT_FOILS[0].css }} /></button>)}
            </div></div> : null;
          })}
          {(group === "All" || group === "Photo") && <Upload label="Your own photo or PNG" onChange={(src) => src && addLayer({ kind: "image", src, w: 60 })} />}
        </div>}

        {tab === "arrange" && <div className="stack">
          {!sel && <>
            <small>Click anything on the page to move it, or pick it here. Drag the corner to resize and the top dot to turn. Arrow keys move it a little, Delete removes it.</small>
            <div className="field"><span>On the main screen</span><ul className="part-list">
              {parts.filter((k) => k.startsWith("hero.") || k.startsWith("art.")).map((k) => <li key={k}><button type="button" onClick={() => setSel({ kind: "mv", key: k })}>{partName(k)}{inv.design.moves?.[k] && <em>{inv.design.moves[k].hide ? "hidden" : "moved"}</em>}</button></li>)}
            </ul></div>
            {inv.blocks.filter((b) => (inv.design.layers ?? []).some((l) => l.block === b.id)).map((b) => <div className="field" key={b.id}><span>Added to {blockName(b.id)}</span><ul className="part-list">
              {(inv.design.layers ?? []).filter((l) => l.block === b.id).slice().reverse().map((l) => <li key={l.id}><button type="button" onClick={() => setSel({ kind: "ly", id: l.id })}>{layerName(l)}{l.hide && <em>hidden</em>}{l.lock && <em>locked</em>}</button></li>)}
            </ul></div>)}
            {Object.keys(inv.design.moves ?? {}).length > 0 && <button type="button" className="link" onClick={() => design({ moves: {} })}>Put every part back in its place</button>}
          </>}
          {sel?.kind === "mv" && selMove && <>
            <p className="sel-name">{partName(sel.key)}</p>
            <Slider label="Across" value={selMove.x ?? 0} min={-100} max={100} step={.5} unit="" onChange={(x) => mp({ x })} />
            <Slider label="Up and down" value={selMove.y ?? 0} min={-250} max={250} step={.5} unit="" onChange={(y) => mp({ y })} />
            <Slider label="Size" value={Math.round((selMove.s ?? 1) * 100)} min={10} max={400} step={5} unit="%" onChange={(v) => mp({ s: v / 100 })} />
            <Slider label="Turn" value={selMove.r ?? 0} min={-180} max={180} unit="°" onChange={(r) => mp({ r })} />
            <Slider label="Opacity" value={Math.round((selMove.o ?? 1) * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => mp({ o: v / 100 })} />
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => mp({ hide: !selMove.hide })}>{selMove.hide ? "Show it" : "Hide it"}</button>
              <button type="button" className="ghost" onClick={() => setMove(setInv, sel.key, null)}>Back to its place</button>
            </div>
            {sel.key.startsWith("hero.name") && sel.key !== "hero.names" && <button type="button" className="link" onClick={() => setSel({ kind: "mv", key: "hero.names" })}>Select both names together</button>}
            <button type="button" className="link" onClick={() => setSel(null)}>Done</button>
          </>}
          {selLayer && <>
            <p className="sel-name">{layerName(selLayer)} <small>in {blockName(selLayer.block)}</small></p>
            {selLayer.kind === "text" && <>
              <Bi area label="Text" value={selLayer.text} langs={langs} onChange={(text) => lp({ text })} />
              <label className="field"><span>Font</span><select value={selLayer.font ?? ""} onChange={(e) => lp({ font: e.target.value })}>
                {[...new Set([...TEXT_STYLES.map((t) => t.font), ...ENGLISH_CHOICES, ...ARABIC_CHOICES])].sort().map((f) => <option key={f} value={f}>{f}</option>)}
              </select></label>
              <Slider label="Text size" value={selLayer.size ?? 6} min={1} max={40} step={.2} unit="" onChange={(size) => lp({ size })} />
              <Choice label="Weight" value={String(selLayer.weight ?? 400)} options={[{ id: "300", label: "Light" }, { id: "400", label: "Regular" }, { id: "500", label: "Medium" }, { id: "600", label: "Semi bold" }, { id: "700", label: "Bold" }]} onChange={(w) => lp({ weight: Number(w) })} />
              <div className="btn-line"><label className="check"><input type="checkbox" checked={!!selLayer.italic} onChange={(e) => lp({ italic: e.target.checked })} /> Italic</label><label className="check"><input type="checkbox" checked={!!selLayer.caps} onChange={(e) => lp({ caps: e.target.checked })} /> Capitals</label></div>
              <Slider label="Letter spacing" value={selLayer.spacing ?? 0} min={-5} max={60} unit="" onChange={(spacing) => lp({ spacing })} />
            </>}
            {selLayer.kind !== "image" && <PaintPicker value={selLayer.paint} natural={selLayer.kind === "art" || selLayer.kind === "bloom"} fallback={selLayer.kind === "text" ? { mode: "ink" } : selLayer.kind === "shape" ? { mode: "accent" } : selLayer.kind === "ornament" ? { mode: "foil", foil: "gold" } : { mode: "natural" }} onChange={(paint) => lp({ paint })} />}
            {(selLayer.kind === "art" || selLayer.kind === "bloom") && (selLayer.paint?.mode ?? "natural") === "natural" && <>
              <Slider label="Shift the colors" value={selLayer.hue ?? 0} min={-180} max={180} step={5} unit="°" onChange={(hue) => lp({ hue })} />
              <Slider label="Color strength" value={selLayer.sat ?? 100} min={0} max={200} step={5} unit="%" onChange={(sat) => lp({ sat })} />
              <Slider label="Brightness" value={selLayer.light ?? 100} min={50} max={150} step={5} unit="%" onChange={(light) => lp({ light })} />
            </>}
            {selLayer.kind === "image" && <Upload label="Replace the photo" value={selLayer.src} onChange={(src) => src && lp({ src })} />}
            <Slider label="Width" value={selLayer.w} min={1} max={200} step={.5} unit="%" onChange={(w) => lp({ w })} />
            <Slider label="Turn" value={selLayer.r ?? 0} min={-180} max={180} unit="°" onChange={(r) => lp({ r })} />
            <Slider label="Opacity" value={Math.round((selLayer.o ?? 1) * 100)} min={5} max={100} step={5} unit="%" onChange={(v) => lp({ o: v / 100 })} />
            <div className="btn-line">
              <label className="check"><input type="checkbox" checked={!!selLayer.back} onChange={(e) => lp({ back: e.target.checked })} /> Behind the text</label>
              <label className="check"><input type="checkbox" checked={!!selLayer.shadow} onChange={(e) => lp({ shadow: e.target.checked })} /> Soft shadow</label>
            </div>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => lp({ x: 50 })}>Center</button>
              <button type="button" className="ghost" onClick={() => lp({ flip: !selLayer.flip })}>Flip across</button>
              <button type="button" className="ghost" onClick={() => lp({ flipY: !selLayer.flipY })}>Flip down</button>
            </div>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => restack(setInv, selLayer.id, "front")}>To front</button>
              <button type="button" className="ghost" onClick={() => restack(setInv, selLayer.id, "back")}>To back</button>
              <button type="button" className="ghost" onClick={() => setSel({ kind: "ly", id: duplicate(setInv, selLayer.id) })}>Duplicate</button>
            </div>
            <label className="field"><span>Part of the page</span><select value={selLayer.block} onChange={(e) => lp({ block: e.target.value, y: 30 })}>{inv.blocks.filter((b) => b.enabled).map((b) => <option key={b.id} value={b.id}>{blockName(b.id)}</option>)}</select></label>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => lp({ hide: !selLayer.hide })}>{selLayer.hide ? "Show it" : "Hide it"}</button>
              <button type="button" className="ghost" onClick={() => lp({ lock: !selLayer.lock })}>{selLayer.lock ? "Unlock" : "Lock in place"}</button>
              <button type="button" className="link danger" onClick={() => { removeLayer(setInv, selLayer.id); setSel(null); }}>Delete</button>
            </div>
            <button type="button" className="link" onClick={() => setSel(null)}>Done</button>
          </>}
        </div>}

        {tab === "templates" && <div className="stack">
          <small>One click sets the colors, art, material, fonts and layout. Your text stays as it is.</small>
          <div className="tpl-grid">{TEMPLATES.map((t) => <TemplateTile key={t.id} t={t} active={dec.id === t.decor && currentPalette === t.palette} onPick={() => { const { id: _id, label: _label, palette, tone, layout, ...rest } = t; design({ ...FRESH, monogram: false, pageTexture: "none", foil: "none", ...rest, palette: { ...PALETTES.find((p) => p.id === palette)!.colors }, decorTone: tone, decorLayout: layout, decor: t.decor, decorSize: 100, decorOpacity: 100, decorColor: "", decorImage: "", theme: "botanical" }); }} />)}</div>
        </div>}

        {tab === "text" && <div className="stack">
          <Choice label="Languages on the page" value={langs} options={[{ id: "ar", label: "Arabic" }, { id: "en", label: "English" }, { id: "both", label: "Both, with a switch" }]} onChange={(languages) => patch({ languages, primaryLang: languages === "both" ? inv.primaryLang : languages })} />
          {langs === "both" && <Choice label="Guests see first" value={inv.primaryLang} options={[{ id: "ar", label: "Arabic" }, { id: "en", label: "English" }]} onChange={(primaryLang) => { patch({ primaryLang }); setPreviewLang(primaryLang); }} />}
          <Bi area label="Invitation line" value={inv.details.headline} langs={langs} onChange={(headline) => details({ headline })} />
          <Bi label={two ? "First name" : "Name or title"} value={inv.details.nameA} langs={langs} onChange={(nameA) => details({ nameA })} />
          {two && <Bi label="Second name" value={inv.details.nameB} langs={langs} onChange={(nameB) => details({ nameB })} />}
          <Bi label="Line under the names" value={inv.details.subline} langs={langs} onChange={(subline) => details({ subline })} />
          <div className="two">
            <label className="field"><span>Date</span><input type="date" value={inv.details.date} onChange={(e) => details({ date: e.target.value })} /></label>
            <label className="field"><span>Time</span><input type="time" value={inv.details.time} onChange={(e) => details({ time: e.target.value })} /></label>
          </div>
          <Choice label="Date style" value={inv.design.dateStyle ?? "lines"} options={DATE_STYLES} onChange={(dateStyle) => design({ dateStyle })} />
          {two && <Choice label="How the names sit together" value={inv.design.nameLayout ?? "stack"} options={NAME_LAYOUTS} onChange={(nameLayout) => design({ nameLayout })} />}
          <Choice label="Text position on the main screen" value={inv.design.heroPos ?? "center"} options={HERO_POSITIONS} onChange={(heroPos) => design({ heroPos })} />
          <Choice label="Text alignment" value={inv.design.textAlign ?? "center"} options={TEXT_ALIGNS} onChange={(textAlign) => design({ textAlign })} />
          <label className="check"><input type="checkbox" checked={inv.details.showHijri} onChange={(e) => details({ showHijri: e.target.checked })} /> Show the Hijri date too</label>
          {inv.details.showHijri && <><Slider label="Hijri date adjustment" value={inv.design.hijriOffset} min={-2} max={2} unit=" days" onChange={(hijriOffset) => design({ hijriOffset })} /><small>Calculated with the Umm al-Qura calendar. Local moon sighting can differ, so confirm religious dates.</small></>}
          <details className="block-style"><summary>Reword buttons and small text</summary>
            {Object.entries(LABELS).map(([k, v]) => <Bi key={k} label={v.label} value={inv.labels[k] ?? el()} langs={langs} onChange={(text) => patch({ labels: { ...inv.labels, [k]: text } })} />)}
          </details>
        </div>}

        {tab === "sections" && <div className="stack">
          <small>Click a section on the page to edit it. Drag to reorder. Empty sections stay hidden from guests.</small>
          <ul className="block-list">
            {inv.blocks.map((b, i) => (
              <li key={b.id} className={b.enabled ? "" : "off"} draggable onDragStart={() => { drag.current = i; }} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag.current !== null) move(drag.current, i); drag.current = null; }}>
                <div className="block-head">
                  <span className="grip" aria-hidden="true">⠿</span>
                  <button type="button" className="block-name" aria-expanded={openBlock === b.id} onClick={() => setOpenBlock(openBlock === b.id ? null : b.id)}>
                    <strong>{BLOCKS[b.type].label}</strong><small>{BLOCKS[b.type].hint}</small>
                  </button>
                  <button type="button" className="arrow" aria-label={`Move ${BLOCKS[b.type].label} up`} onClick={() => move(i, i - 1)}>↑</button>
                  <button type="button" className="arrow" aria-label={`Move ${BLOCKS[b.type].label} down`} onClick={() => move(i, i + 1)}>↓</button>
                  <label className="switch"><input type="checkbox" aria-label={`Show ${BLOCKS[b.type].label}`} checked={b.enabled} onChange={(e) => setBlock({ ...b, enabled: e.target.checked })} /><i /></label>
                </div>
                {openBlock === b.id && <BlockForm block={b} langs={langs} set={setBlock} inv={inv} setDesign={(photo) => design({ photo })}
                  onCopy={() => setInv((v) => { const blocks = [...v.blocks]; blocks.splice(i + 1, 0, { ...structuredClone(b), id: uid() }); return { ...v, blocks }; })}
                  onDelete={() => setInv((v) => ({ ...v, blocks: v.blocks.filter((x) => x.id !== b.id) }))} />}
              </li>
            ))}
          </ul>
          <div className="field"><span>Add a section</span>
            {BLOCK_GROUPS.map((g) => <div key={g.label}><small className="pick-group">{g.label}</small><div className="chips">
              {g.types.map((t) => <button key={t} type="button" title={BLOCKS[t].hint} onClick={() => { const b = newBlock(t); setInv((v) => ({ ...v, blocks: [...v.blocks, b] })); setOpenBlock(b.id); }}>+ {BLOCKS[t].label}</button>)}
            </div></div>)}
            <small>You can add the same section as many times as you need, such as two venues.</small></div>
        </div>}

        {tab === "decor" && <div className="stack">
          <input className="st-search" type="search" value={search} placeholder="Search roses, pearls, butterflies…" aria-label="Search decor" onChange={(e) => setSearch(e.target.value)} />
          <div className="st-pills" role="group" aria-label="Decor type">{["All", ...DECOR_GROUPS].map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
          <div className="art-grid" style={tileVars}>
            {group === "All" && !words && <button type="button" aria-pressed={dec.id === "none"} onClick={() => design({ decor: "none" })}><span className="art-none">No decor</span><small>None</small></button>}
            {decors.map((d) => <button key={d.id} type="button" aria-pressed={dec.id === d.id} onClick={() => design({ decor: d.id })}><DecorArt id={d.id} /><small>{d.label}</small></button>)}
            {!decors.length && <p className="st-empty">Nothing matches that search.</p>}
          </div>
          {(dec.id !== "none" || dec.image) && <>
            <div className="field"><span>Placement</span><div className="place-grid">
              {DECOR_LAYOUTS.map((l) => <button key={l.id} type="button" aria-pressed={dec.layout === l.id} onClick={() => design({ decorLayout: l.id })}><i className={`pl pl-${l.id}`} /><small>{l.label}</small></button>)}
            </div></div>
            <Slider label="Size" value={dec.size} min={50} max={160} step={5} unit="%" onChange={(decorSize) => design({ decorSize })} />
            <Slider label="Strength" value={dec.opacity} min={20} max={100} step={5} unit="%" onChange={(decorOpacity) => design({ decorOpacity })} />
            {!DECORS.find((x) => x.id === dec.id)?.fine && <Choice label="Decor color" value={dec.tone} options={[{ id: "palette", label: "Match my colors" }, { id: "natural", label: "Natural colors" }, { id: "custom", label: "Pick a color" }]} onChange={(decorTone) => design({ decorTone })} />}
            {dec.tone === "custom" && !DECORS.find((x) => x.id === dec.id)?.fine && <label className="opt-color"><span><input type="color" value={dec.color || "#c98aa8"} onChange={(e) => design({ decorColor: e.target.value })} /> Decor color</span></label>}
            <Pick label="Color treatment" value={inv.design.decorFilter ?? "none"} options={DECOR_FILTERS} onChange={(decorFilter) => design({ decorFilter })} />
            <Pick label="How the art moves" value={inv.design.decorMotion ?? "none"} options={DECOR_MOTIONS} onChange={(decorMotion) => moved({ decorMotion })} />
            <label className="check"><input type="checkbox" checked={inv.design.divider ?? true} onChange={(e) => design({ divider: e.target.checked })} /> Use it as a small divider between sections</label>
          </>}
          <div className="field"><span>Frame around the names</span><div className="frame-grid">
            {FRAMES.map((f) => <button key={f.id} type="button" aria-pressed={(inv.design.frame ?? "none") === f.id} onClick={() => design({ frame: f.id })}><i className={`fr fr-${f.id}`} /><small>{f.label}</small></button>)}
          </div></div>
          <Pick label="Line between sections" value={inv.design.dividerStyle ?? "art"} options={DIVIDERS} onChange={(dividerStyle) => design({ dividerStyle })} />
          <label className="check"><input type="checkbox" checked={!!inv.design.monogram} onChange={(e) => design({ monogram: e.target.checked })} /> Show a monogram with the initials above the names</label>
          {inv.design.monogram && <Choice label="Monogram style" value={inv.design.monogramStyle ?? "ring"} options={MONOGRAM_STYLES} onChange={(monogramStyle) => design({ monogramStyle })} />}
          <Choice label="Symbol above the names" value={inv.design.motif} options={MOTIFS} onChange={(motif) => design({ motif })} />
          <Upload label="Your own decor image (PNG with a clear background)" value={inv.design.decorImage} onChange={(decorImage) => design({ decorImage })} />
          <Upload label="Your own logo or symbol" value={inv.design.logo} onChange={(logo) => design({ logo })} />
        </div>}

        {tab === "colors" && <div className="stack">
          <input className="st-search" type="search" value={search} placeholder="Search lilac, blush, sage…" aria-label="Search colors" onChange={(e) => setSearch(e.target.value)} />
          <div className="st-pills" role="group" aria-label="Color family">{["All", ...PALETTE_GROUPS].map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
          <div className="pal-grid">{palettes.map((p) => <button key={p.id} type="button" aria-pressed={currentPalette === p.id} onClick={() => design({ palette: { ...p.colors } })}>
            <span className="pal-strip">{[p.colors.bg, p.colors.accent2, p.colors.accent, p.colors.ink].map((col, i) => <i key={i} style={{ background: col }} />)}</span><small>{p.label}</small></button>)}
            {!palettes.length && <p className="st-empty">Nothing matches that search.</p>}
          </div>
          <div className="field"><span>Make your own</span><div className="custom-colors">
            {([["bg", "Background"], ["surface", "Cards"], ["ink", "Text"], ["accent", "Main accent"], ["accent2", "Second accent"]] as const).map(([k, label]) => (
              <label key={k}><input type="color" value={inv.design.palette[k]} onChange={(e) => design({ palette: { ...inv.design.palette, [k]: e.target.value } })} />{label}</label>
            ))}
          </div></div>
          <OptionalColor label="Color of the names" value={inv.design.nameColor} onChange={(nameColor) => design({ nameColor })} />
          <OptionalColor label="Color of section titles" value={inv.design.headingColor} onChange={(headingColor) => design({ headingColor })} />
        </div>}

        {tab === "fonts" && <div className="stack">
          <input className="st-search" type="search" value={search} placeholder="Search fonts" aria-label="Search fonts" onChange={(e) => setSearch(e.target.value)} />
          <div className="st-pills" role="group" aria-label="Font type">{["All", ...FONT_GROUPS].map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
          <div className="font-list">{fontList.map((f) => <button key={f.id} type="button" aria-pressed={inv.design.font === f.id} onClick={() => design({ font: f.id })}>
            <span style={{ fontFamily: `"${f.headEn}", serif` }}>Layla &amp; Omar</span><span dir="rtl" lang="ar" style={{ fontFamily: `"${f.headAr}", serif` }}>ليلى و عمر</span><small>{f.label}</small></button>)}
            {!fontList.length && <p className="st-empty">Nothing matches that search.</p>}
          </div>
          <details className="block-style"><summary>Mix your own pairing</summary>
            {([["fontEnHead", "English titles", ENGLISH_CHOICES], ["fontEnBody", "English text", ENGLISH_CHOICES], ["fontArHead", "Arabic titles", ARABIC_CHOICES], ["fontArBody", "Arabic text", ARABIC_CHOICES]] as const).map(([k, label, list]) => (
              <label key={k} className="field"><span>{label}</span><select value={inv.design[k] ?? ""} onChange={(e) => design({ [k]: e.target.value || undefined })}><option value="">From the pairing above</option>{list.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
            ))}
          </details>
          <div className="two">
            <label className="field"><span>Any Google Font for headings</span><input value={inv.design.customHead} placeholder="Example: Rakkas" onChange={(e) => design({ customHead: e.target.value.replace(/[^A-Za-z0-9 ]/g, "") })} /></label>
            <label className="field"><span>Any Google Font for text</span><input value={inv.design.customBody} placeholder="Example: Lateef" onChange={(e) => design({ customBody: e.target.value.replace(/[^A-Za-z0-9 ]/g, "") })} /></label>
          </div>
          <Slider label="Text size" value={inv.design.fontScale} min={80} max={130} step={5} unit="%" onChange={(fontScale) => design({ fontScale })} />
          <Slider label="Size of the names" value={inv.design.nameScale || 100} min={70} max={150} step={5} unit="%" onChange={(nameScale) => design({ nameScale })} />
          <Slider label="Letter spacing (English)" value={inv.design.letterSpacing ?? 0} min={0} max={30} unit="" onChange={(letterSpacing) => design({ letterSpacing })} />
          <Choice label="Arabic numbers" value={inv.design.digits} options={[{ id: "arabic", label: "٠١٢٣" }, { id: "western", label: "0123" }]} onChange={(digits) => design({ digits })} />
        </div>}

        {tab === "background" && <div className="stack">
          <div className="field"><span>Real material behind the page</span><div className="tex-grid">
            {PAGE_TEXTURES.map((t) => <button key={t.id} type="button" aria-pressed={(inv.design.pageTexture ?? "none") === t.id} onClick={() => design({ pageTexture: t.id })}>
              <i style={t.id === "none" ? undefined : { backgroundImage: `url(/textures/${t.id}.jpg)`, backgroundColor: c.bg, backgroundBlendMode: t.tint ? "multiply" : "normal" }} /><small>{t.label}</small></button>)}
          </div></div>
          {DARK_TEXTURES.includes(inv.design.pageTexture ?? "") && !isDark(c.bg) && <p className="warn">This material is dark. Choose a dark color set in Colors so the text stays readable.</p>}
          <Pick label="Metallic foil on names and titles" value={inv.design.foil ?? "none"} options={FOILS} onChange={(foil) => design({ foil })} />
          <Pick label="Background" value={inv.design.bgStyle ?? "flat"} options={BG_STYLES} onChange={(bgStyle) => design({ bgStyle })} />
          <Pick label="Section look" value={inv.design.sectionStyle ?? "plain"} options={SECTION_STYLES} onChange={(sectionStyle) => design({ sectionStyle })} />
          <Pick label="Section titles" value={inv.design.headingStyle ?? "plain"} options={HEADING_STYLES} onChange={(headingStyle) => design({ headingStyle })} />
          <Pick label="Buttons" value={inv.design.buttonStyle ?? "auto"} options={BUTTON_STYLES} onChange={(buttonStyle) => design({ buttonStyle })} />
          <Choice label="Paper texture" value={inv.design.texture} options={TEXTURES} onChange={(texture) => design({ texture })} />
          <Choice label="Base style" value={inv.design.theme} options={THEMES} onChange={(theme) => design({ theme })} />
          <Slider label="Corner roundness" value={inv.design.radius} min={0} max={28} unit="px" onChange={(radius) => design({ radius })} />
          <Slider label="Space between sections" value={inv.design.spacing} min={60} max={180} step={10} unit="%" onChange={(spacing) => design({ spacing })} />
          <Upload label="Your own page background" value={inv.design.bgImage} onChange={(bgImage) => design({ bgImage })} />
          <details className="block-style"><summary>Advanced: custom CSS</summary><textarea dir="ltr" rows={7} aria-label="Custom CSS" spellCheck={false} value={inv.design.customCss} placeholder=".hero h1 { color: gold; }" onChange={(e) => design({ customCss: e.target.value })} /></details>
        </div>}

        {tab === "motion" && <div className="stack">
          <Pick label="Opening animation" value={inv.design.opening} options={OPENINGS} onChange={(opening) => { design({ opening }); setReplay((r) => r + 1); }} />
          {inv.design.opening !== "none" && <>
            <Choice label="In the middle of the opening" value={inv.design.openingMark ?? "auto"} options={OPENING_MARKS} onChange={(openingMark) => { design({ openingMark }); setReplay((r) => r + 1); }} />
            <Upload label="Your own opening artwork" value={inv.design.openingImage} onChange={(openingImage) => design({ openingImage })} />
          </>}
          <Slider label="Length of animations" value={inv.design.motionSpeed || 100} min={50} max={200} step={10} unit="%" onChange={(motionSpeed) => design({ motionSpeed })} />
          <Pick label="How the main screen arrives" value={inv.design.heroAnim ?? "none"} options={HERO_ANIMS} onChange={(heroAnim) => moved({ heroAnim })} />
          <Pick label="Moving effect" value={inv.design.effect} options={EFFECTS} onChange={(effect) => design({ effect })} />
          {inv.design.effect !== "none" && <>
            <Slider label="How many" value={inv.design.effectAmount || 16} min={4} max={60} step={2} unit="" onChange={(effectAmount) => design({ effectAmount })} />
            <Slider label="Speed" value={inv.design.effectSpeed || 100} min={40} max={200} step={10} unit="%" onChange={(effectSpeed) => design({ effectSpeed })} />
            <OptionalColor label="Effect color" value={inv.design.effectColor} onChange={(effectColor) => design({ effectColor })} />
          </>}
          <Pick label="How sections appear on scroll" value={inv.design.scroll} options={SCROLLS} onChange={(scroll) => moved({ scroll })} />
          <Upload label="Music (MP3)" value={inv.design.music} accept="audio/mpeg" onChange={(music) => design({ music })} />
          {inv.design.music && <small>Music starts when guests tap the opening. Without an opening, guests press the music button. Use music you have the rights to.</small>}
        </div>}

        {tab === "share" && <div className="stack">
          <div className="field"><span>Photo invitation</span><small>Saves the main screen as a high quality picture, in the language shown in the preview, ready to send on WhatsApp or Instagram.</small>
            <button type="button" className="primary" onClick={savePhoto}>Save as photo</button></div>
          <div className="field"><span>PDF</span><small>The card is an A5 page for printing. The whole invitation is every section on one long page, without the map and reply form.</small>
            <div className="btn-line"><button type="button" className="ghost" onClick={() => savePdf("card")}>Card for printing</button><button type="button" className="ghost" onClick={() => savePdf("whole")}>Whole invitation</button></div>
            {photo && <small role="status">{photo}</small>}</div>
          <div className="field"><span>Guests</span><small>Add guests, send each one a personal link and follow their replies.</small>
            <Link className="ghost" href={`/admin/${inv.id}/guests`}>Open guest list</Link></div>
          <label className="field"><span>Link name</span><div className="slug"><span dir="ltr">/i/</span><input dir="ltr" value={inv.slug} onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") })} /></div></label>
          {inv.status === "draft"
            ? <>{missing.length > 0 && <p className="warn">Add {missing.join(" and ")} before publishing.</p>}<button type="button" className="primary" disabled={missing.length > 0} onClick={() => patch({ status: "published" })}>Publish invitation</button></>
            : <>
              <div className="link-box"><code dir="ltr">{link}</code><button type="button" className="ghost" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy link"}</button></div>
              <div className="btn-line"><a className="ghost" href={link} target="_blank" rel="noreferrer">Open page</a><a className="ghost" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(link)}`}>Send on WhatsApp</a></div>
              {origin.includes("localhost") && <p className="warn">This link only works on this computer until the site is online.</p>}
              <div className="field"><span>QR code for this link</span><QrBox link={link} file={inv.slug} /></div>
              <button type="button" className="link danger" onClick={() => patch({ status: "draft" })}>Unpublish</button>
            </>}
        </div>}
      </aside>}

      <section className="st-stage" aria-label="Live preview">
        <div className="st-canvas" ref={(n) => { stage.current = n; canvas.current = n; }}>
          <div className={`device ${device}`} style={{ zoom: zoom / 100 }}>
            {openBlock && tab === "sections" && <style>{`#b-${openBlock} { outline: 2px solid #8b5cf6; outline-offset: -2px; }`}</style>}
            <div className="phone-scroll" ref={screen} onPointerDownCapture={arrange.onPointerDown} onClickCapture={onCanvas} onDoubleClickCapture={onDouble}><InvitationView key={`${shownLang}-${animKey}`} inv={inv} initialLang={shownLang} preview replayKey={replay} /></div>
          </div>
          {typing && typed && <InlineEdit key={typing.key} canvas={canvas} el={typing.el} value={typed.value} rtl={shownLang === "ar"} multiline={typed.multiline} onChange={typed.set} onDone={() => setTyping(null)} />}
          {!typing && (tab === "arrange" || sel) ? <SelectionBox screen={screen} canvas={canvas} sel={sel} start={arrange.start} guide={arrange.guide} tools={tools} /> : null}
        </div>
        <footer className="st-foot">
          <div className="st-strip" role="group" aria-label="Jump to a section">
            {inv.blocks.filter((b) => b.enabled).map((b) => <button key={b.id} type="button" aria-pressed={openBlock === b.id} onClick={() => select(b)}>{BLOCKS[b.type].label}</button>)}
          </div>
          <div className="st-zoom">
            <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(40, z - 10))}>−</button>
            <input type="range" min={40} max={150} step={5} value={zoom} aria-label="Zoom" onChange={(e) => setZoom(Number(e.target.value))} />
            <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(150, z + 10))}>+</button>
            <button type="button" className="st-fit" onClick={fit}>{zoom}%</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
