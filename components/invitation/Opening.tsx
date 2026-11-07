"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Invitation, L, Lang, PageGuest } from "@/lib/types";
import { LABELS, decorOf } from "@/lib/catalog";
import { Motif, SilkBow, StarField } from "./Ornaments";
import { DecorMini, DecorPiece } from "./Decor";
import "./opening.css";

const pick = (v: L | undefined, lang: Lang) => (v ? v[lang]?.trim() || v[lang === "ar" ? "en" : "ar"]?.trim() || "" : "");
const label = (inv: Invitation, key: string, lang: Lang) => pick(inv.labels?.[key], lang) || LABELS[key].text[lang];

// How long each opening takes, in seconds at normal speed. The page shows when it ends.
const LENGTH: Record<string, number> = { envelope: 2.7, seal: 2.1, ribbon: 2.2, book: 2.1, swing: 2.1, curtain: 2.3, "curtain-up": 2.1, petals: 2.2, blinds: 2.1, roll: 2.1 };
// Openings made of two leaves that part, and the sides each one shows of a photo.
const PAIRS: Record<string, [string, string]> = { ribbon: ["left", "right"], doors: ["left", "right"], swing: ["left", "right"], curtain: ["left", "right"], updown: ["top", "bottom"], fold: ["top", "bottom"], diagonal: ["left", "right"] };

// The edge of a wax seal: a round, pressed a little unevenly.
const WAX = (() => {
  const f = (n: number) => n.toFixed(1);
  const pts = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const r = 92 + 3.6 * Math.sin(3 * a) + 2.4 * Math.sin(7 * a + 1) + 1.6 * Math.sin(13 * a + 2);
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[39], pts[0]).map(f).join(" ")}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % 40]); d += `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`; });
  return `${d}Z`;
})();

function WaxSeal({ text, children }: { text: string; children?: ReactNode }) {
  const size = text.length <= 1 ? 78 : text.length <= 3 ? 58 : text.length <= 5 ? 44 : 34;
  const face = (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id="op-wax" cx=".36" cy=".3" r=".8">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--accent) 55%, white)" }} />
          <stop offset=".45" style={{ stopColor: "var(--accent)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--accent) 62%, black)" }} />
        </radialGradient>
        <radialGradient id="op-well" cx=".5" cy=".45" r=".6">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--accent) 92%, white)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--accent) 80%, black)" }} />
        </radialGradient>
      </defs>
      <path d={WAX} fill="url(#op-wax)" />
      <circle cx="100" cy="100" r="66" fill="url(#op-well)" />
      <circle cx="100" cy="101.5" r="66" fill="none" stroke="rgb(255 255 255 / .35)" strokeWidth="2" />
      <circle cx="100" cy="98.5" r="66" fill="none" stroke="rgb(0 0 0 / .28)" strokeWidth="2.4" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="rgb(0 0 0 / .18)" strokeWidth="1" strokeDasharray="1.5 4" />
      {text && <>
        <text x="100" y="103" dy=".35em" textAnchor="middle" fontSize={size} fill="rgb(30 10 50 / .4)" style={{ fontFamily: "var(--head)" }}>{text}</text>
        <text x="100" y="100" dy=".35em" textAnchor="middle" fontSize={size} fill="color-mix(in srgb, var(--accent) 22%, white)" style={{ fontFamily: "var(--head)" }}>{text}</text>
      </>}
      <ellipse cx="72" cy="56" rx="26" ry="11" transform="rotate(-32 72 56)" fill="rgb(255 255 255 / .22)" />
    </svg>
  );
  return (
    <span className="op-wax">
      <span className="op-wax-half h1">{face}{!text && children}</span>
      <span className="op-wax-half h2">{face}{!text && children}</span>
    </span>
  );
}

// A sheet of paper: soft colour, fine grain, a hairline frame and the invitation's own flowers.
function Leaf({ className = "", style, flowers = [], frame = true, design }: { className?: string; style?: CSSProperties; flowers?: string[]; frame?: boolean; design: Invitation["design"] }) {
  return (
    <span className={`op-leaf ${className}`} style={style}>
      {design.theme === "arabesque" && !style && <StarField id={`op-${className.replace(/\W/g, "")}`} />}
      {frame && <span className="op-frame" />}
      {!style && flowers.map((s) => <DecorPiece key={s} design={design} spot={s} />)}
      <span className="op-shade" />
    </span>
  );
}

export default function Opening({ inv, lang, guest, onTap, onDone }: { inv: Invitation; lang: Lang; guest?: PageGuest; onTap: () => void; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const design = inv.design;
  const image = design.openingImage;
  // A photo cover cannot be folded into an envelope, so it opens like a seal.
  const kind = image && design.opening === "envelope" ? "seal" : design.opening;
  const speed = (design.motionSpeed || 100) / 100;
  const length = LENGTH[kind] ?? 1.9;
  const a = pick(inv.details.nameA, lang), b = pick(inv.details.nameB, lang);
  const initials = inv.details.nameB.en || inv.details.nameB.ar ? [a, b].filter(Boolean).map((n) => n.trim().charAt(0)).join(lang === "ar" ? " و " : " & ") : a.trim().charAt(0);
  const go = () => {
    if (open) return;
    setOpen(true);
    onTap();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(onDone, reduced ? 0 : length * speed * 1000);
  };
  const pair = PAIRS[kind];
  const photo = (side?: string): CSSProperties | undefined => image ? { backgroundImage: `url(${image})`, backgroundSize: side ? (side === "top" || side === "bottom" ? "100% 200%" : "200% 100%") : "cover", backgroundPosition: side ?? "center" } : undefined;
  const mark = !design.openingMark || design.openingMark === "auto" ? (kind === "ribbon" ? "bow" : "seal") : design.openingMark;
  const artId = decorOf(design).id;
  const names = <>{a}{b && <><i>{lang === "ar" ? "و" : "&"}</i>{b}</>}</>;

  let cover: ReactNode;
  if (kind === "envelope") {
    cover = <>
      <DecorPiece design={design} spot="tl" />
      <DecorPiece design={design} spot="br" />
      <span className="env">
        <span className="env-inside" />
        <span className="env-card">
          <span className="op-frame" />
          <DecorMini id={artId === "none" ? "fa-rose-blush" : artId} size={58} />
          <span className="env-names">{names}</span>
          <span className="env-rule" />
        </span>
        <span className="env-pocket">
          <span className="env-piece pl"><Leaf design={design} frame={false} /></span>
          <span className="env-piece pr"><Leaf design={design} frame={false} /></span>
          <span className="env-piece pb"><Leaf design={design} frame={false} /></span>
        </span>
        <span className="env-flap"><Leaf className="env-face" design={design} frame={false} /><span className="env-liner" /></span>
      </span>
    </>;
  } else if (kind === "blinds" || kind === "corners") {
    const n = kind === "blinds" ? 7 : 4;
    cover = Array.from({ length: n }, (_, i) => <Leaf key={i} className={`op-strip s${i}`} design={design} frame={false} style={{ "--i": i, ...(photo() ?? {}) } as CSSProperties} />);
  } else if (pair) {
    cover = <>
      <Leaf className="l1" design={design} style={photo(pair[0])} flowers={["tl"]} />
      <Leaf className="l2" design={design} style={photo(pair[1])} flowers={["br"]} />
      {kind === "ribbon" && <><span className="op-band b1" /><span className="op-band b2" /></>}
    </>;
  } else {
    cover = <Leaf className="l1" design={design} style={photo()} flowers={["tl", "br"]} />;
  }

  return (
    <button type="button" className={`opening op-${kind} ${open ? "is-open" : ""} ${image ? "has-image" : ""}`} onClick={go} aria-label={label(inv, "open", lang)}>
      <span className="op-cover">{cover}</span>
      {kind === "roll" && <span className="op-roller" />}
      {kind === "ring" && <span className="op-halo" />}
      {kind === "petals" && <span className="op-burst">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ "--a": `${(i * 137.5) % 360}deg`, "--d": `${48 + ((i * 29) % 40)}vmax`, "--s": `${0.7 + ((i * 7) % 6) / 10}`, "--w": `${(i % 6) * 40}ms` } as CSSProperties} />)}</span>}
      <span className="opening-center">
        {mark === "bow" && <span className="op-bow"><SilkBow /></span>}
        {mark === "seal" && <WaxSeal text={initials}>{design.logo ? <img src={design.logo} alt="" /> : <Motif id={design.motif === "none" ? "star" : design.motif} size={40} />}</WaxSeal>}
        {mark === "flower" && <span className="op-flower"><DecorMini id={artId === "none" ? "fa-rose-blush" : artId} size={130} /></span>}
        {mark === "monogram" && <span className="op-mono">{initials}</span>}
        {mark === "names" && <span className="op-names">{names}</span>}
        <span className="op-words">
          {guest && <b className="opening-guest">{label(inv, "dear", lang)} <bdi>{guest.name}</bdi></b>}
          <small className="op-hint">{label(inv, "open", lang)}</small>
        </span>
      </span>
    </button>
  );
}
