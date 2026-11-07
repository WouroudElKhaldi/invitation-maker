"use client";
import type { CSSProperties } from "react";
import type { Invitation, Lang, Layer } from "@/lib/types";
import { SHAPES, paintCss, posOf, textPaint } from "@/lib/canvas";
import { ORNAMENTS } from "@/lib/ornaments";

const pick = (v: { en: string; ar: string } | undefined, lang: Lang) => (v ? v[lang] || v[lang === "ar" ? "en" : "ar"] : "");

// A painted mask: the shape comes from the picture, the color from the paint.
function Mask({ url, ratio, layer, fallback }: { url: string; ratio: number; layer: Layer; fallback: "foil" | "accent" }) {
  const style = {
    aspectRatio: String(ratio),
    WebkitMaskImage: url, maskImage: url,
    background: paintCss(layer.paint, fallback === "foil" ? { mode: "foil", foil: "gold" } : { mode: "accent" }),
  } as CSSProperties;
  return <div className="ly-mask" style={style} />;
}

function Body({ l, lang }: { l: Layer; lang: Lang }) {
  switch (l.kind) {
    case "text": {
      const text = pick(l.text, lang);
      return <div className={`ly-words ${l.caps ? "caps" : ""}`} dir="auto" style={{ fontFamily: `"${l.font || "Cormorant Garamond"}", serif`, fontSize: `${l.size ?? 6}cqi`, fontWeight: l.weight ?? 400, fontStyle: l.italic ? "italic" : "normal", letterSpacing: `${(l.spacing ?? 0) / 100}em`, ...textPaint(l.paint) }}>{text || " "}</div>;
    }
    case "image": return l.src ? <img className="ly-img" src={l.src} alt="" draggable={false} /> : null;
    case "shape": {
      const s = SHAPES.find((x) => x.id === l.ref) ?? SHAPES[0];
      return <Mask url={s.mask} ratio={s.ratio} layer={l} fallback="accent" />;
    }
    case "ornament": {
      const o = ORNAMENTS.find((x) => x.id === l.ref);
      return <Mask url={`url(/orn/${l.ref}.webp)`} ratio={o?.ratio ?? 1} layer={l} fallback="foil" />;
    }
    default: {
      const file = `/art/${l.ref}${l.kind === "bloom" ? "-mini" : ""}.webp`;
      if (l.paint?.mode && l.paint.mode !== "natural") return <Mask url={`url(${file})`} ratio={1} layer={l} fallback="foil" />;
      const filter = [l.hue ? `hue-rotate(${l.hue}deg)` : "", l.sat !== undefined && l.sat !== 100 ? `saturate(${l.sat}%)` : "", l.light !== undefined && l.light !== 100 ? `brightness(${l.light}%)` : ""].filter(Boolean).join(" ");
      return <img className="ly-img" src={file} alt="" draggable={false} style={filter ? { filter } : undefined} />;
    }
  }
}

export function LayerView({ l: base, lang, inv }: { l: Layer; lang: Lang; inv: Invitation }) {
  const l = posOf(base, inv.design, lang);
  const style: CSSProperties = {
    left: `${l.x}%`, top: `${l.y}cqi`, width: `${l.w}%`,
    transform: `translate(-50%, -50%) rotate(${l.r ?? 0}deg) scale(${l.flip ? -1 : 1}, ${l.flipY ? -1 : 1})`,
    ...(l.o !== undefined && l.o !== 1 ? { opacity: l.o } : {}),
    ...(l.shadow ? { filter: "drop-shadow(0 6px 10px rgb(30 20 40 / .28))" } : {}),
  };
  return <div className={`ly ly-${l.kind} ${l.back ? "ly-back" : ""} ${l.hide ? "ly-hidden" : ""}`} data-ly={l.id} data-group={l.group || undefined} style={style}><Body l={l} lang={lang} /></div>;
}

// Every free element that belongs to one part of the page, in stacking order.
export default function Layers({ inv, block, lang }: { inv: Invitation; block: string; lang: Lang }) {
  const list = (inv.design.layers ?? []).filter((l) => l.block === block);
  if (!list.length) return null;
  return <div className="layers">{list.map((l) => <LayerView key={l.id} l={l} lang={lang} inv={inv} />)}</div>;
}
