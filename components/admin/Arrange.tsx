"use client";
// Moving things by hand on the page: selecting one or many, dragging with smart guides,
// resizing, turning, aligning, grouping and the keyboard.
import { useEffect, useRef, useState, type Dispatch, type PointerEvent as RPointerEvent, type ReactNode, type RefObject, type SetStateAction } from "react";
import type { Invitation, Layer, Move } from "@/lib/types";

export type Item = { kind: "mv"; key: string } | { kind: "ly"; id: string };
export type Sel = Item | null;
type SetInv = Dispatch<SetStateAction<Invitation>>;
type Pos = { x?: number; y?: number; w?: number; r?: number };

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const newId = () => Math.random().toString(36).slice(2, 10);
export const same = (a: Item, b: Item) => a.kind === b.kind && (a.kind === "mv" ? a.key === (b as { key: string }).key : a.id === (b as { id: string }).id);
const POS_KEYS = ["x", "y", "w", "r"] as const;

export function findEl(root: HTMLElement | null, sel: Sel): HTMLElement | null {
  if (!root || !sel) return null;
  const el = root.querySelector<HTMLElement>(sel.kind === "ly" ? `[data-ly="${sel.id}"]` : `[data-mv="${CSS.escape(sel.key)}"]`);
  // A corner piece sits in a full size wrapper; the piece itself is what is seen.
  if (el?.classList.contains("mv-wrap")) return (el.firstElementChild as HTMLElement) ?? el;
  return el;
}
const itemOf = (el: HTMLElement): Item => (el.dataset.ly ? { kind: "ly", id: el.dataset.ly } : { kind: "mv", key: el.dataset.mv! });

// Empty values are dropped, so a part moved back to its place has no entry.
function tidy(m: Move): Move | undefined {
  const out: Move = {};
  if (m.x) out.x = m.x; if (m.y) out.y = m.y;
  if (m.s !== undefined && m.s !== 1) out.s = m.s;
  if (m.r) out.r = m.r;
  if (m.o !== undefined && m.o !== 1) out.o = m.o;
  if (m.hide) out.hide = true;
  return Object.keys(out).length ? out : undefined;
}

// With separate Arabic positions on, the Arabic page reads and writes its own copy.
const useAr = (inv: Invitation, ar: boolean, key = "") => ar && !!inv.design.splitAr && !key.startsWith("art.");
export const readMove = (inv: Invitation, key: string, ar: boolean): Move => (useAr(inv, ar, key) ? inv.design.movesAr?.[key] : inv.design.moves?.[key]) ?? {};
export const readPos = (inv: Invitation, l: Layer, ar: boolean): Layer => (useAr(inv, ar) && l.ar ? { ...l, ...l.ar } : l);

export const setMove = (setInv: SetInv, key: string, patch: Move | null, ar = false) => setInv((v) => {
  const field = useAr(v, ar, key) ? "movesAr" : "moves";
  const moves = { ...v.design[field] };
  const next = patch === null ? undefined : tidy({ ...moves[key], ...patch });
  if (next) moves[key] = next; else delete moves[key];
  return { ...v, design: { ...v.design, [field]: moves } };
});
export const setLayer = (setInv: SetInv, id: string, patch: Partial<Layer>) =>
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).map((l) => (l.id === id ? { ...l, ...patch } : l)) } }));
// Place and size; on the Arabic page with separate positions they go to the Arabic copy.
export const setPos = (setInv: SetInv, id: string, patch: Pos, ar = false) => setInv((v) => ({
  ...v, design: { ...v.design, layers: (v.design.layers ?? []).map((l) => {
    if (l.id !== id) return l;
    if (!useAr(v, ar)) return { ...l, ...patch };
    const own = Object.fromEntries(POS_KEYS.map((k) => [k, l.ar?.[k] ?? l[k]]));
    return { ...l, ar: { ...own, ...patch } };
  }) },
}));
export const removeLayers = (setInv: SetInv, ids: string[]) =>
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).filter((l) => !ids.includes(l.id)) } }));
export const removeLayer = (setInv: SetInv, id: string) => removeLayers(setInv, [id]);
export const restack = (setInv: SetInv, id: string, to: "front" | "back" | "up" | "down") => setInv((v) => {
  const list = [...(v.design.layers ?? [])];
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) return v;
  const [l] = list.splice(i, 1);
  const j = to === "front" ? list.length : to === "back" ? 0 : clamp(i + (to === "up" ? 1 : -1), 0, list.length);
  list.splice(j, 0, l);
  return { ...v, design: { ...v.design, layers: list } };
});
// Puts one element just before another in the stacking order (used by the layers list).
export const moveBefore = (setInv: SetInv, id: string, before: string) => setInv((v) => {
  const list = [...(v.design.layers ?? [])];
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) return v;
  const [l] = list.splice(i, 1);
  const j = list.findIndex((x) => x.id === before);
  list.splice(j < 0 ? list.length : j, 0, j < 0 ? l : { ...l, block: list[j].block });
  return { ...v, design: { ...v.design, layers: list } };
});
// Copies of elements, a little lower and to the right, keeping groups together.
export const duplicateMany = (setInv: SetInv, ids: string[]): string[] => {
  const fresh = ids.map(() => newId());
  const groups = new Map<string, string>();
  setInv((v) => {
    const list = [...(v.design.layers ?? [])];
    ids.forEach((id, n) => {
      const src = list.find((l) => l.id === id);
      if (!src) return;
      const group = src.group ? (groups.get(src.group) ?? (groups.set(src.group, newId()), groups.get(src.group))) : undefined;
      list.push({ ...structuredClone(src), id: fresh[n], x: src.x + 4, y: src.y + 4, lock: false, group, ...(src.ar ? { ar: { ...src.ar, x: (src.ar.x ?? src.x) + 4, y: (src.ar.y ?? src.y) + 4 } } : {}) });
    });
    return { ...v, design: { ...v.design, layers: list } };
  });
  return fresh;
};
export const duplicate = (setInv: SetInv, id: string) => duplicateMany(setInv, [id])[0];
export const groupLayers = (setInv: SetInv, ids: string[], on: boolean) => {
  const g = on ? newId() : undefined;
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).map((l) => (ids.includes(l.id) ? { ...l, group: g } : l)) } }));
};

// The look of an element without its place, for copying a style onto another.
const STYLE_KEYS = ["paint", "font", "size", "weight", "italic", "spacing", "caps", "o", "shadow", "hue", "sat", "light"] as const;
let styleClip: Partial<Layer> | null = null;
let layerClip: Layer[] = [];
export const copyStyle = (l: Layer) => { styleClip = Object.fromEntries(STYLE_KEYS.filter((k) => l[k] !== undefined).map((k) => [k, structuredClone(l[k])])); };
export const hasStyle = () => !!styleClip;
export const pasteStyle = (setInv: SetInv, ids: string[]) => {
  if (!styleClip) return;
  const s = styleClip;
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).map((l) => {
    if (!ids.includes(l.id)) return l;
    // Text settings only go to text; colour and look go to everything.
    const fit = Object.fromEntries(Object.entries(s).filter(([k]) => l.kind === "text" || !["font", "size", "weight", "italic", "spacing", "caps"].includes(k)));
    return { ...l, ...fit };
  }) } }));
};

// Everything that adds up to one move: the item, its element and its values when it started.
type Start = { item: Item; el: HTMLElement; rect: DOMRect; unit: number; blockW: number; move: Move; layer?: Layer };

// Lines other things can snap to: page middle, part middle, and the edges and middles of what is around.
function snapLines(root: HTMLElement, moving: HTMLElement[], block: HTMLElement | null) {
  const xs: number[] = [], ys: number[] = [];
  const sheet = root.querySelector<HTMLElement>(".sheet");
  if (sheet) { const r = sheet.getBoundingClientRect(); xs.push(r.left + r.width / 2); }
  if (block) { const r = block.getBoundingClientRect(); ys.push(r.top + r.height / 2); }
  const scope = block ?? root;
  scope.querySelectorAll<HTMLElement>("[data-ly], [data-mv]").forEach((el) => {
    if (moving.some((m) => m === el || m.contains(el) || el.contains(m))) return;
    if (el.classList.contains("mv-wrap") || el.classList.contains("ly-hidden") || el.dataset.mv === "art.all") return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    xs.push(r.left, r.left + r.width / 2, r.right);
    ys.push(r.top, r.top + r.height / 2, r.bottom);
  });
  return { xs, ys };
}

export type Guides = { x?: number; y?: number };

export function useArrange({ screen, inv, setInv, sels, setSels, onPick, ar, onKey }: { screen: RefObject<HTMLDivElement | null>; inv: Invitation; setInv: SetInv; sels: Item[]; setSels: (s: Item[]) => void; onPick: (s: Item) => void; ar: boolean; onKey?: (k: string) => void }) {
  const [guides, setGuides] = useState<Guides>({});
  const [readout, setReadout] = useState("");
  const live = useRef(inv);
  live.current = inv;
  const liveSels = useRef(sels);
  liveSels.current = sels;

  // A grouped element brings the rest of its group.
  const withGroup = (it: Item): Item[] => {
    if (it.kind !== "ly") return [it];
    const g = live.current.design.layers?.find((l) => l.id === it.id)?.group;
    if (!g) return [it];
    const rest = (live.current.design.layers ?? []).filter((l) => l.group === g && l.id !== it.id).map((l) => ({ kind: "ly", id: l.id }) as Item);
    return [...rest, it];
  };

  const begin = (item: Item): Start | null => {
    const el = findEl(screen.current, item);
    const sheet = el?.closest<HTMLElement>(".sheet"), block = el?.closest<HTMLElement>("[data-block]");
    if (!el || !sheet || !block) return null;
    const unit = sheet.getBoundingClientRect().width / 100;
    const layer = item.kind === "ly" ? live.current.design.layers?.find((l) => l.id === item.id) : undefined;
    return { item, el, rect: el.getBoundingClientRect(), unit, blockW: block.getBoundingClientRect().width, move: item.kind === "mv" ? readMove(live.current, item.key, ar) : {}, layer: layer && readPos(live.current, layer, ar) };
  };
  // Shifts one item by a distance on screen.
  const shift = (s: Start, dx: number, dy: number) => {
    if (s.layer) { if (!s.layer.lock) setPos(setInv, s.layer.id, { x: round(s.layer.x + (dx / s.blockW) * 100), y: round(s.layer.y + dy / s.unit) }, ar); }
    else if (s.item.kind === "mv") setMove(setInv, s.item.key, { x: round((s.move.x ?? 0) + dx / s.unit), y: round((s.move.y ?? 0) + dy / s.unit) }, ar);
  };

  const start = (e: { clientX: number; clientY: number }, items: Item[], mode: "move" | "size" | "turn") => {
    const starts = items.map(begin).filter(Boolean) as Start[];
    if (!starts.length) return;
    const main = starts[starts.length - 1];
    if (mode !== "move" && main.layer?.lock) return;
    const box = starts.reduce((b, s) => ({ l: Math.min(b.l, s.rect.left), t: Math.min(b.t, s.rect.top), r: Math.max(b.r, s.rect.right), b: Math.max(b.b, s.rect.bottom) }), { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity });
    const lines = mode === "move" && screen.current ? snapLines(screen.current, starts.map((s) => s.el), main.el.closest<HTMLElement>("[data-block]")) : { xs: [], ys: [] };
    const cx = main.rect.left + main.rect.width / 2, cy = main.rect.top + main.rect.height / 2;
    let moved = false, frame = 0;
    const onMove = (ev: PointerEvent) => {
      let dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (mode === "move") {
          // Smart guides: the nearest edge or middle within 5 px pulls the selection onto it.
          const g: Guides = {};
          if (!ev.altKey) {
            const near = (vals: number[], lines: number[]) => {
              let best: { d: number; at: number } | null = null;
              for (const v of vals) for (const at of lines) { const d = at - v; if (Math.abs(d) < 5 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at }; }
              return best;
            };
            const bx = near([box.l + dx, (box.l + box.r) / 2 + dx, box.r + dx], lines.xs);
            const by = near([box.t + dy, (box.t + box.b) / 2 + dy, box.b + dy], lines.ys);
            if (bx) { dx += bx.d; g.x = bx.at; }
            if (by) { dy += by.d; g.y = by.at; }
          }
          setGuides(g);
          starts.forEach((s) => shift(s, dx, dy));
          setReadout(main.layer ? `x ${round(main.layer.x + (dx / main.blockW) * 100, 1)} · y ${round(main.layer.y + dy / main.unit, 1)}` : `x ${round((main.move.x ?? 0) + dx / main.unit, 1)} · y ${round((main.move.y ?? 0) + dy / main.unit, 1)}`);
        } else if (mode === "size") {
          const f = Math.hypot(ev.clientX - cx, ev.clientY - cy) / (Math.hypot(e.clientX - cx, e.clientY - cy) || 1);
          const l = main.layer;
          if (l) {
            if (l.kind === "text") { setLayer(setInv, l.id, { size: round(clamp((l.size ?? 6) * f, .8, 60)) }); setPos(setInv, l.id, { w: round(clamp(l.w * f, 5, 160)) }, ar); }
            else setPos(setInv, l.id, { w: round(clamp(l.w * f, 1, 300)) }, ar);
            setReadout(`width ${round(clamp(l.w * f, 1, 300), 1)}%`);
          } else if (main.item.kind === "mv") {
            const s = round(clamp((main.move.s ?? 1) * f, .1, 8));
            setMove(setInv, main.item.key, { s }, ar);
            setReadout(`size ${Math.round(s * 100)}%`);
          }
        } else {
          const a0 = Math.atan2(e.clientY - cy, e.clientX - cx), a1 = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          let deg = ((main.layer ? main.layer.r ?? 0 : main.move.r ?? 0) + ((a1 - a0) * 180) / Math.PI + 540) % 360 - 180;
          if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
          else { const n = Math.round(deg / 45) * 45; if (Math.abs(deg - n) < 4) deg = n; }
          if (main.layer) setPos(setInv, main.layer.id, { r: round(deg, 1) }, ar);
          else if (main.item.kind === "mv") setMove(setInv, main.item.key, { r: round(deg, 1) }, ar);
          setReadout(`${Math.round(deg)}°`);
        }
      });
    };
    const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp); setGuides({}); setReadout(""); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const t = e.target as HTMLElement;
    if (t.closest(".lang-switch, .opening, .music, .top-tools")) return;
    let hit = t.closest<HTMLElement>("[data-ly], [data-mv]");
    // Alt+click picks what is underneath, one level deeper each click.
    if (e.altKey) {
      const stack = document.elementsFromPoint(e.clientX, e.clientY).map((n) => (n as HTMLElement).closest?.<HTMLElement>("[data-ly], [data-mv]")).filter((n, i, a): n is HTMLElement => !!n && a.indexOf(n) === i);
      const cur = liveSels.current.at(-1);
      const at = cur ? stack.findIndex((n) => same(itemOf(n), cur)) : -1;
      hit = stack[(at + 1) % (stack.length || 1)] ?? null;
    }
    if (!hit) { setSels([]); return; }
    const it = itemOf(hit);
    // On a touch screen the first tap only selects, so swiping over the page still scrolls it.
    if (e.pointerType === "touch" && !liveSels.current.some((s) => same(s, it))) {
      setSels(e.shiftKey ? [...liveSels.current, ...withGroup(it)] : withGroup(it));
      onPick(it);
      return;
    }
    e.preventDefault();
    if (e.shiftKey) {
      // Shift adds to the selection or takes the item out of it.
      const cur = liveSels.current;
      const group = withGroup(it);
      const next = cur.some((s) => same(s, it)) ? cur.filter((s) => !group.some((g) => same(g, s))) : [...cur.filter((s) => !group.some((g) => same(g, s))), ...group];
      setSels(next);
      return;
    }
    const already = liveSels.current.some((s) => same(s, it)) && liveSels.current.length > 1;
    const items = already ? [...liveSels.current.filter((s) => !same(s, it)), it] : withGroup(it);
    setSels(items);
    onPick(it);
    start(e, items, "move");
  };

  // Keys work on everything selected.
  useEffect(() => {
    if (!sels.length) return;
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input, textarea, select, [contenteditable]")) return;
      const all = live.current.design.layers ?? [];
      const layers = sels.flatMap((s) => (s.kind === "ly" ? all.filter((l) => l.id === s.id) : []));
      const parts = sels.filter((s): s is { kind: "mv"; key: string } => s.kind === "mv");
      const step = e.shiftKey ? 3 : .5;
      const nudge: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (nudge[e.key]) {
        e.preventDefault();
        const [dx, dy] = nudge[e.key];
        layers.forEach((l0) => { const l = readPos(live.current, l0, ar); if (!l.lock) setPos(setInv, l.id, { x: round(l.x + dx), y: round(l.y + dy) }, ar); });
        parts.forEach((p) => { const m = readMove(live.current, p.key, ar); setMove(setInv, p.key, { x: round((m.x ?? 0) + dx), y: round((m.y ?? 0) + dy) }, ar); });
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        if (layers.length) removeLayers(setInv, layers.map((l) => l.id));
        parts.forEach((p) => setMove(setInv, p.key, { hide: true }, ar));
        setSels([]);
      } else if (e.key === "Escape") setSels([]);
      else if (ctrl && k === "d" && layers.length) { e.preventDefault(); setSels(duplicateMany(setInv, layers.map((l) => l.id)).map((id) => ({ kind: "ly", id }))); }
      else if (ctrl && e.altKey && k === "c" && layers.length) { e.preventDefault(); copyStyle(layers.at(-1)!); onKey?.("style-copied"); }
      else if (ctrl && e.altKey && k === "v" && layers.length) { e.preventDefault(); pasteStyle(setInv, layers.map((l) => l.id)); }
      else if (ctrl && k === "c" && layers.length) { layerClip = structuredClone(layers); onKey?.("copied"); }
      else if (ctrl && k === "g" && layers.length > 1) { e.preventDefault(); groupLayers(setInv, layers.map((l) => l.id), !e.shiftKey); }
      else if (ctrl && k === "g" && e.shiftKey && layers.length) { e.preventDefault(); groupLayers(setInv, layers.map((l) => l.id), false); }
      else if (e.key === "]" && layers.length === 1) restack(setInv, layers[0].id, ctrl ? "front" : "up");
      else if (e.key === "[" && layers.length === 1) restack(setInv, layers[0].id, ctrl ? "back" : "down");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [sels, setInv, setSels, ar, onKey]);

  // Paste works even with nothing selected.
  useEffect(() => {
    const paste = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input, textarea, select, [contenteditable]")) return;
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "v" && layerClip.length) {
        e.preventDefault();
        const ids = layerClip.map(() => newId());
        const g = new Map<string, string>();
        const copies = layerClip.map((l, n) => ({ ...structuredClone(l), id: ids[n], x: l.x + 5, y: l.y + 5, group: l.group ? (g.get(l.group) ?? (g.set(l.group, newId()), g.get(l.group))) : undefined }));
        layerClip = copies;
        setInv((v) => ({ ...v, design: { ...v.design, layers: [...(v.design.layers ?? []), ...structuredClone(copies)] } }));
        setSels(ids.map((id) => ({ kind: "ly", id })));
      } else if (e.key === "?" && !e.ctrlKey) onKey?.("help");
    };
    window.addEventListener("keydown", paste);
    return () => window.removeEventListener("keydown", paste);
  }, [setInv, setSels, onKey]);

  return { onPointerDown, start, guides, readout };
}

// Lines up the selection: with one item, on the page; with more, on each other.
export function align(screen: HTMLElement | null, inv: Invitation, setInv: SetInv, items: Item[], how: "left" | "center" | "right" | "top" | "middle" | "bottom" | "spread-x" | "spread-y", ar: boolean) {
  const els = items.map((it) => ({ it, el: findEl(screen, it) })).filter((x): x is { it: Item; el: HTMLElement } => !!x.el);
  if (!els.length || !screen) return;
  const sheet = els[0].el.closest<HTMLElement>(".sheet"), block = els[0].el.closest<HTMLElement>("[data-block]");
  if (!sheet || !block) return;
  const unit = sheet.getBoundingClientRect().width / 100;
  const rects = els.map((x) => x.el.getBoundingClientRect());
  const ref = els.length === 1
    ? (() => { const s = sheet.getBoundingClientRect(), b = block.getBoundingClientRect(); return { l: s.left, r: s.right, t: b.top, b: b.bottom }; })()
    : { l: Math.min(...rects.map((r) => r.left)), r: Math.max(...rects.map((r) => r.right)), t: Math.min(...rects.map((r) => r.top)), b: Math.max(...rects.map((r) => r.bottom)) };
  const deltas = rects.map((r) => {
    switch (how) {
      case "left": return [ref.l - r.left, 0];
      case "right": return [ref.r - r.right, 0];
      case "center": return [(ref.l + ref.r) / 2 - (r.left + r.width / 2), 0];
      case "top": return [0, ref.t - r.top];
      case "bottom": return [0, ref.b - r.bottom];
      case "middle": return [0, (ref.t + ref.b) / 2 - (r.top + r.height / 2)];
      default: return [0, 0];
    }
  });
  if (how === "spread-x" || how === "spread-y") {
    // Equal room between the middles, keeping the first and last where they are.
    const axis = how === "spread-x" ? "x" : "y";
    const mid = (r: DOMRect) => (axis === "x" ? r.left + r.width / 2 : r.top + r.height / 2);
    const order = rects.map((r, i) => ({ i, m: mid(r) })).sort((a, b) => a.m - b.m);
    if (order.length < 3) return;
    const first = order[0].m, last = order[order.length - 1].m, gap = (last - first) / (order.length - 1);
    order.forEach((o, n) => { const d = first + gap * n - o.m; deltas[o.i] = axis === "x" ? [d, 0] : [0, d]; });
  }
  els.forEach(({ it, el }, i) => {
    const [dx, dy] = deltas[i];
    if (!dx && !dy) return;
    const bw = el.closest<HTMLElement>("[data-block]")?.getBoundingClientRect().width ?? 1;
    if (it.kind === "ly") {
      const l0 = inv.design.layers?.find((l) => l.id === it.id);
      if (!l0) return;
      const l = readPos(inv, l0, ar);
      if (!l.lock) setPos(setInv, l.id, { x: round(l.x + (dx / bw) * 100), y: round(l.y + dy / unit) }, ar);
    } else {
      const m = readMove(inv, it.key, ar);
      setMove(setInv, it.key, { x: round((m.x ?? 0) + dx / unit), y: round((m.y ?? 0) + dy / unit) }, ar);
    }
  });
}
// How much an element is turned and scaled on screen, counting every parent up to the page.
function turnOf(el: HTMLElement) {
  let deg = 0, k = 1;
  for (let n: HTMLElement | null = el; n && !n.classList.contains("st-canvas"); n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.rotate && cs.rotate !== "none") deg += parseFloat(cs.rotate.split(" ").pop() || "0") || 0;
    if (cs.scale && cs.scale !== "none") k *= Math.abs(parseFloat(cs.scale)) || 1;
    if (cs.transform && cs.transform !== "none") {
      const m = cs.transform.match(/matrix\(([^)]+)\)/)?.[1].split(",").map(Number);
      if (m) { let [a, b] = m; if (m[0] * m[3] - m[1] * m[2] < 0) { a = -a; b = -b; } deg += (Math.atan2(b, a) * 180) / Math.PI; k *= Math.hypot(a, b) || 1; }
    }
    const z = parseFloat(cs.zoom || "1");
    if (z && z !== 1) k *= z;
  }
  return { deg, k };
}


// The outline, handles, quick buttons and guide lines drawn around what is selected.
export function SelectionBox({ screen, canvas, sels, start, guides, readout, tools }: { screen: RefObject<HTMLDivElement | null>; canvas: RefObject<HTMLDivElement | null>; sels: Item[]; start: (e: { clientX: number; clientY: number }, items: Item[], mode: "move" | "size" | "turn") => void; guides: Guides; readout: string; tools: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const many = useRef<HTMLDivElement>(null);
  const gx = useRef<HTMLDivElement>(null);
  const gy = useRef<HTMLDivElement>(null);
  const key = sels.map((s) => (s.kind === "ly" ? s.id : s.key)).join(",");
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const c = canvas.current, b = box.current;
      if (c && b) {
        const cr = c.getBoundingClientRect();
        const at = (x: number, y: number) => [x - cr.left + c.scrollLeft, y - cr.top + c.scrollTop];
        const els = sels.map((s) => findEl(screen.current, s)).filter((el): el is HTMLElement => !!el && !!el.getClientRects().length);
        if (!els.length) { b.style.display = "none"; if (bar.current) bar.current.style.display = "none"; }
        else {
          const rects = els.map((el) => el.getBoundingClientRect());
          const u = { l: Math.min(...rects.map((r) => r.left)), t: Math.min(...rects.map((r) => r.top)), r: Math.max(...rects.map((r) => r.right)), b: Math.max(...rects.map((r) => r.bottom)) };
          b.style.display = "block";
          if (els.length === 1) {
            // One item: the outline turns with it, at its own size.
            const el = els[0], r = rects[0];
            const { deg, k } = turnOf(el);
            const w = el.offsetWidth * k, h = el.offsetHeight * k;
            const [x, y] = at(r.left + r.width / 2 - w / 2, r.top + r.height / 2 - h / 2);
            Object.assign(b.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, rotate: `${deg}deg` });
            b.dataset.deg = String(Math.round(((deg % 360) + 540) % 360 - 180));
            b.classList.remove("is-many");
          } else {
            const [x, y] = at(u.l, u.t);
            Object.assign(b.style, { left: `${x}px`, top: `${y}px`, width: `${u.r - u.l}px`, height: `${u.b - u.t}px`, rotate: "0deg" });
            b.dataset.deg = "0";
            b.classList.add("is-many");
          }
          // A thin outline on each selected item when there are several.
          if (many.current) {
            const kids = many.current.children;
            rects.forEach((r, i) => {
              const k = kids[i] as HTMLElement | undefined;
              if (!k) return;
              const [x, y] = at(r.left, r.top);
              Object.assign(k.style, { display: els.length > 1 ? "block" : "none", left: `${x}px`, top: `${y}px`, width: `${r.width}px`, height: `${r.height}px` });
            });
          }
          if (bar.current) {
            const bw = bar.current.offsetWidth, bh = bar.current.offsetHeight;
            const [x, y] = at((u.l + u.r) / 2, u.t), [, yb] = at(0, u.b);
            const left = Math.max(c.scrollLeft + 6, Math.min(x - bw / 2, c.scrollLeft + c.clientWidth - bw - 6));
            const gap = matchMedia("(pointer: coarse)").matches ? 58 : 46;
            const top = y - gap - bh < c.scrollTop + 4 ? yb + 28 : y - gap - bh;
            Object.assign(bar.current.style, { display: "flex", left: `${left}px`, top: `${top}px`, translate: "none" });
          }
        }
        // Guide lines across the page at what was snapped to.
        const sheet = screen.current?.querySelector(".sheet")?.getBoundingClientRect();
        if (sheet && gx.current && guides.x !== undefined) { const [x, y] = at(guides.x, sheet.top); Object.assign(gx.current.style, { left: `${x}px`, top: `${y}px`, height: `${Math.min(sheet.height, 6000)}px` }); }
        if (sheet && gy.current && guides.y !== undefined) { const [x, y] = at(sheet.left, guides.y); Object.assign(gy.current.style, { left: `${x}px`, top: `${y}px`, width: `${sheet.width}px` }); }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, screen, canvas, guides.x, guides.y]);
  if (!sels.length) return null;
  const one = sels.length === 1;
  const grab = (mode: "size" | "turn") => (e: RPointerEvent) => { e.preventDefault(); e.stopPropagation(); start(e, sels, mode); };
  return (
    <>
      {guides.x !== undefined && <div ref={gx} className="sel-guide sel-guide-x" />}
      {guides.y !== undefined && <div ref={gy} className="sel-guide sel-guide-y" />}
      <div ref={many} className="sel-many">{sels.map((s, i) => <span key={i} />)}</div>
      <div ref={bar} className="sel-tools" onPointerDown={(e) => e.stopPropagation()}>{readout ? <span className="sel-read">{readout}</span> : tools}</div>
      <div ref={box} className="sel-box">
        {one && <span className="sel-h sel-turn" title="Drag to turn (hold Shift for steps of 15°)" onPointerDown={grab("turn")}><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4" /></svg></span>}
        {one && <span className="sel-h sel-size" title="Drag to resize" onPointerDown={grab("size")} />}
      </div>
    </>
  );
}

// Typing straight on the page: a box laid over the text, with the same font, size and turn.
export function InlineEdit({ canvas, el, value, rtl, multiline, onChange, onDone }: { canvas: RefObject<HTMLDivElement | null>; el: HTMLElement; value: string; rtl: boolean; multiline: boolean; onChange: (v: string) => void; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(value);
  const done = useRef(false);
  useEffect(() => {
    const b = box.current, c = canvas.current;
    if (!b || !c) return;
    const cs = getComputedStyle(el);
    const { k } = turnOf(el);
    const own = parseFloat(cs.scale) || 1;
    const z = k / own;
    b.textContent = value;
    b.style.fontFamily = cs.fontFamily; b.style.fontWeight = cs.fontWeight; b.style.fontStyle = cs.fontStyle;
    b.style.fontSize = `${parseFloat(cs.fontSize) * k}px`; b.style.textTransform = cs.textTransform;
    b.style.letterSpacing = cs.letterSpacing === "normal" ? "normal" : `${parseFloat(cs.letterSpacing) * k}px`;
    b.style.lineHeight = cs.lineHeight === "normal" ? "1.2" : `${parseFloat(cs.lineHeight) * k}px`;
    const color = cs.color.replace(/\s/g, "");
    b.style.color = /rgba\(.*,0\)$|transparent/.test(color) || cs.webkitTextFillColor?.includes("0)") ? "#5f4a7d" : cs.color;
    el.style.visibility = "hidden";
    b.focus();
    const range = document.createRange(); range.selectNodeContents(b);
    const s = getSelection(); s?.removeAllRanges(); s?.addRange(range);
    let raf = 0;
    const tick = () => {
      const r = el.getBoundingClientRect(), cr = c.getBoundingClientRect(), t = turnOf(el);
      b.style.minWidth = `${Math.max(el.offsetWidth * z * own, 60)}px`;
      b.style.left = `${r.left + r.width / 2 - cr.left + c.scrollLeft}px`;
      b.style.top = `${r.top + r.height / 2 - cr.top + c.scrollTop}px`;
      b.style.rotate = `${t.deg}deg`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); el.style.visibility = ""; };
    // The box is set up once per element; typing does not rebuild it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [el]);
  const finish = (keep: boolean) => {
    if (done.current) return;
    done.current = true;
    if (!keep) onChange(first.current);
    onDone();
  };
  return (
    <div ref={box} className="inline-edit" contentEditable suppressContentEditableWarning dir={rtl ? "rtl" : "ltr"} role="textbox" aria-label="Edit text" aria-multiline={multiline}
      onInput={(e) => onChange((e.currentTarget.innerText ?? "").replace(/\n$/, ""))}
      onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); finish(false); }
        // Enter finishes; Shift+Enter starts a new line where the text allows it.
        else if (e.key === "Enter" && !(multiline && e.shiftKey)) { e.preventDefault(); finish(true); }
      }}
      onBlur={() => finish(true)}
      onPointerDown={(e) => e.stopPropagation()} />
  );
}
