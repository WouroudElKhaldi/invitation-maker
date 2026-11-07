// All artwork here is original SVG drawn in code, tinted by the chosen palette.
import type { ReactNode } from "react";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Motif({ id, size = 56 }: { id: string; size?: number }) {
  const s: Record<string, ReactNode> = {
    rings: <g fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="24" cy="38" r="16" /><circle cx="41" cy="38" r="16" /><path strokeWidth="1.6" d="m41 14-5-6 2-3h6l2 3z" /></g>,
    olive: <g fill="currentColor"><path fill="none" stroke="currentColor" strokeWidth="1.8" d="M8 56C22 46 38 28 56 8" />{[[20, 37, -66], [25, 41, 30], [31, 25, -66], [36, 30, 30], [42, 15, -66], [47, 20, 30]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="3.4" ry="8.5" transform={`rotate(${r} ${x} ${y})`} />)}</g>,
    star: <path fill="currentColor" d="M32 2c2.4 17 12.4 27.5 30 30-17.6 2.5-27.6 13-30 30-2.4-17-12.4-27.5-30-30C19.600 29.500 29.600 19 32 2z" />,
    heart: <path fill="currentColor" d="M32 57S6 41 6 22c0-9 7-15 14.500-15C26 7 30 10 32 14c2-4 6-7 11.500-7C51 7 58 13 58 22c0 19-26 35-26 35z" />,
    balloons: <g fill="currentColor"><ellipse cx="22" cy="20" rx="13" ry="16" /><ellipse cx="43" cy="26" rx="12" ry="15" opacity=".6" /><path fill="none" stroke="currentColor" strokeWidth="1.5" d="M22 36c-2 8 8 12 8 24M43 41c2 7-11 10-13 19" /></g>,
    cap: <g fill="currentColor"><path d="M32 12 2 26l30 14 30-14z" /><path d="M14 36v11c9 8 27 8 36 0V36L32 44.500z" /><path fill="none" stroke="currentColor" strokeWidth="2" d="M57 28v18" /></g>,
    mandala: <g fill="none" stroke="currentColor" strokeWidth="1.4">{range(12).map((i) => <path key={i} transform={`rotate(${i * 30} 32 32)`} d="M32 32c-5-7-5-17 0-27 5 10 5 20 0 27z" />)}<circle cx="32" cy="32" r="6" fill="currentColor" stroke="none" /></g>,
  };
  if (!s[id]) return null;
  return <svg className="motif" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">{s[id]}</svg>;
}

function Blossom({ x, y, r, rot = 0, tint = "var(--accent2)" }: { x: number; y: number; r: number; rot?: number; tint?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 1].map((layer) => range(6).map((i) => (
        <ellipse key={`${layer}${i}`} cx="0" cy={-r * (layer ? 0.42 : 0.66)} rx={r * (layer ? 0.28 : 0.42)} ry={r * (layer ? 0.42 : 0.62)}
          transform={`rotate(${i * 60 + layer * 30})`} fill={tint} opacity={layer ? 0.75 : 0.42} />
      )))}
      <circle r={r * 0.2} fill="var(--accent)" opacity=".85" />
    </g>
  );
}

function Leaf({ x, y, s, rot }: { x: number; y: number; s: number; rot: number }) {
  return <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M0 0C8-9 8-24 0-34-8-24-8-9 0 0z" fill="var(--accent)" opacity=".62" />;
}

export function FloralCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 220" aria-hidden="true">
      <g fill="none" stroke="var(--accent)" strokeWidth="1.3" opacity=".7">
        <path d="M0 8C50 12 112 26 196 12" /><path d="M8 0C12 50 26 112 12 196" /><path d="M30 18c24 26 48 42 92 56" /><path d="M18 30c26 24 42 48 56 92" />
      </g>
      {[[60, 16, 112], [98, 19, 96], [138, 18, 76], [176, 15, 112], [16, 60, 158], [19, 98, 174], [18, 138, 194], [15, 176, 158], [82, 50, 130], [50, 82, 140]].map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} s={0.68 + (i % 3) * 0.1} rot={r} />
      ))}
      {[[46, 8, 40], [118, 11, 55], [160, 23, 28], [8, 46, -40], [11, 118, -55], [23, 160, -28], [70, 34, 10], [34, 70, -10]].map(([x, y, r], i) => (
        <Leaf key={`b${i}`} x={x} y={y} s={0.55} rot={r} />
      ))}
      <Blossom x={36} y={36} r={30} />
      <Blossom x={92} y={40} r={17} rot={18} tint="var(--accent)" />
      <Blossom x={40} y={92} r={17} rot={40} tint="var(--accent)" />
      <Blossom x={138} y={32} r={11} rot={8} />
      <Blossom x={32} y={138} r={11} rot={24} />
    </svg>
  );
}

export function ArchFrame() {
  return (
    <svg className="arch" viewBox="0 0 300 440" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="var(--accent)" vectorEffect="non-scaling-stroke">
        <path strokeWidth="1.6" d="M8 440V168C8 96 104 72 150 8c46 64 142 88 142 160v272" />
        <path strokeWidth=".8" d="M20 440V172c0-66 92-90 130-146 38 56 130 80 130 146v268" />
      </g>
    </svg>
  );
}

export function LancetFrame() {
  return (
    <svg className="arch" viewBox="0 0 300 440" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="var(--accent)">
        <path strokeWidth="1.6" d="M10 440V150C10 80 90 28 150 8c60 20 140 72 140 142v290" />
        <path strokeWidth=".8" d="M22 440V154c0-62 72-108 128-128 56 20 128 66 128 128v286" />
      </g>
    </svg>
  );
}

export function StarField({ id }: { id: string }) {
  return (
    <svg className="starfield" aria-hidden="true">
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M36 8h0l8.200 8.200H56v11.600L64 36l-8 8.200V56H44.200L36 64l-8.200-8H16V44.200L8 36l8-8.200V16.200h11.800z" />
            <rect x="20" y="20" width="32" height="32" transform="rotate(45 36 36)" />
            <path d="M0 0 8 8M72 0l-8 8M0 72l8-8M72 72l-8-8" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function LanternString({ motif }: { motif: string }) {
  const icon = motif === "none" ? "star" : motif;
  const items = [[12, 34, 34], [31, 64, 26], [50, 28, 42], [69, 58, 26], [88, 38, 34]];
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0 2Q25 22 50 8T100 2" fill="none" stroke="var(--accent)" strokeWidth=".35" /></svg>
      {items.map(([x, drop, size], i) => (
        <span key={i} style={{ insetInlineStart: `${x}%`, height: drop }}><i /><Motif id={i % 2 ? "star" : icon} size={size} /></span>
      ))}
    </div>
  );
}

export function Divider({ theme, motif }: { theme: string; motif: string }) {
  if (theme === "modern" || theme === "botanical") return <div className="divider plain" aria-hidden="true" />;
  const center =
    theme === "garden" ? <svg viewBox="0 0 64 28" width="64" height="28"><Blossom x={32} y={14} r={11} /><Leaf x={18} y={15} s={0.42} rot={-90} /><Leaf x={46} y={15} s={0.42} rot={90} /></svg>
    : theme === "festive" ? <Motif id={motif === "none" ? "star" : "star"} size={18} />
    : <svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" strokeWidth="1.4" d="M12 1l3.200 3.200h4.600v4.600L23 12l-3.200 3.200v4.600h-4.600L12 23l-3.200-3.200H4.200v-4.600L1 12l3.200-3.200V4.200h4.600z" /></svg>;
  return <div className="divider" aria-hidden="true"><span />{center}<span /></div>;
}

function SprigPath({ x, y, rot, scale = 1 }: { x: number; y: number; rot: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M0 0C10-70 2-140-6-210" fill="none" stroke="var(--accent)" strokeWidth="1.1" opacity=".7" />
      {range(9).map((i) => {
        const t = (i + 1) / 10, py = -t * 208, px = Math.sin(t * 3) * 7, s = 1 - t * 0.5;
        return [-1, 1].map((d) => (
          <path key={`${i}${d}`} transform={`translate(${px} ${py}) rotate(${d * (58 + (i % 3) * 7)}) scale(${s})`}
            d="M0 0C11-8 13-29 0-40-13-29-11-8 0 0z" fill="var(--accent)" opacity={d > 0 ? 0.3 : 0.42} />
        ));
      })}
    </g>
  );
}

export function BotanicalCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 260 260" aria-hidden="true">
      <SprigPath x={0} y={46} rot={78} />
      <SprigPath x={46} y={0} rot={112} scale={0.92} />
      <SprigPath x={10} y={12} rot={132} scale={0.8} />
      <Blossom x={40} y={40} r={27} />
      <Blossom x={88} y={22} r={16} rot={20} />
      <Blossom x={22} y={88} r={15} rot={40} />
    </svg>
  );
}

export function SilkBow() {
  return (
    <svg className="bow" viewBox="0 0 240 262" aria-hidden="true">
      <defs>
        <linearGradient id="silk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--accent2) 45%, white)" }} /><stop offset=".42" style={{ stopColor: "var(--accent2)" }} /><stop offset=".7" style={{ stopColor: "color-mix(in srgb, var(--accent2) 55%, white)" }} /><stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--accent2) 78%, var(--accent))" }} />
        </linearGradient>
        <linearGradient id="fold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.04 }} /><stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0.34 }} />
        </linearGradient>
      </defs>
      <g fill="url(#silk)" stroke="var(--accent)" strokeOpacity=".3" strokeWidth=".7">
        <path d="M112 100C100 150 74 204 44 252l32-9 13 18c20-52 30-108 33-158z" />
        <path d="M128 100c12 50 38 104 68 152l-32-9-13 18c-20-52-30-108-33-158z" />
        <path d="M120 90C92 48 38 28 15 46 0 60 4 112 26 126c30 14 72-12 94-30z" />
        <path d="M120 90c28-42 82-62 105-44 15 14 11 66-11 80-30 14-72-12-94-30z" />
      </g>
      <path d="M120 90C94 64 58 54 34 62c26 2 56 14 86 34z" fill="url(#fold)" />
      <path d="M120 90c26-26 62-36 86-28-26 2-56 14-86 34z" fill="url(#fold)" transform="matrix(-1 0 0 1 240 0) translate(0 0)" opacity=".6" />
      <rect x="105" y="77" width="30" height="33" rx="12" fill="url(#silk)" stroke="var(--accent)" strokeOpacity=".36" strokeWidth=".8" />
    </svg>
  );
}
