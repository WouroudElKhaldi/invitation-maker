"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Block, BlockData, Invitation, L, Lang, Languages, Layer, Paint } from "@/lib/types";
import { PAINT_FOILS, PAINT_MODES, SHAPES, TEXT_STYLES, paintCss } from "@/lib/canvas";
import { ORNAMENTS, ORNAMENT_GROUPS } from "@/lib/ornaments";
import { InlineEdit, SelectionBox, align, findEl, copyStyle, duplicate, duplicateMany, groupLayers, hasStyle, moveBefore, newId, pasteStyle, readMove, readPos, removeLayer, removeLayers, restack, same, setLayer, setMove, setPos, useArrange, type Item, type Sel } from "./Arrange";
import { isDark, BG_STYLES, BLOCK_GROUPS, BUTTON_STYLES, DECOR_FILTERS, DECOR_MOTIONS, DIVIDERS, EXTRA_ARABIC_FONTS, EXTRA_ENGLISH_FONTS, FONT_GROUPS, HEADING_STYLES, HERO_ANIMS, HERO_POSITIONS, ITEM_BLOCKS, LINK_BLOCKS, MONOGRAM_STYLES, NAME_LAYOUTS, OPENING_MARKS, PALETTE_GROUPS, TEXT_ALIGNS, TEXT_BLOCKS, BLOCKS, FOILS, PAGE_TEXTURES, DATE_STYLES, DECORS, DECOR_GROUPS, DECOR_LAYOUTS, EFFECTS, EVENTS, FONTS, FRAMES, LABELS, MOTIFS, OPENINGS, PALETTES, SCROLLS, SECTION_STYLES, TEMPLATES, TEXTURES, THEMES, decorOf, hasTwoNames, newBlock, uid } from "@/lib/catalog";
import InvitationView from "@/components/invitation/InvitationView";
import { DecorArt, decorVars } from "@/components/invitation/Decor";
import QrBox from "./QrBox";
import "./guests.css";
import "./editor.css";

import { Bi, Choice, Upload, Pick, Slider, OptionalColor, PaintPicker, Ico, ICON, PART_NAMES, layerName, el } from "./editor/fields";
import { BlockForm } from "./editor/BlockForm";
import { download, onBackdrop, printPdf, toBlob } from "./editor/compose";
import { SETS, type SetPart } from "@/lib/library";
import type { MyElement } from "@/lib/myLibrary";
import type { Version } from "@/lib/versions";
import { differences } from "./editor/differences";
import { NAV, TITLES, Icon, TEMPLATE_FONTS, ELEMENT_FONTS, FONT_PARTS, ENGLISH_CHOICES, ARABIC_CHOICES, DARK_TEXTURES, FRESH, TemplateTile, type Tab } from "./editor/menus";

export default function Editor({ initial }: { initial: Invitation }) {
  const [inv, setInv] = useState(initial);
  const [tab, setTab] = useState<Tab>("templates");
  const [panel, setPanel] = useState(true);
  // On a phone the panel is a sheet over the bottom of the screen: half height or tall.
  const [tall, setTall] = useState(false);
  const [phone, setPhone] = useState(false);
  const [openBlock, setOpenBlock] = useState<string | null>(null);
  const [state, setState] = useState<"saved" | "saving" | "error">("saved");
  const [message, setMessage] = useState("");
  const [previewLang, setPreviewLang] = useState<Lang>(initial.primaryLang);
  const [replay, setReplay] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [sels, setSels] = useState<Item[]>([]);
  const sel: Sel = sels.at(-1) ?? null;
  const setSel = (s: Sel) => setSels(s ? [s] : []);
  const [help, setHelp] = useState(false);
  const [flash, setFlash] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [target, setTarget] = useState("");
  const [parts, setParts] = useState<string[]>([]);
  const [typing, setTyping] = useState<{ el: HTMLElement; key: string } | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [zoom, setZoom] = useState(85);
  const [photo, setPhoto] = useState("");
  // The picture WhatsApp and others show with the link; "v" changes when a new one is stored.
  const [og, setOg] = useState<{ v?: number; busy?: boolean }>({});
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
  useEffect(() => {
    setOrigin(window.location.origin); fit();
    // Phones start on the invitation itself, with the tools in the bar at the bottom.
    const mq = window.matchMedia("(max-width: 760px)");
    if (mq.matches) { setPanel(false); setDevice("phone"); }
    setPhone(mq.matches);
    const change = () => setPhone(mq.matches);
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);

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
  // On the Arabic page with separate positions on, moves go to the Arabic copy.
  const arMode = (inv.languages === "both" ? previewLang : inv.languages) === "ar";
  const say = (m: string) => { setFlash(m); setTimeout(() => setFlash(""), 1600); };
  const arrange = useArrange({ screen, inv, setInv, sels, setSels, ar: arMode, onKey: (k) => { if (k === "help") setHelp((h) => !h); else say(k === "copied" ? "Copied. Ctrl+V pastes." : "Style copied. Ctrl+Alt+V pastes it."); }, onPick: (s) => {
    if (!phone || panel) { setTab("arrange"); setPanel(true); }
    const el = screen.current?.querySelector(s.kind === "ly" ? `[data-ly="${s.id}"]` : `[data-mv="${CSS.escape(s.key)}"]`);
    const b = el?.closest<HTMLElement>("[data-block]")?.dataset.block;
    if (b) setTarget(b);
  } });
  useEffect(() => {
    const els = sels.map((s) => findEl(screen.current, s)).filter((x): x is HTMLElement => !!x);
    els.forEach((x) => x.setAttribute("data-picked", ""));
    return () => els.forEach((x) => x.removeAttribute("data-picked"));
  });
  const selKey = sels.map((s) => (s.kind === "ly" ? s.id : s.key)).join(",");
  useEffect(() => {
    if (!phone || !panel || !sels.length) return;
    const id = window.setTimeout(() => {
      const sc = screen.current, el = sels.map((s) => findEl(sc, s)).find(Boolean);
      if (!sc || !el) return;
      const a = sc.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.top < a.top + 60 || r.bottom > a.bottom - 20) sc.scrollBy({ top: r.top + r.height / 2 - (a.top + a.height / 2), behavior: "smooth" });
    }, 80);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, panel, tall, selKey]);
  // The list of movable parts comes from the page itself, so it always matches what is shown.
  useEffect(() => {
    const t = setTimeout(() => setParts([...new Set([...(screen.current?.querySelectorAll<HTMLElement>("[data-mv]") ?? [])].map((e) => e.dataset.mv!))]), 300);
    return () => clearTimeout(t);
  }, [inv, previewLang]);
  const heroId = inv.blocks.find((b) => b.type === "hero")?.id ?? "";
  const partName = (key: string) => PART_NAMES[key] ?? (key.endsWith(".title") ? `${BLOCKS[inv.blocks.find((b) => b.id === key.split(".")[0])?.type ?? "custom"].label} title` : key);
  const blockName = (id: string) => (id === heroId ? "Main screen" : BLOCKS[inv.blocks.find((b) => b.id === id)?.type ?? "custom"].label);
  // New elements go to the middle of what is on screen, in the chosen part of the page.
  const addLayer = (l: Omit<Layer, "id" | "block" | "x" | "y">) => addSet([{ ...l, dx: 0, dy: 0 }]);
  // Adds one element, or several placed together and grouped (sets and "My elements").
  const addSet = (parts: SetPart[]) => {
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
    const group = parts.length > 1 ? newId() : undefined;
    const made = parts.map(({ dx, dy, ...l }) => ({ ...structuredClone(l), ...(l.text ? { text: fillNames(l.text) } : {}), id: newId(), block, x: Math.round((50 + dx) * 100) / 100, y: Math.round((y + dy) * 100) / 100, group }) as Layer);
    setInv((v) => ({ ...v, design: { ...v.design, layers: [...(v.design.layers ?? []), ...made] } }));
    setSels(made.map((m) => ({ kind: "ly", id: m.id }))); setTarget(block); setTab("arrange"); setPanel(true);
  };

  // Versions: named copies of the invitation to go back to or compare with.
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [comparing, setComparing] = useState<Version | null>(null);
  const saveState = useRef(state);
  saveState.current = state;
  useEffect(() => {
    if (tab !== "versions" || versions) return;
    fetch(`/api/invitations/${inv.id}/versions`).then((r) => (r.ok ? r.json() : [])).then(setVersions).catch(() => setVersions([]));
  }, [tab, versions, inv.id]);
  const saveVersion = async (name: string) => {
    // A version copies the invitation as saved, so the latest edits are saved first.
    for (let i = 0; i < 40 && saveState.current !== "saved"; i++) await new Promise((r) => setTimeout(r, 250));
    if (saveState.current !== "saved") { say("Wait until it says Saved, then try again."); return null; }
    let thumb = "";
    const hero = screen.current?.querySelector<HTMLElement>(".hero");
    if (hero) await capture(hero, async () => {
      const { toJpeg } = await import("html-to-image");
      thumb = await toJpeg(hero, { pixelRatio: .4, quality: .8, backgroundColor: inv.design.palette.bg, cacheBust: true });
    });
    const r = await fetch(`/api/invitations/${inv.id}/versions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, thumb: thumb.length < 150_000 ? thumb : "" }) });
    const v = await r.json().catch(() => ({}));
    if (!r.ok) { say(v.error || "The version could not be saved."); return null; }
    setVersions((all) => [v, ...(all ?? [])]);
    return v as Version;
  };
  const restoreVersion = async (v: Version) => {
    if (!window.confirm(`Go back to "${v.name}"? The invitation as it is now is saved as a version first.`)) return;
    if (!(await saveVersion(`Before going back to ${v.name}`.slice(0, 60)))) return;
    setInv((cur) => ({ ...cur, ...structuredClone(v.snap) }));
    setSels([]); setComparing(null);
    say(`Back to "${v.name}". Undo brings the newer one back.`);
  };
  const removeVersion = async (v: Version) => {
    if (!window.confirm(`Delete the version "${v.name}"?`)) return;
    await fetch(`/api/invitations/${inv.id}/versions?v=${v.id}`, { method: "DELETE" });
    setVersions((all) => (all ?? []).filter((x) => x.id !== v.id));
  };
  // The two pages in the comparison scroll together.
  const syncing = useRef(false);
  const syncScroll = (from: HTMLDivElement) => {
    if (syncing.current) { syncing.current = false; return; }
    const other = from.closest(".vc-panes")?.querySelectorAll<HTMLDivElement>(".vc-scroll");
    other?.forEach((o) => {
      if (o === from) return;
      syncing.current = true;
      o.scrollTop = (from.scrollTop / Math.max(1, from.scrollHeight - from.clientHeight)) * (o.scrollHeight - o.clientHeight);
    });
  };

  // My elements: saved from a selection, kept on the server for every invitation.
  const [mine, setMine] = useState<MyElement[] | null>(null);
  const [naming, setNaming] = useState<string | null>(null);
  useEffect(() => {
    if (tab !== "elements" || mine) return;
    fetch("/api/library").then((r) => (r.ok ? r.json() : [])).then(setMine).catch(() => setMine([]));
  }, [tab, mine]);
  const saveMine = async (name: string) => {
    const list = sels.flatMap((s) => (s.kind === "ly" ? (inv.design.layers ?? []).filter((l) => l.id === s.id) : []));
    if (!list.length) return;
    const xs = list.map((l) => l.x), ys = list.map((l) => l.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const parts = list.map(({ id: _id, block: _block, x, y, group: _group, lock: _lock, hide: _hide, ar: _ar, ...rest }) => ({ ...rest, dx: Math.round((x - cx) * 100) / 100, dy: Math.round((y - cy) * 100) / 100 }));
    // A small picture: the part of the page around the selection.
    let thumb = "";
    const ids = list.map((l) => l.id);
    const blockEl = screen.current?.querySelector<HTMLElement>(`[data-block="${list[0].block}"]`);
    if (blockEl) await capture(blockEl, async () => {
      const br = blockEl.getBoundingClientRect();
      const rs = ids.map((id) => screen.current?.querySelector(`[data-ly="${id}"]`)?.getBoundingClientRect()).filter((r): r is DOMRect => !!r);
      if (!rs.length) return;
      const u = { l: Math.min(...rs.map((r) => r.left)) - 6, t: Math.min(...rs.map((r) => r.top)) - 6, r: Math.max(...rs.map((r) => r.right)) + 6, b: Math.max(...rs.map((r) => r.bottom)) + 6 };
      const { toCanvas } = await import("html-to-image");
      const shot = await toCanvas(blockEl, { pixelRatio: 1, backgroundColor: inv.design.palette.bg, cacheBust: true });
      const k = shot.width / br.width, w = (u.r - u.l) * k, h = (u.b - u.t) * k, fit = Math.min(1, 180 / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * fit)); c.height = Math.max(1, Math.round(h * fit));
      c.getContext("2d")!.drawImage(shot, (u.l - br.left) * k, (u.t - br.top) * k, w, h, 0, 0, c.width, c.height);
      thumb = c.toDataURL("image/png");
    });
    const r = await fetch("/api/library", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, thumb: thumb.length < 200_000 ? thumb : "", parts }) });
    const saved = await r.json().catch(() => ({}));
    if (!r.ok) { say(saved.error || "It could not be saved."); return; }
    setMine((m) => [saved, ...(m ?? [])]);
    setNaming(null);
    say("Saved in Elements, under Mine.");
  };
  const removeMineItem = async (id: string) => {
    if (!window.confirm("Remove this element from My elements? Invitations that use it keep it.")) return;
    await fetch(`/api/library?id=${id}`, { method: "DELETE" });
    setMine((m) => (m ?? []).filter((e) => e.id !== id));
  };
  const saveMineForm = <form className="mine-form" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("name") ?? "").trim(); if (v) void saveMine(v); }}>
    <input name="name" autoFocus maxLength={60} placeholder="Name, e.g. Lilac seal" aria-label="Name of the element" defaultValue={naming ?? ""} />
    <button type="submit" className="primary">Save</button><button type="button" className="link" onClick={() => setNaming(null)}>Cancel</button>
  </form>;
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
  const many = sels.length > 1;
  const selLayers = sels.flatMap((s) => (s.kind === "ly" ? (inv.design.layers ?? []).filter((l) => l.id === s.id) : []));
  const selLayer = sel?.kind === "ly" ? inv.design.layers?.find((l) => l.id === sel.id) : undefined;
  const selPos = selLayer && readPos(inv, selLayer, arMode);
  const selMove = sel?.kind === "mv" ? readMove(inv, sel.key, arMode) : undefined;
  const lp = (p: Partial<Layer>) => selLayer && setLayer(setInv, selLayer.id, p);
  const lpos = (p: { x?: number; y?: number; w?: number; r?: number }) => selLayer && setPos(setInv, selLayer.id, p, arMode);
  const mp = (p: Parameters<typeof setMove>[2]) => sel?.kind === "mv" && setMove(setInv, sel.key, p, arMode);
  const lineUp = (how: Parameters<typeof align>[4]) => align(screen.current, inv, setInv, sels, how, arMode);
  const turnBy = (d: number) => {
    const cur = selPos ? selPos.r ?? 0 : selMove?.r ?? 0;
    const r = Math.round((((cur + d) % 360) + 540) % 360 - 180);
    if (selLayer) lpos({ r }); else mp({ r });
  };
  const selectToggle = (it: Item, add: boolean) => setSels(add ? (sels.some((s) => same(s, it)) ? sels.filter((s) => !same(s, it)) : [...sels, it]) : [it]);
  const ALIGN: [Parameters<typeof align>[4], string, string][] = [["left", "Line up left", ICON.alignL], ["center", "Center across", ICON.alignC], ["right", "Line up right", ICON.alignR], ["top", "Line up top", ICON.alignT], ["middle", "Center up and down", ICON.alignM], ["bottom", "Line up bottom", ICON.alignB]];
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
    if (key.startsWith("ed:")) {
      // Any text in a section, by its place in the section data, such as "rows.2.title".
      const [id, path] = key.slice(3).split("|");
      const b = inv.blocks.find((x) => x.id === id);
      const parts = path.split(".");
      let cur: unknown = b?.data;
      for (const p of parts) cur = (cur as Record<string, unknown> | undefined)?.[p];
      const val = cur as L | undefined;
      if (!b || !val || typeof val !== "object") return null;
      const single = ["name", "title", "q", "audience", "label", "left", "right", "signature", "reference"].includes(parts.at(-1)!);
      return { value: val[lang] ?? "", multiline: !single, set: (v: string) => setInv((st) => ({ ...st, blocks: st.blocks.map((x) => {
        if (x.id !== id) return x;
        const data = structuredClone(x.data) as Record<string, unknown>;
        let at = data;
        parts.slice(0, -1).forEach((p) => { at = at[p] as Record<string, unknown>; });
        at[parts.at(-1)!] = { ...(at[parts.at(-1)!] as L), [lang]: v };
        return { ...x, data: data as BlockData };
      }) })) };
    }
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
    const ed = !t.closest("[data-ly]") ? t.closest<HTMLElement>("[data-edit]") : null;
    if (ed && textOf(`ed:${ed.dataset.edit}`)) {
      e.preventDefault();
      getSelection()?.removeAllRanges();
      const b = inv.blocks.find((x) => x.id === ed.dataset.edit!.split("|")[0]);
      setSel(null);
      if (b) { setTab("sections"); setOpenBlock(b.id); }
      setPanel(true);
      setTyping({ el: ed, key: `ed:${ed.dataset.edit}` });
      return;
    }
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
  const tools = sel && (many ? <>
    {ALIGN.map(([how, title, d]) => <button key={how} type="button" title={title} onClick={() => lineUp(how)}><Ico d={d} /></button>)}
    {sels.length > 2 && <button type="button" title="Equal space across" onClick={() => lineUp("spread-x")}><Ico d={ICON.spreadX} /></button>}
    {phone && <button type="button" title="Settings" onClick={() => { setTab("arrange"); setPanel(true); }}><Ico d={ICON.sliders} /></button>}
    {sels.length > 2 && <button type="button" title="Equal space up and down" onClick={() => lineUp("spread-y")}><Ico d={ICON.spreadY} /></button>}
    {selLayers.length > 1 && <button type="button" title={selLayers.every((l) => l.group && l.group === selLayers[0].group) ? "Ungroup (Ctrl+Shift+G)" : "Group (Ctrl+G)"} onClick={() => groupLayers(setInv, selLayers.map((l) => l.id), !selLayers.every((l) => l.group && l.group === selLayers[0].group))}><Ico d={ICON.group} /></button>}
    <button type="button" title="Delete or hide all" className="danger" onClick={() => { removeLayers(setInv, selLayers.map((l) => l.id)); sels.forEach((s) => s.kind === "mv" && setMove(setInv, s.key, { hide: true }, arMode)); setSels([]); }}><Ico d={ICON.x} /></button>
  </> : <>
    <button type="button" title="Turn left 15°" onClick={() => turnBy(-15)}><Ico d={ICON.left} /></button>
    <button type="button" title="Turn right 15°" onClick={() => turnBy(15)}><Ico d={ICON.right} /></button>
    {selLayer && <button type="button" title="Duplicate (Ctrl+D)" onClick={() => setSel({ kind: "ly", id: duplicate(setInv, selLayer.id) })}><Ico d={ICON.copy} /></button>}
    {selLayer && <button type="button" title="Bring forward" onClick={() => restack(setInv, selLayer.id, "up")}><Ico d={ICON.up} /></button>}
    {selLayer && <button type="button" title="Send backward" onClick={() => restack(setInv, selLayer.id, "down")}><Ico d={ICON.down} /></button>}
    {selLayer && <button type="button" title="Flip" onClick={() => lp({ flip: !selLayer.flip })}><Ico d={ICON.flip} /></button>}
    {selLayer && <button type="button" title={selLayer.lock ? "Unlock" : "Lock"} aria-pressed={!!selLayer.lock} onClick={() => lp({ lock: !selLayer.lock })}><Ico d={selLayer.lock ? ICON.lock : ICON.open} /></button>}
    {sel.kind === "mv" && <button type="button" title="Back to its place" onClick={() => setMove(setInv, sel.key, null, arMode)}><Ico d={ICON.reset} /></button>}
    {phone && <button type="button" title="Settings" onClick={() => { setTab("arrange"); setPanel(true); }}><Ico d={ICON.sliders} /></button>}
    <button type="button" title={selLayer ? "Delete" : "Hide"} className="danger" onClick={() => { if (selLayer) { removeLayer(setInv, selLayer.id); setSel(null); } else if (sel.kind === "mv") setMove(setInv, sel.key, { hide: true }, arMode); }}><Ico d={selLayer ? ICON.x : ICON.eye} /></button>
  </>);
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

  // The link picture: the main screen as guests see it, centred on a soft blurred copy of itself, 1200 x 630.
  // It is only made again when the design or wording changed since the last one.
  const ogKey = (() => {
    const text = JSON.stringify([inv.design, inv.details, inv.languages, inv.primaryLang]);
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  })();
  const makePreview = async () => {
    const hero = screen.current?.querySelector<HTMLElement>(".hero");
    if (!hero) return;
    const now = await fetch(`/api/invitations/${inv.id}/preview`).then((r) => r.json()).catch(() => ({}));
    if (now.key === ogKey) { setOg({ v: now.v }); return; }
    setOg((o) => ({ ...o, busy: true }));
    await capture(hero, async () => {
      const { toCanvas } = await import("html-to-image");
      const shot = await toCanvas(hero, { pixelRatio: 1.6, backgroundColor: inv.design.palette.bg, cacheBust: true });
      const c = onBackdrop(shot, 1200, 630, inv.design.palette.bg, "height", true);
      const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", .86));
      if (!blob) return;
      const form = new FormData();
      form.append("file", new File([blob], "preview.jpg", { type: "image/jpeg" }));
      form.append("key", ogKey);
      const saved = await fetch(`/api/invitations/${inv.id}/preview`, { method: "PUT", body: form }).then((r) => r.json()).catch(() => ({}));
      if (saved.v) setOg({ v: saved.v });
    });
    setOg((o) => ({ ...o, busy: false }));
  };
  const published = inv.status === "published";
  useEffect(() => {
    if (tab !== "share" || !panel || !published) return;
    const t = window.setTimeout(makePreview, 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, panel, published]);

  // Print cards are the main screen at 300 dpi with bleed and crop marks: "dl" is the tall 99 x 210 mm card,
  // which has the shape of the screen; "a5" puts it on an A5 card over a soft backdrop of its own colours.
  // "whole" is every section on one long page.
  const PRINT = { dl: { trimW: 99, trimH: 210, fit: "cover" as const, label: "DL 99 x 210 mm" }, a5: { trimW: 148, trimH: 210, fit: "height" as const, label: "A5 148 x 210 mm" } };
  const heroShot = async (hero: HTMLElement) => {
    const { toCanvas } = await import("html-to-image");
    return toCanvas(hero, { pixelRatio: 3, backgroundColor: inv.design.palette.bg, cacheBust: true });
  };
  const savePdf = async (kind: "dl" | "a5" | "whole") => {
    const node = screen.current?.querySelector<HTMLElement>(kind === "whole" ? ".sheet" : ".hero");
    if (!node) { setPhoto("Turn on the Main screen section first."); return; }
    setPhoto("Preparing your PDF…");
    await capture(node, async () => {
      if (kind !== "whole") {
        const p = PRINT[kind];
        const pdf = await printPdf(await heroShot(node), { ...p, bg: inv.design.palette.bg, title: inv.slug, note: `${inv.slug} - ${p.label} - 3 mm bleed - 300 dpi` });
        download(pdf, `${inv.slug}-${kind}-print.pdf`);
        setPhoto("Saved to your downloads. Send it to the print shop as it is.");
        return;
      }
      const { toJpeg } = await import("html-to-image");
      const { PDFDocument } = await import("pdf-lib");
      // The real page is laid out for the file, then put back as it was.
      const undo: (() => void)[] = [];
      const set = (el: HTMLElement, styles: Record<string, string>) => {
        const before = el.getAttribute("style");
        Object.entries(styles).forEach(([k, v]) => el.style.setProperty(k, v, "important"));
        undo.push(() => { if (before === null) el.removeAttribute("style"); else el.setAttribute("style", before); });
      };
      let shot: string;
      try {
        node.querySelectorAll(".block").forEach((b) => b.classList.add("shown"));
        // Maps and the reply form do nothing on paper.
        const form = node.querySelector<HTMLElement>(".block-rsvp");
        const line = form?.previousElementSibling as HTMLElement | null;
        [form, line?.classList.contains("divider") ? line : null, ...node.querySelectorAll<HTMLElement>("iframe")].forEach((el) => { if (el) set(el, { display: "none" }); });
        await new Promise((r) => setTimeout(r, 900));
        shot = await toJpeg(node, { quality: 0.94, backgroundColor: inv.design.palette.bg, cacheBust: true, pixelRatio: Math.min(3, 14000 / node.scrollHeight) });
      } finally { undo.reverse().forEach((u) => u()); }
      const doc = await PDFDocument.create();
      doc.setTitle(inv.slug);
      const picture = await doc.embedJpg(shot);
      const width = 419.53; // A5 width in points
      doc.addPage([width, (width * picture.height) / picture.width]).drawImage(picture, { x: 0, y: 0, width, height: (width * picture.height) / picture.width });
      download(new Blob([await doc.save() as BlobPart], { type: "application/pdf" }), `${inv.slug}.pdf`);
      setPhoto("Saved to your downloads.");
    });
  };

  // A 9:16 picture for Instagram and WhatsApp stories.
  const saveStory = async () => {
    const hero = screen.current?.querySelector<HTMLElement>(".hero");
    if (!hero) { setPhoto("Turn on the Main screen section first."); return; }
    setPhoto("Preparing your story…");
    await capture(hero, async () => {
      download(await toBlob(onBackdrop(await heroShot(hero), 1080, 1920, inv.design.palette.bg, "height"), "image/jpeg", .93), `${inv.slug}-story.jpg`);
      setPhoto("Saved to your downloads.");
    });
  };

  // A video of the invitation as a guest sees it: the opening, then a slow scroll to the end.
  // Chrome records this tab, cut to the phone; it asks first.
  const [recording, setRecording] = useState(false);
  const recordVideo = async () => {
    const device = screen.current?.closest<HTMLElement>(".device"), scroller = screen.current;
    if (!device || !scroller) return;
    const md = navigator.mediaDevices as MediaDevices & { getDisplayMedia?: (o: object) => Promise<MediaStream> };
    if (!md?.getDisplayMedia || typeof MediaRecorder === "undefined") { setPhoto("Recording needs Chrome or Edge on a computer."); return; }
    setPhoto("Choose \"This tab\" to start recording…");
    let stream: MediaStream;
    try { stream = await md.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include" }); }
    catch { setPhoto("Recording was cancelled."); return; }
    const [track] = stream.getVideoTracks();
    const W = window as unknown as { CropTarget?: { fromElement: (el: Element) => Promise<unknown> } };
    const croppable = track as MediaStreamTrack & { cropTo?: (t: unknown) => Promise<void> };
    const before = zoom;
    setSel(null); setRecording(true); fit();
    try { if (W.CropTarget && croppable.cropTo) await croppable.cropTo(await W.CropTarget.fromElement(device)); } catch { /* the whole tab is recorded */ }
    const type = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 });
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const done = new Promise((ok) => { rec.onstop = ok; });
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    setPhoto("Recording… keep this tab open.");
    scroller.scrollTop = 0;
    rec.start(250);
    if (inv.design.opening !== "none") {
      setReplay((r) => r + 1);
      await wait(1600);
      scroller.querySelector<HTMLElement>(".opening")?.click();
      // Wait until the opening has finished and gone, up to a few seconds.
      for (let i = 0; i < 40 && scroller.querySelector(".opening"); i++) await wait(150);
    }
    await wait(1400);
    // About 1.6 seconds per screen, at an even pace.
    const far = scroller.scrollHeight - scroller.clientHeight;
    const ms = Math.min(30000, Math.max(4000, (far / scroller.clientHeight) * 1600));
    await new Promise<void>((ok) => {
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / ms);
        scroller.scrollTop = far * (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
        if (k < 1) requestAnimationFrame(step); else ok();
      };
      requestAnimationFrame(step);
    });
    await wait(1200);
    rec.stop(); await done;
    stream.getTracks().forEach((t) => t.stop());
    setRecording(false); setZoom(before); scroller.scrollTop = 0;
    const mp4 = type.startsWith("video/mp4");
    download(new Blob(parts, { type: type.split(";")[0] || "video/webm" }), `${inv.slug}.${mp4 ? "mp4" : "webm"}`);
    setPhoto(mp4 ? "Saved to your downloads." : "Saved to your downloads as WebM (this browser cannot make MP4).");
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
    <div className={`studio ${tall ? "is-tall" : ""} ${recording ? "is-recording" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={TEMPLATE_FONTS} />
      {tab === "fonts" && FONT_PARTS.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      {(tab === "elements" || tab === "arrange") && <link rel="stylesheet" href={ELEMENT_FONTS} />}
      <header className="st-top">
        <Link href="/admin" className="st-back" aria-label="All invitations">‹ <span>Invitations</span></Link>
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
        <button type="button" className="st-grab" aria-label={tall ? "Make the panel smaller" : "Make the panel taller"} onClick={() => setTall((v) => !v)} />
        <div className="st-panel-head"><h1>{TITLES[tab]}</h1><button type="button" aria-label="Close panel" onClick={() => setPanel(false)}>×</button></div>
        {message && <p className="error" role="alert">{message}</p>}

        {tab === "elements" && <div className="stack">
          <label className="field"><span>Add to</span><select value={target || ""} onChange={(e) => setTarget(e.target.value)}>
            <option value="">The part in the middle of the screen</option>
            {inv.blocks.filter((b) => b.enabled).map((b) => <option key={b.id} value={b.id}>{blockName(b.id)}</option>)}
          </select></label>
          <input className="st-search" type="search" value={search} placeholder="Search frames, roses, lines…" aria-label="Search elements" onChange={(e) => setSearch(e.target.value)} />
          <div className="st-pills" role="group" aria-label="Element type">{["All", "Text", "Sets", "Ornaments", "Flowers", "Shapes", "Mine", "Photo"].map((g) => <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}</div>
          {(group === "All" || group === "Text") && <div className="field"><span>Text</span><div className="el-text">
            {TEXT_STYLES.filter((t) => !words || t.label.toLowerCase().includes(words)).map((t) => <button key={t.id} type="button" onClick={() => addLayer({ kind: "text", text: fillNames(t.text), font: t.font, size: t.size, weight: t.weight, italic: t.italic, spacing: t.spacing, caps: t.caps, paint: { ...t.paint }, w: 84 })}>
              <span style={{ fontFamily: `"${t.font}", serif`, fontStyle: t.italic ? "italic" : "normal", letterSpacing: t.spacing ? `${t.spacing / 100}em` : undefined, textTransform: t.caps ? "uppercase" : "none" }}>{t.text[shownLang] || t.text.en}</span><small>{t.label}</small></button>)}
          </div></div>}
          {(group === "All" || group === "Mine") && <div className="field"><span>My elements</span>
            {mine === null ? <small>Loading…</small> : !mine.length ? <small>Select one or more elements on the page and choose "Save as my element". They are kept here for every invitation.</small>
              : <div className="mine-grid">{mine.filter((m) => !words || m.name.toLowerCase().includes(words)).map((m) => <div key={m.id} className="mine-tile">
                <button type="button" title={m.name} onClick={() => addSet(m.parts)}>{m.thumb ? <img src={m.thumb} alt="" /> : <i />}<small>{m.name}</small></button>
                <button type="button" className="mine-x" aria-label={`Remove ${m.name}`} title="Remove" onClick={() => removeMineItem(m.id)}>×</button>
              </div>)}</div>}</div>}
          {(group === "All" || group === "Sets") && <div className="field"><span>Ready-made sets</span><div className="el-grid el-sets">
            {SETS.filter((x) => !words || x.label.toLowerCase().includes(words)).map((x) => { const sh = SHAPES.find((s) => s.id === x.preview); return <button key={x.id} type="button" title={x.label} onClick={() => addSet(x.parts)}>
              <i className="el-mask" style={{ WebkitMaskImage: sh?.mask, maskImage: sh?.mask, background: "#8e6bb8" }} /><small>{x.label}</small></button>; })}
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
              {list.map((x) => <button key={x.id} type="button" title={x.label} onClick={() => addLayer({ kind: "shape", ref: x.id, w: x.w ?? (g === "Lines" ? 70 : g === "Frames" ? (x.ratio > 1.5 ? 70 : 82) : g === "Circles" ? 46 : 9), paint: g === "Seals" ? { mode: "solid", color: "#8e6bb8" } : ["Crests", "Ribbons", "Lace", "Corners"].includes(g) ? { mode: "accent" } : { mode: "foil", foil: "gold" }, ...(g === "Seals" ? { shadow: true } : {}) })}>
                <i className="el-mask" style={{ WebkitMaskImage: x.mask, maskImage: x.mask, background: PAINT_FOILS[0].css }} /></button>)}
            </div></div> : null;
          })}
          {(group === "All" || group === "Photo") && <Upload label="Your own photo or PNG" onChange={(src) => src && addLayer({ kind: "image", src, w: 60 })} />}
        </div>}

        {tab === "arrange" && <div className="stack">
          {!sel && <>
            <small>Click anything on the page to select it. Shift+click adds more, Alt+click picks what is underneath. <button type="button" className="link" onClick={() => setHelp(true)}>All shortcuts</button></small>
            {langs === "both" && <label className="check"><input type="checkbox" checked={!!inv.design.splitAr} onChange={(e) => design(e.target.checked ? { splitAr: true, movesAr: inv.design.movesAr ?? structuredClone(inv.design.moves ?? {}) } : { splitAr: false })} /> Arrange the Arabic page separately</label>}
            {inv.design.splitAr && <p className="hint">You are arranging the <b>{arMode ? "Arabic" : "English"}</b> page. Switch the language at the top to arrange the other one.</p>}
            {(inv.design.layers ?? []).length > 0 && <div className="field"><span>Layers <small>(top first, drag to reorder)</small></span><ul className="layer-list">
              {inv.blocks.filter((b) => (inv.design.layers ?? []).some((l) => l.block === b.id)).map((b) => <li key={b.id}><b className="layer-block">{blockName(b.id)}</b><ul>
                {(inv.design.layers ?? []).filter((l) => l.block === b.id).slice().reverse().map((l) => {
                  const on = sels.some((s) => s.kind === "ly" && s.id === l.id);
                  return <li key={l.id} className={`layer-row ${on ? "on" : ""} ${l.hide ? "is-hidden" : ""}`} draggable={renaming !== l.id}
                    onDragStart={(e) => e.dataTransfer.setData("text/layer", l.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData("text/layer");
                      if (!id || id === l.id) return;
                      // Dropped on a row means: just above it in the list, so just in front of it on the page.
                      const all = inv.design.layers ?? [];
                      const next = all[all.findIndex((x) => x.id === l.id) + 1];
                      moveBefore(setInv, id, next?.id ?? "");
                      setLayer(setInv, id, { block: l.block });
                    }}>
                    <span className="grip" aria-hidden="true">⋮⋮</span>
                    {renaming === l.id
                      ? <input autoFocus defaultValue={l.name ?? layerName(l)} aria-label="Layer name" onBlur={(e) => { setLayer(setInv, l.id, { name: e.target.value.trim() || undefined }); setRenaming(null); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur(); }} />
                      : <button type="button" className="layer-name" title="Click to select, Shift+click to add" onClick={(e) => selectToggle({ kind: "ly", id: l.id }, e.shiftKey)}>{l.name || layerName(l)}{l.group && <em>group</em>}</button>}
                    <button type="button" className="icon" title="Rename" onClick={() => setRenaming(l.id)}><Ico d={ICON.pen} /></button>
                    <button type="button" className="icon" title={l.hide ? "Show" : "Hide"} aria-pressed={!!l.hide} onClick={() => setLayer(setInv, l.id, { hide: !l.hide })}><Ico d={l.hide ? ICON.eyeOff : ICON.eye} /></button>
                    <button type="button" className="icon" title={l.lock ? "Unlock" : "Lock"} aria-pressed={!!l.lock} onClick={() => setLayer(setInv, l.id, { lock: !l.lock })}><Ico d={l.lock ? ICON.lock : ICON.open} /></button>
                  </li>;
                })}
              </ul></li>)}
            </ul></div>}
            <div className="field"><span>Parts of the page</span><ul className="layer-list"><li><ul>
              {parts.map((k) => { const m = readMove(inv, k, arMode); return <li key={k} className={`layer-row ${m.hide ? "is-hidden" : ""}`}>
                <span className="grip" aria-hidden="true" />
                <button type="button" className="layer-name" onClick={(e) => selectToggle({ kind: "mv", key: k }, e.shiftKey)}>{partName(k)}{(m.x || m.y || m.s || m.r) && <em>moved</em>}</button>
                <button type="button" className="icon" title={m.hide ? "Show" : "Hide"} aria-pressed={!!m.hide} onClick={() => setMove(setInv, k, { hide: !m.hide }, arMode)}><Ico d={m.hide ? ICON.eyeOff : ICON.eye} /></button>
              </li>; })}
            </ul></li></ul></div>
            {Object.keys((arMode && inv.design.splitAr ? inv.design.movesAr : inv.design.moves) ?? {}).length > 0 && <button type="button" className="link" onClick={() => design(arMode && inv.design.splitAr ? { movesAr: {} } : { moves: {} })}>Put every part back in its place</button>}
          </>}
          {many && <>
            <p className="sel-name">{sels.length} selected <small>drag any of them to move all</small></p>
            <div className="field"><span>Line up</span><div className="align-row">{ALIGN.map(([how, title, d]) => <button key={how} type="button" className="ghost" title={title} aria-label={title} onClick={() => lineUp(how)}><Ico d={d} /></button>)}</div></div>
            {sels.length > 2 && <div className="btn-line"><button type="button" className="ghost" onClick={() => lineUp("spread-x")}>Equal space across</button><button type="button" className="ghost" onClick={() => lineUp("spread-y")}>Equal space up and down</button></div>}
            {selLayers.length > 1 && <div className="btn-line">
              <button type="button" className="ghost" onClick={() => groupLayers(setInv, selLayers.map((l) => l.id), true)}>Group</button>
              {selLayers.some((l) => l.group) && <button type="button" className="ghost" onClick={() => groupLayers(setInv, selLayers.map((l) => l.id), false)}>Ungroup</button>}
              <button type="button" className="ghost" onClick={() => setSels(duplicateMany(setInv, selLayers.map((l) => l.id)).map((id) => ({ kind: "ly", id }) as Item))}>Duplicate</button>
            </div>}
            {selLayers.length > 0 && hasStyle() && <button type="button" className="ghost" onClick={() => pasteStyle(setInv, selLayers.map((l) => l.id))}>Paste style on all</button>}
            {selLayers.length > 0 && (naming !== null ? saveMineForm : <button type="button" className="ghost" onClick={() => setNaming("")}>Save as my element</button>)}
            <div className="btn-line">
              <button type="button" className="link danger" onClick={() => { removeLayers(setInv, selLayers.map((l) => l.id)); sels.forEach((s) => s.kind === "mv" && setMove(setInv, s.key, { hide: true }, arMode)); setSels([]); }}>Delete added, hide the rest</button>
            </div>
            <button type="button" className="link" onClick={() => setSels([])}>Done</button>
          </>}
          {!many && sel?.kind === "mv" && selMove && <>
            <p className="sel-name">{partName(sel.key)}</p>
            <Slider label="Across" value={selMove.x ?? 0} min={-100} max={100} step={.5} unit="" onChange={(x) => mp({ x })} />
            <Slider label="Up and down" value={selMove.y ?? 0} min={-250} max={250} step={.5} unit="" onChange={(y) => mp({ y })} />
            <Slider label="Size" value={Math.round((selMove.s ?? 1) * 100)} min={10} max={400} step={5} unit="%" onChange={(v) => mp({ s: v / 100 })} />
            <Slider label="Turn" value={selMove.r ?? 0} min={-180} max={180} unit="°" onChange={(r) => mp({ r })} />
            <Slider label="Opacity" value={Math.round((selMove.o ?? 1) * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => mp({ o: v / 100 })} />
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => mp({ hide: !selMove.hide })}>{selMove.hide ? "Show it" : "Hide it"}</button>
              <button type="button" className="ghost" onClick={() => setMove(setInv, sel.key, null, arMode)}>Back to its place</button>
            </div>
            <div className="field"><span>Line up on the page</span><div className="align-row">{ALIGN.map(([how, title, d]) => <button key={how} type="button" className="ghost" title={title} aria-label={title} onClick={() => lineUp(how)}><Ico d={d} /></button>)}</div></div>
            {sel.key.startsWith("hero.name") && sel.key !== "hero.names" && <button type="button" className="link" onClick={() => setSel({ kind: "mv", key: "hero.names" })}>Select both names together</button>}
            <button type="button" className="link" onClick={() => setSel(null)}>Done</button>
          </>}
          {!many && selLayer && selPos && <>
            <p className="sel-name">{selLayer.name || layerName(selLayer)} <small>in {blockName(selLayer.block)}{selLayer.group ? ", in a group" : ""}</small></p>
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
            <Slider label="Width" value={selPos.w} min={1} max={200} step={.5} unit="%" onChange={(w) => lpos({ w })} />
            <Slider label="Turn" value={selPos.r ?? 0} min={-180} max={180} unit="°" onChange={(r) => lpos({ r })} />
            <Slider label="Opacity" value={Math.round((selLayer.o ?? 1) * 100)} min={5} max={100} step={5} unit="%" onChange={(v) => lp({ o: v / 100 })} />
            <div className="btn-line">
              <label className="check"><input type="checkbox" checked={!!selLayer.back} onChange={(e) => lp({ back: e.target.checked })} /> Behind the text</label>
              <label className="check"><input type="checkbox" checked={!!selLayer.shadow} onChange={(e) => lp({ shadow: e.target.checked })} /> Soft shadow</label>
            </div>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => lineUp("center")}>Center</button>
              <button type="button" className="ghost" onClick={() => lp({ flip: !selLayer.flip })}>Flip across</button>
              <button type="button" className="ghost" onClick={() => lp({ flipY: !selLayer.flipY })}>Flip down</button>
            </div>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => restack(setInv, selLayer.id, "front")}>To front</button>
              <button type="button" className="ghost" onClick={() => restack(setInv, selLayer.id, "back")}>To back</button>
              <button type="button" className="ghost" onClick={() => setSel({ kind: "ly", id: duplicate(setInv, selLayer.id) })}>Duplicate</button>
            </div>
            <div className="btn-line">
              <button type="button" className="ghost" onClick={() => { copyStyle(selLayer); say("Style copied."); }}>Copy style</button>
              {hasStyle() && <button type="button" className="ghost" onClick={() => pasteStyle(setInv, [selLayer.id])}>Paste style</button>}
              {selLayer.group && <button type="button" className="ghost" onClick={() => groupLayers(setInv, (inv.design.layers ?? []).filter((l) => l.group === selLayer.group).map((l) => l.id), false)}>Ungroup</button>}
            </div>
            {naming !== null ? saveMineForm : <button type="button" className="ghost" onClick={() => setNaming(selLayer.name ?? "")}>Save as my element</button>}
            <div className="field"><span>Line up on the page</span><div className="align-row">{ALIGN.map(([how, title, d]) => <button key={how} type="button" className="ghost" title={title} aria-label={title} onClick={() => lineUp(how)}><Ico d={d} /></button>)}</div></div>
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

        {tab === "versions" && <div className="stack">
          <small>Save the invitation as it is now under a name, to compare with it or go back to it later. The last 50 are kept.</small>
          <form className="mine-form" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; const v = String(new FormData(f).get("name") ?? "").trim(); if (v && await saveVersion(v)) { f.reset(); say("Version saved."); } }}>
            <input name="name" maxLength={60} placeholder="Name, e.g. First draft" aria-label="Version name" />
            <button type="submit" className="primary">Save version</button>
          </form>
          {versions === null ? <small>Loading…</small> : !versions.length ? <small>No versions yet.</small>
            : <ul className="ver-list">{versions.map((v) => <li key={v.id} className="ver-row">
              {v.thumb ? <img src={v.thumb} alt="" /> : <i />}
              <div><strong>{v.name}</strong><small>{new Date(v.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small>
                <div className="btn-line"><button type="button" className="ghost" onClick={() => setComparing(v)}>Compare</button><button type="button" className="ghost" onClick={() => restoreVersion(v)}>Go back</button><button type="button" className="link danger" onClick={() => removeVersion(v)}>Delete</button></div></div>
            </li>)}</ul>}
        </div>}

        {tab === "share" && <div className="stack">
          <div className="field"><span>Photo invitation</span><small>Saves the main screen as a high quality picture, in the language shown in the preview, ready to send on WhatsApp or Instagram.</small>
            <button type="button" className="primary" onClick={savePhoto}>Save as photo</button>
            <div className="btn-line"><button type="button" className="ghost" onClick={saveStory}>Story picture (9:16)</button><button type="button" className="ghost" disabled={recording} onClick={recordVideo}>{recording ? "Recording…" : "Video"}</button></div>
            <small>The video plays the opening and scrolls through the whole invitation. Chrome asks to share this tab: choose it and keep the tab open until it finishes.</small></div>
          <div className="field"><span>PDF</span><small>Print cards are 300 dpi with 3 mm bleed and crop marks, ready for a print shop. The tall card (DL) has the shape of the main screen; on A5 it sits on a soft backdrop of its own colours. The whole invitation is every section on one long page, without the map and reply form.</small>
            <div className="btn-line"><button type="button" className="ghost" onClick={() => savePdf("dl")}>Print card, tall (DL)</button><button type="button" className="ghost" onClick={() => savePdf("a5")}>Print card, A5</button></div>
            <button type="button" className="ghost" onClick={() => savePdf("whole")}>Whole invitation</button>
            {photo && <small role="status">{photo}</small>}</div>
          <div className="field"><span>Guests</span><small>Add guests, send each one a personal link and follow their replies.</small>
            <Link className="ghost" href={`/admin/${inv.id}/guests`}>Open guest list</Link></div>
          <label className="field"><span>Link name</span><div className="slug"><span dir="ltr">/i/</span><input dir="ltr" value={inv.slug} onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") })} /></div></label>
          {inv.status === "draft"
            ? <>{missing.length > 0 && <p className="warn">Add {missing.join(" and ")} before publishing.</p>}<button type="button" className="primary" disabled={missing.length > 0} onClick={() => patch({ status: "published" })}>Publish invitation</button></>
            : <>
              <div className="link-box"><code dir="ltr">{link}</code><button type="button" className="ghost" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy link"}</button></div>
              <div className="field"><span>Link preview</span><small>What WhatsApp and Messages show with the link. It is made again when you open Share after changing the design.</small>
                {og.v ? <img className="og-shot" src={`/og/${inv.id}?v=${og.v}`} alt="Link preview" width={1200} height={630} /> : <div className="og-shot is-empty">{og.busy ? "Making the preview…" : ""}</div>}
                {og.busy && og.v && <small role="status">Updating the preview…</small>}</div>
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
          {!typing && (tab === "arrange" || sel) ? <SelectionBox screen={screen} canvas={canvas} sels={sels} start={arrange.start} guides={arrange.guides} readout={arrange.readout} tools={tools} /> : null}
          {flash && <div className="st-flash" role="status">{flash}</div>}
          {comparing && (() => {
            const diffs = differences(comparing.snap, inv);
            return <div className="vc-modal" role="dialog" aria-modal="true" aria-label="Compare versions">
              <div className="vc-head">
                <div><strong>{comparing.name}</strong> <small>compared with the invitation now</small></div>
                <ul className="vc-diff">{diffs.length ? diffs.map((d) => <li key={d}>{d}</li>) : <li>No differences</li>}</ul>
                <div className="btn-line"><button type="button" className="primary" onClick={() => restoreVersion(comparing)}>Go back to this version</button><button type="button" className="ghost" onClick={() => setComparing(null)}>Close</button></div>
              </div>
              <div className="vc-panes">
                {[["vc-then", comparing.name, { ...inv, ...comparing.snap }], ["vc-now", "Now", inv]].map(([key, label, page]) => <figure key={key as string} className={key as string}>
                  <figcaption>{label as string}</figcaption>
                  <div className="device phone"><div className="vc-scroll" onScroll={(e) => syncScroll(e.currentTarget)}><InvitationView inv={page as Invitation} initialLang={shownLang} preview /></div></div>
                </figure>)}
              </div>
            </div>;
          })()}
          {help && <div className="sc-modal" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={() => setHelp(false)}>
            <div className="sc-card" onClick={(e) => e.stopPropagation()}>
              <div className="sc-head"><h2>Shortcuts</h2><button type="button" aria-label="Close" onClick={() => setHelp(false)}>×</button></div>
              <table><tbody>
                <tr><td><kbd>Click</kbd></td><td>Select</td></tr>
                <tr><td><kbd>Shift + click</kbd></td><td>Add to the selection or take out</td></tr>
                <tr><td><kbd>Alt + click</kbd></td><td>Select what is underneath</td></tr>
                <tr><td><kbd>Drag</kbd></td><td>Move (snaps to edges and middles; hold Alt to stop snapping)</td></tr>
                <tr><td><kbd>Corner square</kbd></td><td>Resize</td></tr>
                <tr><td><kbd>Round arrow</kbd></td><td>Turn (Shift for 15° steps)</td></tr>
                <tr><td><kbd>Double-click a text</kbd></td><td>Type on the page</td></tr>
                <tr><td><kbd>Arrow keys</kbd></td><td>Move a little (Shift for more)</td></tr>
                <tr><td><kbd>Delete</kbd></td><td>Delete added elements, hide page parts</td></tr>
                <tr><td><kbd>Ctrl + D</kbd></td><td>Duplicate</td></tr>
                <tr><td><kbd>Ctrl + C / Ctrl + V</kbd></td><td>Copy and paste elements</td></tr>
                <tr><td><kbd>Ctrl + Alt + C / V</kbd></td><td>Copy and paste style</td></tr>
                <tr><td><kbd>Ctrl + G</kbd></td><td>Group</td></tr>
                <tr><td><kbd>Ctrl + Shift + G</kbd></td><td>Ungroup</td></tr>
                <tr><td><kbd>[ and ]</kbd></td><td>Send back, bring forward (with Ctrl: all the way)</td></tr>
                <tr><td><kbd>Ctrl + Z / Ctrl + Y</kbd></td><td>Undo, redo</td></tr>
                <tr><td><kbd>Escape</kbd></td><td>Let go</td></tr>
                <tr><td><kbd>?</kbd></td><td>Show this list</td></tr>
              </tbody></table>
            </div>
          </div>}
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
