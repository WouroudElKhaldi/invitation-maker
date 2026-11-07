"use client";
// The settings form for one section of the page.
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Block, BlockData, Invitation, L, Lang, Languages, Layer, Paint } from "@/lib/types";
import { PAINT_FOILS, PAINT_MODES, SHAPES, TEXT_STYLES, paintCss } from "@/lib/canvas";
import { ORNAMENTS, ORNAMENT_GROUPS } from "@/lib/ornaments";
import { isDark, BG_STYLES, BLOCK_GROUPS, BUTTON_STYLES, DECOR_FILTERS, DECOR_MOTIONS, DIVIDERS, EXTRA_ARABIC_FONTS, EXTRA_ENGLISH_FONTS, FONT_GROUPS, HEADING_STYLES, HERO_ANIMS, HERO_POSITIONS, ITEM_BLOCKS, LINK_BLOCKS, MONOGRAM_STYLES, NAME_LAYOUTS, OPENING_MARKS, PALETTE_GROUPS, TEXT_ALIGNS, TEXT_BLOCKS, BLOCKS, FOILS, PAGE_TEXTURES, DATE_STYLES, DECORS, DECOR_GROUPS, DECOR_LAYOUTS, EFFECTS, EVENTS, FONTS, FRAMES, LABELS, MOTIFS, OPENINGS, PALETTES, SCROLLS, SECTION_STYLES, TEMPLATES, TEXTURES, THEMES, decorOf, hasTwoNames, newBlock, uid } from "@/lib/catalog";
import { DecorArt, decorVars } from "@/components/invitation/Decor";
import { Bi, Choice, Rows, Upload, Pick, Slider, OptionalColor, el, upload } from "./fields";
import QrBox from "../QrBox";

export function BlockForm({ block, langs, set, inv, setDesign, onCopy, onDelete }: { block: Block; langs: Languages; set: (b: Block) => void; inv: Invitation; setDesign: (photo: string) => void; onCopy: () => void; onDelete: () => void }) {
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

