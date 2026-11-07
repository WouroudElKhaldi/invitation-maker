"use client";
// Moving things by hand on the page: selection, dragging, resizing and turning.
import { useEffect, useRef, useState, type Dispatch, type PointerEvent as RPointerEvent, type RefObject, type SetStateAction } from "react";
import type { Invitation, Layer, Move } from "@/lib/types";

export type Sel = { kind: "mv"; key: string } | { kind: "ly"; id: string } | null;
type SetInv = Dispatch<SetStateAction<Invitation>>;

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const newId = () => Math.random().toString(36).slice(2, 10);

export function findEl(root: HTMLElement | null, sel: Sel): HTMLElement | null {
  if (!root || !sel) return null;
  const el = root.querySelector<HTMLElement>(sel.kind === "ly" ? `[data-ly="${sel.id}"]` : `[data-mv="${CSS.escape(sel.key)}"]`);
  // A corner piece sits in a full size wrapper; the piece itself is what is seen.
  if (el?.classList.contains("mv-wrap")) return (el.firstElementChild as HTMLElement) ?? el;
  return el;
}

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

export const setMove = (setInv: SetInv, key: string, patch: Move | null) => setInv((v) => {
  const moves = { ...v.design.moves };
  const next = patch === null ? undefined : tidy({ ...moves[key], ...patch });
  if (next) moves[key] = next; else delete moves[key];
  return { ...v, design: { ...v.design, moves } };
});
export const setLayer = (setInv: SetInv, id: string, patch: Partial<Layer>) =>
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).map((l) => (l.id === id ? { ...l, ...patch } : l)) } }));
export const removeLayer = (setInv: SetInv, id: string) =>
  setInv((v) => ({ ...v, design: { ...v.design, layers: (v.design.layers ?? []).filter((l) => l.id !== id) } }));
export const restack = (setInv: SetInv, id: string, to: "front" | "back" | "up" | "down") => setInv((v) => {
  const list = [...(v.design.layers ?? [])];
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) return v;
  const [l] = list.splice(i, 1);
  const j = to === "front" ? list.length : to === "back" ? 0 : clamp(i + (to === "up" ? 1 : -1), 0, list.length);
  list.splice(j, 0, l);
  return { ...v, design: { ...v.design, layers: list } };
});
export const duplicate = (setInv: SetInv, id: string): string => {
  const fresh = newId();
  setInv((v) => {
    const list = [...(v.design.layers ?? [])];
    const i = list.findIndex((l) => l.id === id);
    if (i < 0) return v;
    list.splice(i + 1, 0, { ...structuredClone(list[i]), id: fresh, x: list[i].x + 4, y: list[i].y + 4, lock: false });
    return { ...v, design: { ...v.design, layers: list } };
  });
  return fresh;
};

type Mode = "move" | "size" | "turn";

export function useArrange({ screen, inv, setInv, sel, setSel, onPick }: { screen: RefObject<HTMLDivElement | null>; inv: Invitation; setInv: SetInv; sel: Sel; setSel: (s: Sel) => void; onPick: (s: Sel) => void }) {
  const [guide, setGuide] = useState<{ x?: boolean; y?: boolean }>({});
  const live = useRef(inv);
  live.current = inv;

  const start = (e: { clientX: number; clientY: number }, s: NonNullable<Sel>, mode: Mode) => {
    const el = findEl(screen.current, s);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const sheet = el.closest(".sheet") as HTMLElement | null;
    const block = el.closest("[data-block]") as HTMLElement | null;
    if (!sheet || !block) return;
    const sr = sheet.getBoundingClientRect(), br = block.getBoundingClientRect();
    const unit = sr.width / 100;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const layer = s.kind === "ly" ? live.current.design.layers?.find((l) => l.id === s.id) : undefined;
    const move = s.kind === "mv" ? live.current.design.moves?.[s.key] ?? {} : {};
    if (layer?.lock) return;
    let moved = false, frame = 0;
    const onMove = (ev: PointerEvent) => {
      let dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (mode === "move") {
          // Snaps to the middle of the page, across and down the part it is in.
          const midX = sr.left + sr.width / 2, midY = br.top + br.height / 2;
          const g = { x: Math.abs(cx + dx - midX) < 6, y: Math.abs(cy + dy - midY) < 6 };
          if (g.x) dx = midX - cx;
          if (g.y) dy = midY - cy;
          setGuide(g);
          if (layer) setLayer(setInv, layer.id, { x: round(layer.x + (dx / br.width) * 100), y: round(layer.y + dy / unit) });
          else if (s.kind === "mv") setMove(setInv, s.key, { x: round((move.x ?? 0) + dx / unit), y: round((move.y ?? 0) + dy / unit) });
        } else if (mode === "size") {
          const f = Math.hypot(ev.clientX - cx, ev.clientY - cy) / (Math.hypot(e.clientX - cx, e.clientY - cy) || 1);
          if (layer) setLayer(setInv, layer.id, layer.kind === "text" ? { size: round(clamp((layer.size ?? 6) * f, .8, 60)), w: round(clamp(layer.w * f, 5, 160)) } : { w: round(clamp(layer.w * f, 1, 300)) });
          else if (s.kind === "mv") setMove(setInv, s.key, { s: round(clamp((move.s ?? 1) * f, .1, 8)) });
        } else {
          const a0 = Math.atan2(e.clientY - cy, e.clientX - cx), a1 = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          let deg = ((layer ? layer.r ?? 0 : move.r ?? 0) + ((a1 - a0) * 180) / Math.PI + 540) % 360 - 180;
          if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
          else { const near = Math.round(deg / 45) * 45; if (Math.abs(deg - near) < 4) deg = near; }
          if (layer) setLayer(setInv, layer.id, { r: round(deg, 1) });
          else if (s.kind === "mv") setMove(setInv, s.key, { r: round(deg, 1) });
        }
      });
    };
    const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); setGuide({}); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const t = e.target as HTMLElement;
    if (t.closest(".lang-switch, .opening, .music, .top-tools")) return;
    const hit = t.closest<HTMLElement>("[data-ly], [data-mv]");
    if (!hit) { setSel(null); return; }
    const s: NonNullable<Sel> = hit.dataset.ly ? { kind: "ly", id: hit.dataset.ly } : { kind: "mv", key: hit.dataset.mv! };
    setSel(s);
    onPick(s);
    e.preventDefault();
    start(e, s, "move");
  };

  // Keys: arrows nudge, Delete removes or hides, Escape lets go.
  useEffect(() => {
    if (!sel) return;
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input, textarea, select, [contenteditable]")) return;
      const layer = sel.kind === "ly" ? live.current.design.layers?.find((l) => l.id === sel.id) : undefined;
      const step = e.shiftKey ? 3 : .5;
      const nudge: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (nudge[e.key]) {
        e.preventDefault();
        const [dx, dy] = nudge[e.key];
        if (layer) { if (!layer.lock) setLayer(setInv, layer.id, { x: round(layer.x + dx), y: round(layer.y + dy) }); }
        else if (sel.kind === "mv") { const m = live.current.design.moves?.[sel.key] ?? {}; setMove(setInv, sel.key, { x: round((m.x ?? 0) + dx), y: round((m.y ?? 0) + dy) }); }
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        if (layer) { removeLayer(setInv, layer.id); setSel(null); }
        else if (sel.kind === "mv") setMove(setInv, sel.key, { hide: true });
      } else if (e.key === "Escape") setSel(null);
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && layer) { e.preventDefault(); setSel({ kind: "ly", id: duplicate(setInv, layer.id) }); }
      else if (e.key === "]" && layer) restack(setInv, layer.id, e.ctrlKey ? "front" : "up");
      else if (e.key === "[" && layer) restack(setInv, layer.id, e.ctrlKey ? "back" : "down");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [sel, setInv, setSel]);

  return { onPointerDown, start, guide };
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

// The outline, handles and quick buttons drawn around what is selected.
export function SelectionBox({ screen, canvas, sel, start, guide, tools }: { screen: RefObject<HTMLDivElement | null>; canvas: RefObject<HTMLDivElement | null>; sel: Sel; start: (e: { clientX: number; clientY: number }, s: NonNullable<Sel>, mode: Mode) => void; guide: { x?: boolean; y?: boolean }; tools: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const gx = useRef<HTMLDivElement>(null);
  const gy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = findEl(screen.current, sel), c = canvas.current, b = box.current;
      if (b) {
        if (el && c && el.getClientRects().length) {
          const r = el.getBoundingClientRect(), cr = c.getBoundingClientRect();
          // The outline turns with the element: its own size, scaled and turned like it.
          const { deg, k } = turnOf(el);
          const w = el.offsetWidth * k, h = el.offsetHeight * k;
          b.style.display = "block";
          b.style.left = `${r.left + r.width / 2 - cr.left + c.scrollLeft - w / 2}px`; b.style.top = `${r.top + r.height / 2 - cr.top + c.scrollTop - h / 2}px`;
          b.style.width = `${w}px`; b.style.height = `${h}px`;
          b.style.rotate = `${deg}deg`;
          b.dataset.deg = String(Math.round(((deg % 360) + 540) % 360 - 180));
          // The quick buttons stay upright, just above everything the element covers.
          if (bar.current) { bar.current.style.display = "flex"; bar.current.style.left = `${r.left + r.width / 2 - cr.left + c.scrollLeft}px`; bar.current.style.top = `${Math.min(r.top, r.top + r.height / 2 - h / 2) - cr.top + c.scrollTop - 46}px`; }
          const sheet = el.closest(".sheet")?.getBoundingClientRect(), block = el.closest("[data-block]")?.getBoundingClientRect();
          if (sheet && gx.current) { gx.current.style.left = `${sheet.left - cr.left + c.scrollLeft + sheet.width / 2}px`; gx.current.style.top = `${sheet.top - cr.top + c.scrollTop}px`; gx.current.style.height = `${Math.min(sheet.height, 4000)}px`; }
          if (sheet && block && gy.current) { gy.current.style.top = `${block.top - cr.top + c.scrollTop + block.height / 2}px`; gy.current.style.left = `${sheet.left - cr.left + c.scrollLeft}px`; gy.current.style.width = `${sheet.width}px`; }
        } else { b.style.display = "none"; if (bar.current) bar.current.style.display = "none"; }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [sel, screen, canvas]);
  if (!sel) return null;
  const grab = (mode: Mode) => (e: RPointerEvent) => { e.preventDefault(); e.stopPropagation(); start(e, sel, mode); };
  return (
    <>
      {guide.x && <div ref={gx} className="sel-guide sel-guide-x" />}
      {guide.y && <div ref={gy} className="sel-guide sel-guide-y" />}
      <div ref={bar} className="sel-tools" onPointerDown={(e) => e.stopPropagation()}>{tools}</div>
      <div ref={box} className="sel-box">
        <span className="sel-h sel-turn" title="Drag to turn (hold Shift for steps of 15°)" onPointerDown={grab("turn")}><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4" /></svg></span>
        <span className="sel-h sel-size" title="Resize" onPointerDown={grab("size")} />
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
