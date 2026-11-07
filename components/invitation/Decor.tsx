// Decoration library. All artwork is original SVG drawn in code.
// Colors come from --d1 (main), --d2 (light), --d3 (leaf or line), --d4 (center or detail).
import type { CSSProperties, ReactNode } from "react";
import { moveStyle } from "@/lib/canvas";
import { DECORS, decorOf } from "@/lib/catalog";
import type { Design } from "@/lib/types";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const D1 = "var(--d1)", D2 = "var(--d2)", D3 = "var(--d3)", D4 = "var(--d4)";
const T = (x: number, y: number, r = 0, s = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;

const LEAF = {
  oval: "M0 0C11-8 13-29 0-40-13-29-11-8 0 0z",
  round: "M0 0C16-4 18-26 0-30-18-26-16-4 0 0z",
  narrow: "M0 0C5-10 5-34 0-46-5-34-5-10 0 0z",
  fern: "M0 0C3-6 3-20 0-28-3-20-3-6 0 0z",
  palm: "M0 0C4-20 3-50 0-66-3-50-4-20 0 0z",
  ivy: "M0 0C-4-4-14-4-16-10-11-12-10-14-10-20-6-18-3-20 0-30 3-20 6-18 10-20 10-14 11-12 16-10 14-4 4-4 0 0z",
};
type LeafKind = keyof typeof LEAF;

function Branch({ x, y, rot, len = 210, n = 9, kind = "oval", s = 1, spread = 58 }: { x: number; y: number; rot: number; len?: number; n?: number; kind?: LeafKind; s?: number; spread?: number }) {
  return (
    <g transform={T(x, y, rot, s)}>
      <path d={`M0 0C9 ${-len * 0.33} 2 ${-len * 0.66} -6 ${-len}`} fill="none" stroke={D3} strokeWidth="1.2" opacity=".75" />
      {range(n).map((i) => {
        const t = (i + 1) / (n + 1), py = -t * len, px = Math.sin(t * 3) * 7, k = 1 - t * 0.5;
        return [-1, 1].map((d) => <path key={`${i}${d}`} transform={T(px, py, d * (spread + (i % 3) * 7), k)} d={LEAF[kind]} fill={D3} opacity={d > 0 ? 0.42 : 0.62} />);
      })}
    </g>
  );
}

const Greens = ({ kind, n = 9, spread }: { kind: LeafKind; n?: number; spread?: number }) => (
  <>
    <Branch x={0} y={34} rot={96} kind={kind} n={n} spread={spread} />
    <Branch x={34} y={0} rot={166} kind={kind} n={n} spread={spread} />
    <Branch x={12} y={12} rot={131} len={175} kind={kind} n={n - 1} s={0.9} spread={spread} />
  </>
);

function Petals({ n, r, w, fill, op = 1, turn = 0 }: { n: number; r: number; w: number; fill: string; op?: number; turn?: number }) {
  return <>{range(n).map((i) => <ellipse key={i} cy={-r} rx={w} ry={r} fill={fill} opacity={op} transform={`rotate(${(i * 360) / n + turn})`} />)}</>;
}

const Blossom = ({ r }: { r: number }) => (
  <>
    <Petals n={6} r={r * 0.6} w={r * 0.42} fill={D1} op={0.6} />
    <Petals n={6} r={r * 0.4} w={r * 0.27} fill={D2} op={0.9} turn={30} />
    <circle r={r * 0.17} fill={D4} />
    {range(7).map((i) => <circle key={i} cx={Math.cos(i * 0.9) * r * 0.27} cy={Math.sin(i * 0.9) * r * 0.27} r={r * 0.03} fill={D4} />)}
  </>
);

const Rose = ({ r }: { r: number }) => (
  <>
    <Petals n={5} r={r * 0.56} w={r * 0.56} fill={D1} op={0.75} />
    <Petals n={5} r={r * 0.4} w={r * 0.44} fill={D2} op={0.85} turn={36} />
    <circle r={r * 0.42} fill={D1} />
    {range(5).map((k) => {
      const R = r * (0.1 + k * 0.085);
      return <path key={k} d={`M${-R} 0A${R} ${R} 0 0 1 ${R * 0.5} ${-R * 0.86}`} transform={`rotate(${k * 74})`} fill="none" stroke={D4} strokeWidth={r * 0.035} opacity=".55" strokeLinecap="round" />;
    })}
  </>
);

const RUFFLE = "M0 0C.34-.2.5-.62.32-.9.22-1.02.1-.94 0-1.02-.1-.94-.22-1.02-.32-.9-.5-.62-.34-.2 0 0z";
const Peony = ({ r }: { r: number }) => (
  <>
    {([[1, 9, 0, 0.6], [0.8, 8, 20, 0.85], [0.6, 7, 8, 0.75], [0.4, 6, 30, 0.95]] as const).map(([k, n, turn, op], layer) => range(n).map((i) => (
      <path key={`${layer}${i}`} d={RUFFLE} fill={layer % 2 ? D2 : D1} opacity={op} transform={`rotate(${(i * 360) / n + turn}) scale(${r * k * 1.05})`} />
    )))}
    {range(8).map((i) => <circle key={i} cx={Math.cos(i * 0.8) * r * 0.1} cy={Math.sin(i * 0.8) * r * 0.1} r={r * 0.035} fill={D4} />)}
  </>
);

const Daisy = ({ r }: { r: number }) => (
  <>
    <Petals n={14} r={r * 0.5} w={r * 0.13} fill={D2} />
    <Petals n={14} r={r * 0.42} w={r * 0.06} fill={D1} op={0.5} />
    <circle r={r * 0.24} fill={D4} />
  </>
);

const NOTCH = "M0 0C.5-.25.56-.8.13-1L0-.86-.13-1C-.56-.8-.5-.25 0 0z";
const Cherry = ({ r }: { r: number }) => (
  <>
    {range(5).map((i) => <path key={i} d={NOTCH} fill={D2} transform={`rotate(${i * 72}) scale(${r})`} />)}
    {range(5).map((i) => <path key={`c${i}`} d={NOTCH} fill={D1} opacity=".5" transform={`rotate(${i * 72}) scale(${r * 0.55})`} />)}
    {range(9).map((i) => { const a = i * 0.7, d = r * 0.36; return <g key={`s${i}`}><path d={`M0 0L${Math.cos(a) * d} ${Math.sin(a) * d}`} stroke={D4} strokeWidth={r * 0.016} /><circle cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * 0.032} fill={D4} /></g>; })}
  </>
);

const STAR5 = "M0 0C.3-.35.28-.8 0-1-.28-.8-.3-.35 0 0z";
const Jasmine = ({ r }: { r: number }) => (
  <>
    {range(5).map((i) => <path key={i} d={STAR5} fill={D2} stroke={D1} strokeWidth={0.02} transform={`rotate(${i * 72}) scale(${r})`} />)}
    {range(5).map((i) => <path key={`b${i}`} d={STAR5} fill={D1} opacity=".35" transform={`rotate(${i * 72}) scale(${r * 0.5})`} />)}
    <circle r={r * 0.09} fill={D4} />
  </>
);

const Anemone = ({ r }: { r: number }) => (
  <>
    <Petals n={7} r={r * 0.52} w={r * 0.42} fill={D1} op={0.55} />
    <Petals n={7} r={r * 0.46} w={r * 0.34} fill={D2} turn={26} />
    <circle r={r * 0.2} fill={D4} />
    {range(16).map((i) => <circle key={i} cx={Math.cos(i * 0.393) * r * 0.31} cy={Math.sin(i * 0.393) * r * 0.31} r={r * 0.024} fill={D4} />)}
  </>
);

const Tulip = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0C3 40-2 80 2 130" fill="none" stroke={D3} strokeWidth="3" />
    <path d="M2 120C-20 96-30 70-24 40-8 62 0 88 2 120z" fill={D3} opacity=".6" />
    <path d="M0 2C-26-6-30-44-20-62-10-50-4-46 0-62 4-46 10-50 20-62 30-44 26-6 0 2z" fill={D1} />
    <path d="M0 2C-12-14-12-42 0-62 12-42 12-14 0 2z" fill={D2} opacity=".9" />
  </g>
);

const Lavender = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0C4 60-3 120 2 190" fill="none" stroke={D3} strokeWidth="1.7" />
    <path d="M2 160C-14 136-18 112-14 92 0 112 2 136 2 160z" fill={D3} opacity=".5" />
    {range(10).map((i) => [-1, 0, 1].map((d) => <ellipse key={`${i}${d}`} cx={d * (7 - i * 0.28)} cy={i * 8 - 2} rx={3.8} ry={5.6} fill={(i + d) % 2 ? D1 : D2} transform={`rotate(${d * 26} ${d * 7} ${i * 8})`} opacity=".95" />))}
  </g>
);

const Butterfly = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d} 1)`}>
        <path d="M1-2C8-26 34-34 42-20 46-8 26 6 1 4z" fill={D1} opacity=".9" />
        <path d="M1 3C20 6 36 12 30 26 24 36 8 30 1 8z" fill={D2} />
        <path d="M6-4C14-16 28-22 36-17" fill="none" stroke={D4} strokeWidth=".8" opacity=".6" />
        <circle cx="31" cy="-16" r="3" fill={D2} /><circle cx="20" cy="20" r="2.4" fill={D1} />
        <path d="M0-12C4-22 8-26 12-27" fill="none" stroke={D4} strokeWidth=".9" />
      </g>
    ))}
    <ellipse cy="2" rx="2" ry="13" fill={D4} />
  </g>
);

const Heart = ({ s = 1, fill = D1, op = 1 }: { s?: number; fill?: string; op?: number }) => <path transform={`scale(${s})`} fill={fill} opacity={op} d="M0 22S-24 7-24-10C-24-19-17-24-10-24-5-24-2-21 0-17 2-21 5-24 10-24 17-24 24-19 24-10 24 7 0 22 0 22z" />;
const Sparkle = ({ s = 1, fill = D1 }: { s?: number; fill?: string }) => <path transform={`scale(${s})`} fill={fill} d="M0-24C2-8 8-2 24 0 8 2 2 8 0 24-2 8-8 2-24 0-8-2-2-8 0-24z" />;
const Pearl = ({ r }: { r: number }) => <><circle r={r} fill={D2} stroke={D1} strokeWidth={r * 0.12} /><circle cx={-r * 0.32} cy={-r * 0.34} r={r * 0.3} fill="#fff" opacity=".85" /></>;

function Balloon({ s = 1, fill = D1 }: { s?: number; fill?: string }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 40C-10 62 10 76 2 104" fill="none" stroke={D3} strokeWidth="1.1" opacity=".7" />
      <path d="M-5 42 5 42 0 35z" fill={fill} />
      <ellipse cy="0" rx="30" ry="37" fill={fill} />
      <ellipse cx="-11" cy="-13" rx="7" ry="11" fill="#fff" opacity=".42" transform="rotate(20 -11 -13)" />
    </g>
  );
}

const Cloud = ({ s = 1, fill = D2 }: { s?: number; fill?: string }) => <path transform={`scale(${s})`} fill={fill} d="M-44 18C-62 18-64-6-44-8-44-28-16-34-6-18 6-34 34-28 32-8 54-10 56 18 36 18z" />;

const Feather = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 110C-2 60 0 10 4-70" fill="none" stroke={D3} strokeWidth="1.5" />
    <path d="M4-70C28-40 34 10 2 62-26 22-26-30 4-70z" fill={D2} />
    <path d="M4-70C28-40 34 10 2 62 2 10 4-30 4-70z" fill={D1} opacity=".55" />
    {range(9).map((i) => <path key={i} d={`M${2 + i * 0.1} ${-50 + i * 12}C8 ${-52 + i * 12} 16 ${-58 + i * 12} 22 ${-64 + i * 13}`} fill="none" stroke={D4} strokeWidth=".55" opacity=".5" />)}
  </g>
);

const Shell = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 34C-14 34-46 8-44-14-40-34-20-44 0-44 20-44 40-34 44-14 46 8 14 34 0 34z" fill={D2} stroke={D1} strokeWidth="1.2" />
    {range(9).map((i) => { const a = -150 + i * 15, rad = (a * Math.PI) / 180; return <path key={i} d={`M0 32L${Math.cos(rad) * 46} ${Math.sin(rad) * 46 - 2}`} stroke={D1} strokeWidth="1" opacity=".6" />; })}
    <path d="M-12 34h24l-5 8h-14z" fill={D1} />
  </g>
);

function BowArt({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M-6 6C-16 40-34 70-54 96L-34 90-26 104C-12 72-4 40-2 8z" fill={D2} stroke={D1} strokeWidth=".7" />
      <path d="M6 6C16 40 34 70 54 96L34 90 26 104C12 72 4 40 2 8z" fill={D2} stroke={D1} strokeWidth=".7" />
      <path d="M0 0C-20-30-62-44-78-32-90-20-86 18-70 28-48 38-18 18 0 4z" fill={D1} />
      <path d="M0 0C20-30 62-44 78-32 90-20 86 18 70 28 48 38 18 18 0 4z" fill={D1} />
      <path d="M0 0C-20-14-46-22-62-16-44-14-22-4 0 4z" fill={D2} opacity=".8" />
      <path d="M0 0C20-14 46-22 62-16 44-14 22-4 0 4z" fill={D2} opacity=".8" />
      <rect x="-11" y="-11" width="22" height="24" rx="9" fill={D2} stroke={D1} strokeWidth=".8" />
    </g>
  );
}

const Place = ({ items, children }: { items: number[][]; children: (r: number, i: number) => ReactNode }) => <>{items.map(([x, y, r, rot = 0], i) => <g key={i} transform={T(x, y, rot)}>{children(r, i)}</g>)}</>;
const trio = [[48, 48, 40, 0], [114, 26, 24, 24], [26, 114, 24, 48]];

function Scatter({ items, draw }: { items: number[][]; draw: (s: number, i: number) => ReactNode }) {
  return <Place items={items}>{draw}</Place>;
}

const ART: Record<string, ReactNode> = {
  blossom: <><Greens kind="oval" /><Place items={trio}>{(r) => <Blossom r={r} />}</Place></>,
  rose: <><Greens kind="round" n={8} /><Place items={trio}>{(r) => <Rose r={r} />}</Place></>,
  peony: <><Greens kind="oval" /><Place items={[[52, 52, 48], [126, 28, 28, 18], [28, 126, 28, 44]]}>{(r) => <Peony r={r} />}</Place></>,
  wildflower: <><Greens kind="fern" n={12} spread={46} /><Place items={[[42, 40, 26], [92, 22, 17], [24, 92, 17], [136, 44, 12], [44, 138, 12], [80, 72, 14]]}>{(r, i) => (i % 2 ? <Daisy r={r} /> : <Anemone r={r} />)}</Place></>,
  cherry: <><path d="M0 26C60 34 120 26 240 8M26 0C34 60 26 120 8 240M30 30C60 60 90 80 150 110" fill="none" stroke={D4} strokeWidth="2.4" opacity=".55" /><Place items={[[44, 34, 26], [96, 34, 22, 30], [150, 22, 18, 60], [34, 96, 22, 12], [34, 150, 18, 44], [88, 72, 18, 20], [200, 14, 12], [14, 200, 12]]}>{(r) => <Cherry r={r} />}</Place></>,
  tulip: <><Place items={[[50, 60, 1, 150], [110, 44, 0.85, 128], [34, 118, 0.85, 172], [170, 28, 0.66, 112], [24, 176, 0.66, 186]]}>{(s) => <Tulip s={s} />}</Place></>,
  lavender: <><Place items={[[150, 150, 1, 135], [186, 104, 1, 120], [104, 186, 1, 150], [222, 52, 0.84, 106], [52, 222, 0.84, 164]]}>{(s) => <Lavender s={s} />}</Place></>,
  daisy: <><Greens kind="narrow" n={7} /><Place items={[[46, 46, 38], [112, 30, 24], [30, 112, 24], [156, 20, 15], [20, 156, 15]]}>{(r) => <Daisy r={r} />}</Place></>,
  jasmine: <><Greens kind="narrow" n={7} /><Place items={[[44, 42, 32], [100, 28, 24, 20], [28, 100, 24, 40], [148, 22, 16, 10], [22, 148, 16, 50], [86, 76, 18, 30]]}>{(r) => <Jasmine r={r} />}</Place></>,
  anemone: <><Greens kind="fern" n={11} spread={50} /><Place items={trio}>{(r) => <Anemone r={r} />}</Place></>,
  eucalyptus: <Greens kind="round" n={9} spread={72} />,
  olive: <><Greens kind="narrow" n={9} spread={44} /><Place items={[[92, 40, 6], [130, 30, 5.4], [40, 92, 6], [30, 130, 5.4], [70, 74, 5], [166, 28, 4.6], [28, 166, 4.6]]}>{(r) => <ellipse rx={r * 0.8} ry={r} fill={D4} />}</Place></>,
  fern: <Greens kind="fern" n={15} spread={68} />,
  palm: <><Branch x={0} y={20} rot={104} len={230} n={8} kind="palm" spread={40} /><Branch x={20} y={0} rot={156} len={230} n={8} kind="palm" spread={40} /></>,
  ivy: <><Branch x={0} y={26} rot={100} len={230} n={6} kind="ivy" spread={72} /><Branch x={26} y={0} rot={160} len={230} n={6} kind="ivy" spread={72} /></>,
  bows: <><path d="M46 44C110 74 150 40 236 60M44 46C74 110 40 150 60 236" fill="none" stroke={D1} strokeWidth="5" opacity=".5" strokeLinecap="round" /><g transform={T(56, 54, -14, 0.82)}><BowArt /></g></>,
  butterflies: <><path d="M26 150C60 110 90 120 110 86S160 40 214 40" fill="none" stroke={D3} strokeWidth="1" strokeDasharray="2 7" opacity=".7" strokeLinecap="round" /><Place items={[[62, 54, 1.05, -18], [150, 44, 0.66, 24], [38, 146, 0.62, -30], [214, 34, 0.42, 34], [108, 110, 0.44, 10]]}>{(s) => <Butterfly s={s} />}</Place></>,
  pearls: <>{[[14, 0, 0, 14, 74, 74, 7.4], [64, 0, 0, 64, 104, 104, 5.6], [124, 0, 0, 124, 120, 120, 4.2]].map(([, , , , cx, cy, r], k) => range(15 + k * 5).map((i, _a, list) => {
    const t = i / (list.length - 1), rad = t * Math.PI / 2, R = cx * 2.05;
    return <g key={`${k}${i}`} transform={T(R * Math.sin(rad) * 1.02, R * Math.cos(rad) * 1.02)}><Pearl r={r * (0.82 + Math.sin(t * Math.PI) * 0.34)} /></g>;
  }))}</>,
  hearts: <Scatter items={[[50, 48, 1.3, -12], [116, 30, 0.8, 14], [34, 118, 0.8, -20], [96, 88, 0.5, 8], [170, 22, 0.5, 16], [22, 172, 0.5, -10], [150, 76, 0.32, 20], [74, 152, 0.32, -14]]} draw={(s, i) => <Heart s={s} fill={i % 2 ? D2 : D1} />} />,
  sparkles: <Scatter items={[[52, 52, 1.5], [118, 36, 0.8], [36, 118, 0.8], [168, 64, 0.5], [64, 168, 0.5], [100, 100, 0.4], [204, 24, 0.42], [24, 204, 0.42]]} draw={(s, i) => <Sparkle s={s} fill={i % 2 ? D4 : D1} />} />,
  balloons: <><g transform={T(116, 74)}><Balloon s={0.8} fill={D2} /></g><g transform={T(50, 58)}><Balloon s={1.02} /></g><g transform={T(172, 52)}><Balloon s={0.6} fill={D4} /></g></>,
  clouds: <><g transform={T(62, 44, 0, 1)}><Cloud /></g><g transform={T(164, 64, 0, 0.66)}><Cloud fill={D1} /></g><g transform={T(50, 124, 0, 0.5)}><Cloud fill={D1} /></g><Scatter items={[[120, 24, 0.3], [212, 28, 0.24], [108, 110, 0.26], [24, 86, 0.2]]} draw={(s) => <Sparkle s={s} fill={D4} />} /></>,
  confetti: <>{range(44).map((i) => {
    const a = (i * 137.5) % 90 * Math.PI / 180, d = 16 + ((i * 53) % 220), x = Math.cos(a) * d, y = Math.sin(a) * d, color = [D1, D2, D4][i % 3], r = (i * 47) % 180;
    return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={3.4} fill={color} /> : i % 3 === 1 ? <rect key={i} x={x} y={y} width="5" height="11" fill={color} transform={`rotate(${r} ${x} ${y})`} /> : <path key={i} d={`M${x} ${y}q5-6 10 0t10 0`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${r} ${x} ${y})`} />;
  })}</>,
  swirls: <g fill="none" stroke={D1} strokeLinecap="round"><path strokeWidth="2.6" d="M12 16C90 8 180 40 226 30 256 22 248-4 226 4 212 12 224 26 236 20" /><path strokeWidth="2.6" d="M16 12C8 90 40 180 30 226 22 256-4 248 4 226 12 212 26 224 20 236" /><path strokeWidth="1.5" stroke={D4} d="M26 26C70 60 92 54 116 88 138 122 104 134 92 112 84 96 104 88 112 100" /><path strokeWidth="1.4" d="M40 22C80 32 104 26 136 44M22 40C32 80 26 104 44 136" /></g>,
  deco: <g fill="none" stroke={D4}>{[60, 84, 108, 124].map((r, i) => <path key={r} d={`M${r} 0A${r} ${r} 0 0 1 0 ${r}`} strokeWidth={i % 2 ? 1 : 2} />)}{range(9).map((i) => { const a = (i + 0.5) * 10 * Math.PI / 180; return <path key={i} d={`M${Math.cos(a) * 60} ${Math.sin(a) * 60}L${Math.cos(a) * 124} ${Math.sin(a) * 124}`} strokeWidth=".6" />; })}<path fill={D1} stroke="none" d="M0 0H42A42 42 0 0 1 0 42z" /></g>,
  watercolor: <g style={{ filter: "blur(9px)" }}><ellipse cx="60" cy="56" rx="86" ry="66" fill={D1} opacity=".55" /><ellipse cx="130" cy="34" rx="74" ry="36" fill={D2} opacity=".8" /><ellipse cx="34" cy="136" rx="38" ry="76" fill={D2} opacity=".8" /><ellipse cx="100" cy="96" rx="46" ry="34" fill={D3} opacity=".24" /><circle cx="180" cy="66" r="16" fill={D1} opacity=".34" /><circle cx="70" cy="190" r="14" fill={D1} opacity=".34" /></g>,
  feathers: <Place items={[[70, 76, 1.05, 128], [138, 54, 0.74, 104], [50, 148, 0.74, 158]]}>{(s) => <Feather s={s} />}</Place>,
  lace: <g>{range(11).map((i) => { const a = (i + 0.5) * (90 / 11) * Math.PI / 180, x = Math.cos(a) * 138, y = Math.sin(a) * 138; return <g key={i} transform={T(x, y, (i + 0.5) * (90 / 11) + 90)}><path d="M-20 0A20 20 0 0 1 20 0z" fill={D2} stroke={D1} strokeWidth="1" transform="rotate(180)" /><circle cy="9" r="3" fill={D1} /></g>; })}<path d="M0 138A138 138 0 0 1 138 0L0 0z" fill={D2} opacity=".62" /><path d="M0 112A112 112 0 0 1 112 0M0 76A76 76 0 0 1 76 0" fill="none" stroke={D1} strokeDasharray="1 7" strokeLinecap="round" strokeWidth="2.6" /><path d="M0 94A94 94 0 0 1 94 0" fill="none" stroke={D1} strokeWidth=".9" /></g>,
  shells: <><Place items={[[64, 54, 1.06, 150], [142, 40, 0.66, 118], [40, 136, 0.66, 190]]}>{(s) => <Shell s={s} />}</Place><Place items={[[110, 92, 6], [122, 104, 4.4], [178, 74, 4], [84, 170, 4]]}>{(r) => <Pearl r={r} />}</Place></>,
};

const MINI: Record<string, ReactNode> = {
  blossom: <Blossom r={28} />, rose: <Rose r={28} />, peony: <Peony r={28} />, wildflower: <Anemone r={26} />, cherry: <Cherry r={28} />, daisy: <Daisy r={28} />, jasmine: <Jasmine r={28} />, anemone: <Anemone r={28} />,
  tulip: <g transform={T(0, 8, 0, 0.42)}><Tulip /></g>,
  lavender: <g transform={T(0, -26, 0, 0.36)}><Lavender /></g>,
  eucalyptus: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="round" spread={72} len={190} n={6} /></g>,
  olive: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="narrow" spread={44} len={190} n={6} /></g>,
  fern: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="fern" spread={68} len={190} n={10} /></g>,
  palm: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="palm" spread={40} len={190} n={6} /></g>,
  ivy: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="ivy" spread={72} len={190} n={5} /></g>,
  bows: <g transform="scale(.34)"><BowArt /></g>, butterflies: <Butterfly s={0.62} />, pearls: <><g transform={T(-15, 0)}><Pearl r={7} /></g><Pearl r={10} /><g transform={T(15, 0)}><Pearl r={7} /></g></>,
  hearts: <Heart s={0.9} />, sparkles: <Sparkle s={1.1} />, balloons: <g transform={T(0, -6, 0, 0.5)}><Balloon /></g>, clouds: <Cloud s={0.5} />,
  confetti: <><circle cx="-14" cy="-6" r="4" fill={D1} /><rect x="2" y="-14" width="6" height="13" fill={D2} transform="rotate(26 5 -8)" /><path d="M-10 12q6-7 12 0t12 0" fill="none" stroke={D4} strokeWidth="2.4" strokeLinecap="round" /></>,
  swirls: <path d="M-26 8C-10-14 8-14 12 0 12 12-6 12-4 0" fill="none" stroke={D1} strokeWidth="2" strokeLinecap="round" />,
  deco: <g fill="none" stroke={D4}><path d="M-24 14A24 24 0 0 1 24 14M-15 14A15 15 0 0 1 15 14" strokeWidth="1.3" /><path d="M0 14V-10M-11 14-17-3M11 14 17-3" strokeWidth=".9" /></g>,
  watercolor: <g style={{ filter: "blur(3px)" }}><ellipse rx="24" ry="15" fill={D1} opacity=".6" /><ellipse cx="9" cy="-3" rx="13" ry="9" fill={D2} /></g>,
  feathers: <g transform="rotate(30) scale(.36)"><Feather /></g>, lace: <g><Petals n={12} r={7} w={6} fill={D2} /><circle r="9" fill={D1} opacity=".5" /></g>, shells: <g transform="scale(.56)"><Shell /></g>,
};

const Magnolia = ({ r }: { r: number }) => (
  <>
    {range(6).map((i) => <path key={i} d="M0 0C.46-.24.54-.82 0-1.08-.54-.82-.46-.24 0 0z" fill={D2} stroke={D1} strokeWidth=".012" transform={`rotate(${i * 60}) scale(${r})`} />)}
    {range(5).map((i) => <path key={`b${i}`} d="M0 0C.34-.2.38-.6 0-.8-.38-.6-.34-.2 0 0z" fill={D1} opacity=".42" transform={`rotate(${i * 72 + 30}) scale(${r})`} />)}
    <ellipse rx={r * 0.13} ry={r * 0.18} fill={D4} />
  </>
);

const Calla = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0C4 50-3 100 2 170" fill="none" stroke={D3} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M2 4C-32-16-46-68-22-104-8-124 20-130 42-140 28-112 44-60 2 4z" fill={D2} stroke={D1} strokeWidth="1" />
    <path d="M2 4C-12-30-12-76 14-108-4-86 2-30 2 4z" fill={D1} opacity=".5" />
    <path d="M2-14C-3-40 0-62 8-76 12-58 10-34 2-14z" fill={D4} />
  </g>
);

const Orchid = ({ r }: { r: number }) => (
  <>
    {[0, 124, -124].map((a) => <path key={a} d="M0 0C.26-.3.26-.8 0-1-.26-.8-.26-.3 0 0z" fill={D1} opacity=".75" transform={`rotate(${a}) scale(${r})`} />)}
    {[-68, 68].map((a) => <path key={a} d="M0 0C.5-.16.6-.74 0-.94-.6-.74-.5-.16 0 0z" fill={D2} stroke={D1} strokeWidth=".012" transform={`rotate(${a}) scale(${r})`} />)}
    <path d="M0 0C.3.1.34.5 0 .62-.34.5-.3.1 0 0z" fill={D4} transform={`scale(${r})`} />
    <circle r={r * 0.09} fill={D2} />
  </>
);

const Ranunculus = ({ r }: { r: number }) => (
  <>
    {[[1, 11], [0.84, 10], [0.68, 9], [0.52, 8], [0.36, 7], [0.2, 5]].map(([k, n], layer) => <Petals key={layer} n={n} r={r * k * 0.52} w={r * k * 0.34} fill={layer % 2 ? D2 : D1} op={0.82} turn={layer * 17} />)}
    <circle r={r * 0.09} fill={D4} />
  </>
);

const Plume = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0C6 70 0 140-6 210" fill="none" stroke={D3} strokeWidth="1.2" />
    {range(46).map((i) => { const t = i / 46, y = 118 - t * 130, d = i % 2 ? 1 : -1, w = Math.sin((t * 0.9 + 0.08) * Math.PI) * 22; return <path key={i} d={`M0 ${y + 8}C${d * w * 0.5} ${y} ${d * w} ${y - 10} ${d * w * 1.1} ${y - 24}`} fill="none" stroke={i % 3 ? D1 : D2} strokeWidth="1.5" strokeLinecap="round" opacity=".85" />; })}
  </g>
);

const Ginkgo = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0C2 12 0 24-3 38" fill="none" stroke={D4} strokeWidth="1.1" />
    <path d="M0 0C-8-12-32-20-36-40-24-50-8-48 0-40 8-48 24-50 36-40 32-20 8-12 0 0z" fill={D1} />
    {[-24, -12, 12, 24].map((x) => <path key={x} d={`M0-2L${x}-36`} stroke={D2} strokeWidth=".7" opacity=".8" />)}
  </g>
);

// A spiral scroll, the building block of the fine ironwork styles.
function scroll(r: number, turns = 1.7, dir = 1) {
  const pts = range(40).map((i) => { const t = i / 39, a = t * turns * Math.PI * 2, k = r * (1 - t * 0.88); return `${(Math.cos(a) * k * dir).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`; });
  return `M${pts.join("L")}`;
}

const Mirror = ({ children }: { children: ReactNode }) => <><g>{children}</g><g transform="matrix(0 1 1 0 0 0)">{children}</g></>;

const Damask = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`} fill={D1}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d} 1)`}>
        <path d="M0-58C14-44 26-44 34-30 22-30 10-32 0-40z" />
        <path d="M2-30C22-22 38-8 34 12 22 4 8-6 2-18z" opacity=".75" />
        <path d="M2 2C14 12 22 28 12 44 6 34 2 20 2 10z" opacity=".6" />
        <circle cx="36" cy="-42" r="2.6" /><circle cx="42" cy="-14" r="2.2" /><circle cx="26" cy="30" r="2.2" />
      </g>
    ))}
    <path d="M0-82C8-68 8-58 0-48-8-58-8-68 0-82z" fill={D4} />
    <path d="M0-26C10-14 10 4 0 18-10 4-10-14 0-26z" fill={D4} />
    <path d="M0 24C5 34 5 44 0 56-5 44-5 34 0 24z" />
  </g>
);

const Chandelier = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0V58" stroke={D4} strokeWidth="1.4" strokeDasharray="4 3" />
    <ellipse cy="64" rx="8" ry="6" fill={D4} />
    {[-1, 1].map((d) => [34, 62].map((w, k) => <path key={`${d}${w}`} d={`M0 ${70 + k * 8}C${d * w * 0.4} ${112 + k * 12} ${d * w * 0.9} ${106 + k * 12} ${d * w} ${82 + k * 12}`} fill="none" stroke={D4} strokeWidth="1.5" />))}
    {[-62, -34, 0, 34, 62].map((x, i) => <g key={x} transform={T(x, i === 2 ? 118 : Math.abs(x) > 40 ? 94 : 82)}><path d="M0 0V16" stroke={D4} strokeWidth=".7" /><path d="M0 14 5 26 0 40-5 26z" fill={D2} stroke={D1} strokeWidth=".9" /></g>)}
    {range(9).map((i) => { const x = -56 + i * 14, y = 112 + Math.sin((i / 8) * Math.PI) * 22; return <circle key={i} cx={x} cy={y} r="2.5" fill={D2} stroke={D1} strokeWidth=".7" />; })}
  </g>
);

const Swan = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 34C-30 58 30 58 48 26 60 8 42 2 30 14 18 26 6 24 2 8-4-20 14-40 6-58-2-74-24-66-28-52-16-60-6-56-6-46-8-28-22-8-20 12-34 8-52 12-60 34z" fill={D2} stroke={D1} strokeWidth="1.1" />
    <path d="M-52 34C-30 44-8 44 12 30-8 34-30 30-52 34z" fill={D1} opacity=".45" />
    <path d="M-28-52-40-48-27-44z" fill={D4} />
    <circle cx="-13" cy="-55" r="1.5" fill={D4} />
  </g>
);

const RingPair = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`} fill="none" stroke={D4}>
    <circle cx="-20" cy="10" r="34" strokeWidth="3.4" /><circle cx="-20" cy="10" r="30" strokeWidth=".8" />
    <circle cx="24" cy="18" r="30" strokeWidth="3.4" /><circle cx="24" cy="18" r="26.5" strokeWidth=".8" />
    <path d="M-34-22-28-34H-12L-6-22-20-6z" fill={D2} stroke={D1} strokeWidth="1.2" />
    <path d="M-34-22H-6M-28-34-24-22-20-6-16-22-12-34" stroke={D1} strokeWidth=".8" />
  </g>
);

Object.assign(ART, {
  magnolia: <><Greens kind="oval" n={7} /><Place items={[[52, 50, 46], [126, 30, 28, 20], [30, 126, 28, 44]]}>{(r) => <Magnolia r={r} />}</Place></>,
  calla: <Place items={[[80, 84, 1.05, 135], [132, 44, 0.8, 112], [44, 132, 0.8, 158]]}>{(s) => <Calla s={s} />}</Place>,
  orchid: <><path d="M6 0C60 40 120 50 226 34M0 6C40 60 50 120 34 226" fill="none" stroke={D3} strokeWidth="2.4" opacity=".7" strokeLinecap="round" /><Place items={[[62, 46, 36, 16], [122, 54, 28, 8], [176, 44, 21, -6], [46, 112, 28, 30], [52, 170, 21, 44]]}>{(r) => <Orchid r={r} />}</Place></>,
  ranunculus: <><Greens kind="oval" n={7} /><Place items={[[48, 48, 44], [116, 28, 27], [28, 116, 27], [94, 86, 20]]}>{(r) => <Ranunculus r={r} />}</Place></>,
  pampas: <Place items={[[132, 122, 1, 134], [190, 72, 0.86, 116], [72, 188, 0.86, 154]]}>{(s) => <Plume s={s} />}</Place>,
  ginkgo: <><path d="M4 8C70 26 130 22 226 12M8 4C26 70 22 130 12 226" fill="none" stroke={D4} strokeWidth="1.3" opacity=".7" /><Place items={[[50, 56, 1.2, 150], [114, 56, 0.96, 172], [168, 50, 0.76, 186], [56, 114, 0.96, 128], [50, 168, 0.76, 114], [214, 34, 0.5, 196], [34, 214, 0.5, 104]]}>{(s) => <Ginkgo s={s} />}</Place></>,
  flourish: <g fill="none" stroke={D4} strokeLinecap="round"><Mirror><path strokeWidth="1.5" d="M18 18C70 14 120 34 170 26 200 22 214 8 232 14" /><g transform={T(232, 26)}><path strokeWidth="1.2" d={scroll(12)} /></g><g transform={T(96, 46)}><path strokeWidth="1.2" d={scroll(20, 1.8, -1)} /></g><path strokeWidth="1" d="M60 26C74 44 80 46 84 46" /><circle cx="150" cy="44" r="2" fill={D4} stroke="none" /><circle cx="172" cy="40" r="1.4" fill={D4} stroke="none" /></Mirror><g transform={T(36, 36)}><path strokeWidth="1.3" d={scroll(24, 2)} /></g></g>,
  filigree: <g fill="none" stroke={D4} strokeLinecap="round"><path d="M14 246V14H246" strokeWidth="1" /><path d="M22 206V22H206" strokeWidth=".5" /><Mirror><g transform={T(60, 34)}><path strokeWidth=".8" d={scroll(9, 1.5)} /></g><g transform={T(84, 32)}><path strokeWidth=".7" d={scroll(6, 1.4, -1)} /></g><path strokeWidth=".7" d="M38 30C60 44 96 44 132 28" /><circle cx="146" cy="24" r="1.5" fill={D4} stroke="none" /></Mirror><g transform={T(38, 38)}><path strokeWidth=".9" d={scroll(12, 1.7)} /></g></g>,
  laurel: <>{[150, 112].map((R, k) => range(k ? 9 : 12).map((i, _x, list) => { const t = (i + 0.5) / list.length, a = t * Math.PI / 2, x = Math.cos(a) * R, y = Math.sin(a) * R, deg = (a * 180) / Math.PI; return [-1, 1].map((d) => <path key={`${k}${i}${d}`} transform={T(x, y, deg + 180 + d * 42, 0.58 - k * 0.1)} d={LEAF.narrow} fill={D3} opacity={d > 0 ? 0.55 : 0.85} />); }))}<path d="M150 0A150 150 0 0 1 0 150M112 0A112 112 0 0 1 0 112" fill="none" stroke={D4} strokeWidth="1" /><Place items={[[106, 106, 4], [82, 82, 3.4], [130, 40, 3], [40, 130, 3]]}>{(r) => <circle r={r} fill={D4} />}</Place></>,
  damask: <><g transform={T(84, 92, -45, 1.1)}><Damask /></g><g transform={T(190, 44, -18, 0.56)}><Damask /></g><g transform={T(44, 190, -72, 0.56)}><Damask /></g></>,
  chandelier: <g transform={T(118, 0, 0, 1.28)}><Chandelier /></g>,
  swans: <><g transform={T(82, 100, 0, 0.94)}><Swan /></g><Scatter items={[[170, 54, 0.34], [150, 28, 0.22], [196, 90, 0.2]]} draw={(s) => <Heart s={s} fill={D1} />} /></>,
  rings: <><g transform={T(92, 88, 0, 1.2)}><RingPair /></g><Scatter items={[[176, 36, 0.4], [34, 170, 0.32], [190, 96, 0.22]]} draw={(s) => <Sparkle s={s} fill={D4} />} /></>,
  marble: <g fill="none"><path d="M0 0H210C170 60 110 90 74 120 50 150 30 190 0 214z" fill={D2} opacity=".62" stroke="none" /><path stroke={D4} strokeWidth="1.4" d="M0 56C30 66 44 44 78 52 104 58 120 34 170 20" /><path stroke={D4} strokeWidth=".8" d="M44 56C50 86 26 98 34 130 38 150 22 164 12 190M78 52C92 72 118 74 128 66M0 104C16 100 24 108 36 100" /><path stroke={D1} strokeWidth="1" d="M110 0C104 22 124 32 116 52M22 0C34 16 20 28 30 42" /></g>,
  foil: <g><path d="M-8 74C50 22 130 8 250 14 170 26 96 48 28 104 10 118-16 104-8 74z" fill={D1} /><path d="M-6 150C20 96 66 66 128 52 78 80 44 116 22 170 12 190-14 176-6 150z" fill={D2} /><path d="M20 62C74 34 130 22 214 18M12 124C34 96 60 78 96 64" fill="none" stroke={D4} strokeWidth="1" opacity=".7" /><Place items={[[176, 44, 3.2], [150, 58, 2.2], [60, 128, 2.6], [206, 34, 1.8]]}>{(r) => <circle r={r} fill={D4} />}</Place></g>,
  drape: <g><path d="M0 0H250C226 40 150 70 92 82 62 88 26 110 0 170z" fill={D2} /><path d="M0 0H170C150 30 90 54 50 62 30 66 12 80 0 104z" fill={D1} opacity=".62" /><path d="M250 0C206 46 140 62 96 72M196 0C160 38 110 50 72 60M0 170C10 124 36 92 70 76" fill="none" stroke={D4} strokeWidth=".9" opacity=".6" /><path d="M0 170C-2 196 4 214 10 232M92 82C98 96 96 108 92 120" fill="none" stroke={D4} strokeWidth="1" opacity=".55" /></g>,
});

Object.assign(MINI, {
  magnolia: <Magnolia r={26} />, calla: <g transform={T(-2, 10, 12, 0.34)}><Calla /></g>, orchid: <Orchid r={26} />, ranunculus: <Ranunculus r={28} />,
  pampas: <g transform={T(0, 0, 0, 0.42)}><Plume /></g>, ginkgo: <g transform={T(0, 12, 0, 0.8)}><Ginkgo /></g>,
  flourish: <path d={scroll(22, 2)} fill="none" stroke={D4} strokeWidth="1.5" strokeLinecap="round" />,
  filigree: <g fill="none" stroke={D4} strokeWidth="1.2" strokeLinecap="round"><g transform={T(-13, 0)}><path d={scroll(11, 1.6, -1)} /></g><g transform={T(13, 0)}><path d={scroll(11, 1.6)} /></g></g>,
  laurel: <g transform={T(0, 28, 0, 0.3)}><Branch x={0} y={0} rot={0} kind="narrow" spread={38} len={190} n={7} /></g>,
  damask: <g transform="scale(.36)"><Damask /></g>, chandelier: <g transform={T(0, -30, 0, 0.42)}><Chandelier /></g>, swans: <g transform="scale(.36)"><Swan /></g>, rings: <g transform="scale(.46)"><RingPair /></g>,
  marble: <g fill="none"><circle r="24" fill={D2} /><path d="M-22-6C-8 2 0-10 22-2M-4-2C0 10-10 14-8 22" stroke={D4} strokeWidth="1" /></g>,
  foil: <g><path d="M-28 8C-10-14 10-18 30-16 8-8-6 4-16 18-22 24-32 16-28 8z" fill={D1} /><circle cx="18" cy="8" r="2.4" fill={D4} /></g>,
  drape: <path d="M-28-14C-14 12 14 12 28-14 26 16-26 16-28-14z" fill={D1} />,
});

DECORS.filter((d) => d.fine).forEach(({ id }) => {
  ART[id] = <image href={`/art/${id}.webp`} width="260" height="260" />;
  MINI[id] = <image href={`/art/${id}-mini.webp`} x="-31" y="-31" width="62" height="62" />;
});

export const decorVars = (design: Design): CSSProperties => {
  const d = decorOf(design);
  const nat = DECORS.find((x) => x.id === d.id)?.nat;
  if (d.tone === "natural" && nat) return { "--d1": nat[0], "--d2": nat[1], "--d3": nat[2], "--d4": nat[3] } as CSSProperties;
  if (d.tone === "custom" && d.color) return { "--d1": d.color, "--d2": `color-mix(in srgb, ${d.color} 42%, white)`, "--d3": `color-mix(in srgb, ${d.color} 72%, #4a5a44)`, "--d4": `color-mix(in srgb, ${d.color} 70%, black)` } as CSSProperties;
  return {};
};

export function DecorArt({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  if (!ART[id]) return null;
  return <svg className={className} style={style} viewBox="0 0 260 260" aria-hidden="true">{ART[id]}</svg>;
}

export function DecorMini({ id, size = 40 }: { id: string; size?: number }) {
  if (!MINI[id]) return null;
  return <svg className="dc-mini" viewBox="-32 -32 64 64" width={size} height={size} aria-hidden="true">{MINI[id]}</svg>;
}

const SPOTS: Record<string, string[]> = { diag: ["tl", "br"], anti: ["tr", "bl"], four: ["tl", "tr", "bl", "br"], top: ["tl", "tr"], bottom: ["bl", "br"], one: ["tl"], "one-r": ["tr"], "one-bl": ["bl"], "one-br": ["br"], left: ["tl", "bl"], right: ["tr", "br"], three: ["tl", "tr", "br"] };

// Layouts made from small blooms: left, top, size and turn of each one.
const row = (y: number, n: number, s: number) => Array.from({ length: n }, (_, i) => [((i + .5) * 100) / n, y, i % 2 ? s * .74 : s, i % 2 ? 12 : -10]);
const col = (x: number, n: number, s: number) => Array.from({ length: n }, (_, i) => [x, ((i + .5) * 100) / n, i % 2 ? s * .74 : s, i % 2 ? -14 : 10]);
const BLOOMS: Record<string, number[][]> = {
  garland: row(4, 7, 62), hem: row(96, 7, 62), columns: [...col(7, 9, 54), ...col(93, 9, 54)], border: [...row(3, 7, 50), ...row(97, 7, 50), ...col(5, 9, 46).slice(1, -1), ...col(95, 9, 46).slice(1, -1)],
  halo: Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 40, i % 2 ? 40 : 56, (a * 180) / Math.PI]; }),
};
const FLOAT = [[9, 7, 54, -14], [86, 9, 40, 16], [52, 5, 28, 6], [5, 34, 30, 10], [93, 36, 36, -16], [7, 66, 38, 14], [92, 68, 30, 8], [14, 92, 46, -8], [84, 92, 52, 14], [50, 95, 28, -6]];

export function DecorPiece({ design, spot }: { design: Design; spot: string }) {
  const d = decorOf(design);
  const up = DECORS.find((x) => x.id === d.id)?.upright ? "up" : "";
  const cls = `dc ${spot} ${up}`;
  if (d.image) return <img className={cls} src={d.image} alt="" />;
  return <DecorArt id={d.id} className={cls} />;
}

const ORIGIN: Record<string, string> = { tl: "0 0", tr: "100% 0", bl: "0 100%", br: "100% 100%" };

export function DecorLayer({ design }: { design: Design }) {
  const d = decorOf(design);
  if (d.id === "none" && !d.image) return null;
  const spotted = (d.image || !["scatter", "crest", "foot", "both", "wreath"].includes(d.layout)) && !BLOOMS[d.layout];
  // Layouts made of many small blooms move as one group.
  const vars = { "--dsize": d.size / 100, "--dop": d.opacity / 100, ...(spotted ? {} : moveStyle(design.moves?.["art.all"])) } as CSSProperties;
  if (!d.image && d.layout === "scatter") {
    return <div className="dc-layer" data-mv="art.all" style={vars}>{FLOAT.map(([x, y, s, r], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${r}deg)` }}><DecorMini id={d.id} size={s * (d.size / 100)} /></span>)}</div>;
  }
  if (!d.image && BLOOMS[d.layout]) {
    return <div className="dc-layer" data-mv="art.all" style={vars}>{BLOOMS[d.layout].map(([x, y, s, r], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${r}deg)` }}><DecorMini id={d.id} size={s * (d.size / 100)} /></span>)}</div>;
  }
  if (!d.image && (d.layout === "foot" || d.layout === "both")) {
    const bloom = <DecorMini id={d.id} size={150 * (d.size / 100)} />;
    return <div className="dc-layer" data-mv="art.all" style={vars}>{d.layout === "both" && <span className="dc-crest">{bloom}</span>}<span className="dc-crest dc-foot">{bloom}</span></div>;
  }
  if (!d.image && d.layout === "crest") {
    return <div className="dc-layer" data-mv="art.all" style={vars}><span className="dc-crest"><DecorMini id={d.id} size={150 * (d.size / 100)} /></span></div>;
  }
  if (!d.image && d.layout === "wreath") {
    return (
      <div className="dc-layer" data-mv="art.all" style={vars}>
        <svg className="dc-wreath" viewBox="-200 -340 400 680" aria-hidden="true">
          <ellipse rx="164" ry="296" fill="none" stroke="var(--d3)" strokeWidth="1" opacity=".5" />
          {range(16).map((i) => { const a = (i / 16) * Math.PI * 2; return <g key={i} transform={T(Math.cos(a) * 164, Math.sin(a) * 296, (a * 180) / Math.PI + 90, (i % 2 ? 0.8 : 1.15) * (d.size / 100))}>{MINI[d.id]}</g>; })}
        </svg>
      </div>
    );
  }
  const spots = SPOTS[d.layout] ?? SPOTS.diag;
  // Each corner piece can be moved by hand, turning around its own corner.
  return <div className="dc-layer" style={vars}>{spots.map((s) => (
    <span key={s} className="mv-wrap" data-mv={`art.${s}`} style={{ ...moveStyle(design.moves?.[`art.${s}`]), transformOrigin: ORIGIN[s] }}><DecorPiece design={design} spot={s} /></span>
  ))}</div>;
}
