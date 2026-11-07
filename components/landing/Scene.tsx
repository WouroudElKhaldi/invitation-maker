"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EVENTS } from "@/lib/catalog";

const W = 3.4, H = 2.3;
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// One entry per page section. The scene blends between them as the visitor scrolls.
const REST = { rx: -0.05, ry: -0.2, rz: 0.05, open: 0, rise: 0 };
const AWAY = { y: -12, z: -1, rx: 0, ry: 0, rz: 0, py: 11 };
const KEYS = [
  { x: 1, y: 0, z: 0, py: 1.15, ...REST, ring: 0, arr: 1 },
  { x: -1, y: -0.05, z: 0, py: 1.15, rx: -0.03, ry: 0.16, rz: -0.03, open: 1, rise: 0.14, ring: 0, arr: 1 },
  { x: 1, y: -1.5, z: -0.2, py: 11, rx: -0.02, ry: -0.12, rz: 0.02, open: 1, rise: 1, ring: 0, arr: 1 },
  { x: 0, ...AWAY, open: 1, rise: 1, ring: 1, arr: 0 },
  { x: 0, ...AWAY, open: 1, rise: 1, ring: 0, arr: 0 },
  { x: 0, ...AWAY, open: 0, rise: 0, ring: 0, arr: 0 },
  { x: 1, ...AWAY, open: 0, rise: 0, ring: 0, arr: 0 },
  { x: 1, y: 0, z: 0, py: 11, ...REST, ring: 0, arr: 1 },
];
const SKY = ["#f5ede2", "#f8eaee", "#f1e8f5", "#ebe1f2", "#f8e9ef", "#f5ede2", "#f1e8f5", "#f8eaee"];
const INK = "#2f2638";
const TONES = [
  { bg: "#eadff3", ink: "#3b2d4c", soft: "#6a5780", line: "rgba(90,66,120,.34)" },
  { bg: "#fae5ec", ink: "#4a2d3a", soft: "#85596c", line: "rgba(140,80,105,.32)" },
  { bg: "#f5ecdf", ink: "#43372b", soft: "#7a6650", line: "rgba(120,95,65,.34)" },
  { bg: "#7f689f", ink: "#fbf4ff", soft: "#e6daf2", line: "rgba(255,245,255,.5)" },
  { bg: "#fdf8f3", ink: "#3f3140", soft: "#77627c", line: "rgba(110,85,125,.3)" },
  { bg: "#dcc9e6", ink: "#3a2a4a", soft: "#624d78", line: "rgba(80,55,110,.36)" },
];
const BLOOMS = [["246,205,219", "236,170,195", "214,130,165"], ["226,208,240", "200,174,226", "165,130,205"], ["250,236,226", "244,214,204", "226,176,172"]];

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return { c, g: c.getContext("2d")! };
}

function texture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  for (let i = 0; i < amount; i++) {
    g.fillStyle = `rgba(120,100,70,${Math.random() * 0.028})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
}

function paintSprig(g: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number) {
  g.save();
  g.translate(x, y); g.rotate(angle);
  g.strokeStyle = "rgba(112,128,104,.75)"; g.lineWidth = length / 170;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(length * 0.1, -length * 0.5, 0, -length); g.stroke();
  for (let i = 1; i < 10; i++) {
    const t = i / 10, px = Math.sin(t * Math.PI) * length * 0.05, py = -t * length, s = (1 - t * 0.55) * length * 0.08;
    [-1, 1].forEach((d) => {
      g.save(); g.translate(px, py); g.rotate(d * 0.95);
      g.fillStyle = `rgba(${d > 0 ? "130,147,120" : "150,164,140"},.5)`;
      g.beginPath(); g.ellipse(0, -s, s * 0.52, s, 0, 0, 7); g.fill();
      g.restore();
    });
  }
  g.restore();
}

function paintBloom(g: CanvasRenderingContext2D, x: number, y: number, r: number, colors: string[]) {
  g.save();
  g.translate(x, y);
  ([[1, 7, 0], [0.72, 6, 1], [0.46, 5, 2]] as const).forEach(([k, n, c], layer) => {
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate((i / n) * Math.PI * 2 + layer * 0.45);
      const py = -r * k * 0.56;
      const fill = g.createRadialGradient(0, py, 0, 0, py, r * k * 0.62);
      fill.addColorStop(0, `rgba(${colors[c]},.95)`);
      fill.addColorStop(0.8, `rgba(${colors[c]},.82)`);
      fill.addColorStop(1, `rgba(${colors[c]},.3)`);
      g.fillStyle = fill;
      g.beginPath(); g.ellipse(0, py, r * k * 0.46, r * k * 0.62, 0, 0, 7); g.fill();
      g.restore();
    }
  });
  g.fillStyle = "rgba(214,178,110,.9)";
  for (let i = 0; i < 12; i++) { const a = i * 2.4, d = r * 0.05 + (i / 12) * r * 0.13; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.022, 0, 7); g.fill(); }
  g.restore();
}

function paintCluster(g: CanvasRenderingContext2D, x: number, y: number, size: number, flip: number) {
  paintSprig(g, x, y, flip * 1.1, size * 1.5);
  paintSprig(g, x, y, flip * 2.2, size * 1.4);
  paintSprig(g, x, y, flip * 0.3, size * 1.1);
  paintBloom(g, x + flip * size * 0.42, y + size * 0.26, size * 0.27, BLOOMS[2]);
  paintBloom(g, x - flip * size * 0.3, y + size * 0.3, size * 0.3, BLOOMS[1]);
  paintBloom(g, x, y, size * 0.42, BLOOMS[0]);
}

function spaced(g: CanvasRenderingContext2D, value: string) {
  if ("letterSpacing" in g) (g as unknown as { letterSpacing: string }).letterSpacing = value;
}

function drawCard(c: HTMLCanvasElement, g: CanvasRenderingContext2D) {
  const w = c.width, h = c.height;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#fffaf7"); bg.addColorStop(1, "#fbeff3");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  grain(g, w, h, 7000);
  g.strokeStyle = "rgba(120,90,140,.34)"; g.lineWidth = 2; g.strokeRect(46, 46, w - 92, h - 92);
  paintCluster(g, 170, 170, 300, 1);
  paintCluster(g, w - 170, h - 170, 300, -1);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#6a5780"; g.font = '32px "Jost", sans-serif'; spaced(g, "10px");
  g.fillText("SAVE THE DATE", w / 2, 450); spaced(g, "0px");
  g.fillStyle = INK; g.font = '168px "Pinyon Script", cursive';
  g.fillText("Layla", w / 2, 590);
  g.fillStyle = "#9276b2"; g.font = '86px "Pinyon Script", cursive';
  g.fillText("&", w / 2, 696);
  g.fillStyle = INK; g.font = '168px "Pinyon Script", cursive';
  g.fillText("Omar", w / 2, 800);
  g.direction = "rtl"; g.fillStyle = "#4a3a5c"; g.font = '60px "Amiri", serif';
  g.fillText("ليلى و عمر", w / 2, 918);
  g.direction = "ltr"; g.fillStyle = "#6a5780"; g.font = '32px "Jost", sans-serif'; spaced(g, "5px");
  g.fillText("12 JUNE 2027", w / 2, 1004); spaced(g, "0px");
}

function drawEventCard(c: HTMLCanvasElement, g: CanvasRenderingContext2D, e: (typeof EVENTS)[number], tone: (typeof TONES)[number], index: number) {
  const w = 512, h = 716;
  g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
  g.fillStyle = tone.bg; g.fillRect(0, 0, w, h);
  grain(g, w, h, 2500);
  g.strokeStyle = tone.line; g.lineWidth = 1.5; g.strokeRect(30, 30, w - 60, h - 60);
  if (index % 2) { paintCluster(g, 96, 110, 150, 1); paintCluster(g, w - 96, h - 110, 150, -1); }
  else { paintCluster(g, w - 96, 110, 150, -1); paintCluster(g, 96, h - 110, 150, 1); }
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = tone.soft; g.font = '19px "Jost", sans-serif'; spaced(g, "5px");
  g.fillText("YOU ARE INVITED", w / 2, 262); spaced(g, "0px");
  g.fillStyle = tone.ink; g.direction = "rtl"; g.font = '68px "Amiri", serif';
  g.fillText(e.label.ar, w / 2, 352, w - 96);
  g.direction = "ltr"; g.font = '66px "Pinyon Script", cursive';
  g.fillText(e.label.en, w / 2, 450, w - 96);
}

function scallopShape(w: number, h: number, across: number) {
  const s = new THREE.Shape();
  const sx = w / across, down = Math.round(h / sx), sy = h / down, d = sx * 0.2;
  s.moveTo(-w / 2, -h / 2);
  for (let i = 0; i < across; i++) s.quadraticCurveTo(-w / 2 + (i + 0.5) * sx, -h / 2 - d, -w / 2 + (i + 1) * sx, -h / 2);
  for (let i = 0; i < down; i++) s.quadraticCurveTo(w / 2 + d, -h / 2 + (i + 0.5) * sy, w / 2, -h / 2 + (i + 1) * sy);
  for (let i = 0; i < across; i++) s.quadraticCurveTo(w / 2 - (i + 0.5) * sx, h / 2 + d, w / 2 - (i + 1) * sx, h / 2);
  for (let i = 0; i < down; i++) s.quadraticCurveTo(-w / 2 - d, h / 2 - (i + 0.5) * sy, -w / 2, h / 2 - (i + 1) * sy);
  return s;
}

function paperCard(w: number, h: number, art: THREE.Texture, edge: THREE.Material, twoSided: boolean) {
  const group = new THREE.Group();
  const shape = scallopShape(w, h, 12);
  art.repeat.set(1 / w, 1 / h); art.offset.set(0.5, 0.5);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false, curveSegments: 5 }), edge);
  body.position.z = -0.01;
  body.castShadow = true;
  const faceMaterial = new THREE.MeshBasicMaterial({ map: art, toneMapped: false });
  const faceGeo = new THREE.ShapeGeometry(shape, 5);
  const face = new THREE.Mesh(faceGeo, faceMaterial);
  face.position.z = 0.0115;
  group.add(body, face);
  if (twoSided) {
    const back = new THREE.Mesh(faceGeo, faceMaterial);
    back.position.z = -0.0115; back.rotation.y = Math.PI;
    group.add(back);
  }
  return group;
}

function drawLiner() {
  const { c, g } = canvas(1024, 1024);
  g.fillStyle = "#e8d7ee"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) paintSprig(g, (i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 220, (i % 3) - 1, 190);
  const t = texture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.42, 0.42);
  return t;
}

// A strip of ribbon following a curve. The width can narrow towards the knot.
function ribbonGeometry(points: THREE.Vector3[], across: THREE.Vector3, width: (t: number) => number, segments = 64) {
  const curve = new THREE.CatmullRomCurve3(points);
  const pos: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, p = curve.getPoint(t), half = width(t) / 2;
    const ripple = Math.sin(t * 9) * 0.012;
    pos.push(p.x - across.x * half, p.y - across.y * half, p.z - across.z * half + ripple, p.x + across.x * half, p.y + across.y * half, p.z + across.z * half - ripple);
    uv.push(t, 0, t, 1);
    if (i < segments) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function makeBow(silk: THREE.Material) {
  const bow = new THREE.Group();
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const sides: THREE.Group[] = [];
  const pinch = (t: number) => 0.14 + Math.sin(t * Math.PI) * 0.34;
  const flat = () => 0.24;
  [-1, 1].forEach((d) => {
    const loop = new THREE.Mesh(ribbonGeometry([V(0, 0, 0.1), V(d * 0.42, 0.13, 0.26), V(d * 0.95, 0.2, 0.15), V(d * 1.02, 0.1, 0.04), V(d * 0.55, 0.02, 0.05), V(0, 0, 0.06)], V(0.1 * d, 1, 0).normalize(), pinch), silk);
    const tail = new THREE.Mesh(ribbonGeometry([V(d * 0.03, -0.03, 0.09), V(d * 0.2, -0.45, 0.16), V(d * 0.3, -0.85, 0.08), V(d * 0.52, -1.28, 0.14)], V(1, 0.22 * d, 0).normalize(), flat), silk);
    loop.castShadow = true; tail.castShadow = true;
    const side = new THREE.Group();
    side.add(loop, tail);
    bow.add(side);
    sides.push(side);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), silk);
  knot.scale.set(1, 1.15, 0.72);
  knot.position.z = 0.12;
  knot.castShadow = true;
  bow.add(knot);
  bow.userData = { sides, knot };
  return bow;
}

function makeSprig(materials: THREE.Material[], length: number, leaves: number) {
  const sprig = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.34, 0.16, 0.34, 0.76, 0, 1);
  leafShape.bezierCurveTo(-0.34, 0.76, -0.34, 0.16, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 10);
  const arr = leafGeo.attributes.position;
  for (let i = 0; i < arr.count; i++) arr.setZ(i, Math.pow(arr.getX(i), 2) * 0.8 - arr.getY(i) * 0.1);
  leafGeo.computeVertexNormals();
  const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, length / 2, 0.06), new THREE.Vector3(0, length, 0)), 18, 0.012, 5), materials[2]);
  stem.castShadow = true;
  sprig.add(stem);
  for (let i = 1; i <= leaves; i++) {
    const t = i / (leaves + 0.5), size = lerp(0.42, 0.2, t);
    [-1, 1].forEach((d) => {
      const leaf = new THREE.Mesh(leafGeo, materials[(i + (d > 0 ? 1 : 0)) % materials.length]);
      leaf.position.set(Math.sin(t * Math.PI) * 0.08, t * length, 0.02);
      leaf.rotation.set(0.2 * d, 0.3 * d, -d * (0.9 + Math.sin(i) * 0.14));
      leaf.scale.setScalar(size);
      leaf.castShadow = true;
      sprig.add(leaf);
    });
  }
  return sprig;
}

function makeBlossom(tint: string) {
  const flower = new THREE.Group();
  const petalMaterial = new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.62, sheen: 0.7, sheenColor: new THREE.Color("#fff0f5"), side: THREE.DoubleSide, envMapIntensity: 0.5 });
  const petalGeo = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  [[6, 0.46, 0.3, 0], [5, 0.3, 0.46, 0.3]].forEach(([count, reach, tilt, turn]) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + turn;
      const pivot = new THREE.Group();
      pivot.rotation.z = a;
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(0.3, 0.36, 0.1);
      petal.position.y = reach;
      petal.rotation.x = -tilt;
      petal.castShadow = true;
      pivot.add(petal);
      flower.add(pivot);
    }
  });
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 14), petalMaterial);
  base.scale.z = 0.14;
  base.castShadow = true;
  flower.add(base);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: "#c9b06f", roughness: 0.7 }));
  heart.position.z = 0.11;
  flower.add(heart);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), heart.material);
    dot.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.12);
    flower.add(dot);
  }
  return flower;
}

export default function Scene({ mode, side }: { mode: "landing" | "login"; side: number }) {
  const host = useRef<HTMLDivElement>(null);
  const sideRef = useRef(side);
  sideRef.current = side;

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      el.classList.add("no-webgl");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    renderer.shadowMap.autoUpdate = false;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY[0]);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    camera.position.z = 9.6;

    // Window light from the upper left, like a stationery photo.
    const sun = new THREE.DirectionalLight("#fff9f1", 1.75);
    sun.position.set(-4.5, 6.5, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 7;
    sun.shadow.blurSamples = 10;
    sun.shadow.bias = -0.0006;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 26 });
    scene.add(sun);
    scene.add(new THREE.HemisphereLight("#fffaf0", "#e6dccb", 0.75));

    const table = new THREE.Mesh(new THREE.PlaneGeometry(50, 36), new THREE.ShadowMaterial({ opacity: 0.15, color: "#6e5478" }));
    table.position.z = -0.5;
    table.receiveShadow = true;
    scene.add(table);

    // Envelope
    const paperArt = canvas(1024, 692);
    paperArt.g.fillStyle = "#fdf6f3"; paperArt.g.fillRect(0, 0, 1024, 692);
    grain(paperArt.g, 1024, 692, 16000);
    const paperMap = texture(paperArt.c);
    paperMap.repeat.set(1 / W, 1 / H); paperMap.offset.set(0.5, 0.5);
    const paper = new THREE.MeshStandardMaterial({ map: paperMap, roughness: 0.92, envMapIntensity: 0.4 });
    const plain = new THREE.MeshStandardMaterial({ color: "#fdf6f3", roughness: 0.92, envMapIntensity: 0.4 });
    const linerMap = drawLiner();
    const liner = new THREE.MeshStandardMaterial({ map: linerMap, emissive: "#ffffff", emissiveMap: linerMap, emissiveIntensity: 0.62, roughness: 0.85, side: THREE.BackSide, envMapIntensity: 0.4 });

    const envelope = new THREE.Group();
    scene.add(envelope);

    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.03), new THREE.MeshStandardMaterial({ color: "#d9c3e4", roughness: 0.9 }));
    backPanel.position.z = -0.05;
    backPanel.castShadow = true;
    envelope.add(backPanel);

    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-W / 2, -H / 2); pocketShape.lineTo(W / 2, -H / 2); pocketShape.lineTo(W / 2, H / 2);
    pocketShape.lineTo(0, -H * 0.06); pocketShape.lineTo(-W / 2, H / 2); pocketShape.closePath();
    const pocket = new THREE.Mesh(new THREE.ExtrudeGeometry(pocketShape, { depth: 0.018, bevelEnabled: false }), paper);
    pocket.castShadow = true; pocket.receiveShadow = true;
    envelope.add(pocket);
    const seam = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-W / 2, -H / 2, 0.021), new THREE.Vector3(-0.1, -H * 0.1, 0.021), new THREE.Vector3(0.1, -H * 0.1, 0.021), new THREE.Vector3(W / 2, -H / 2, 0.021)]), new THREE.LineBasicMaterial({ color: "#dccbdf" }));
    envelope.add(seam);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-W / 2, 0); flapShape.lineTo(-0.2, -H * 0.59);
    flapShape.quadraticCurveTo(0, -H * 0.635, 0.2, -H * 0.59); flapShape.lineTo(W / 2, 0); flapShape.closePath();
    const flapGeo = new THREE.ShapeGeometry(flapShape, 20);
    const flap = new THREE.Group();
    flap.position.set(0, H / 2, 0.04);
    const flapFront = new THREE.Mesh(flapGeo, plain);
    flapFront.castShadow = true;
    const flapBack = new THREE.Mesh(flapGeo, liner);
    flapBack.position.z = -0.004;
    const crease = new THREE.Line(new THREE.BufferGeometry().setFromPoints(flapShape.getPoints(20).map((q) => new THREE.Vector3(q.x, q.y, 0.003))), new THREE.LineBasicMaterial({ color: "#c7b1cf" }));
    flap.add(flapFront, flapBack, crease);
    envelope.add(flap);

    // Silk ribbon and bow
    const silk = new THREE.MeshPhysicalMaterial({ color: "#b596d4", roughness: 0.36, sheen: 1, sheenRoughness: 0.32, sheenColor: new THREE.Color("#f6e7ff"), side: THREE.DoubleSide, envMapIntensity: 1.05 });
    // Two halves, each anchored at the envelope edge, so the ribbon can slide apart.
    const bands = [-1, 1].map((d) => {
      const geo = new THREE.BoxGeometry(W / 2 + 0.01, 0.24, 0.012);
      geo.translate((-d * (W / 2 + 0.01)) / 2, 0, 0);
      const half = new THREE.Mesh(geo, silk);
      half.position.set((d * (W + 0.02)) / 2, -0.04, 0.062);
      half.castShadow = true;
      envelope.add(half);
      return half;
    });
    const bow = makeBow(silk);
    bow.position.set(0, -0.04, 0.05);
    envelope.add(bow);
    const { sides: bowSides, knot: bowKnot } = bow.userData as { sides: THREE.Group[]; knot: THREE.Mesh };

    // Card
    const cardArt = canvas(1000, 1400);
    drawCard(cardArt.c, cardArt.g);
    const cardTexture = texture(cardArt.c);
    const card = paperCard(2.1, 2.94, cardTexture, plain, false);
    card.position.z = -0.016;
    envelope.add(card);

    // Botanical arrangement around the envelope
    const garden = new THREE.Group();
    scene.add(garden);
    const leafMaterials = ["#93a38c", "#acb7a3", "#7d8e76", "#b4a2cc"].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, side: THREE.DoubleSide, envMapIntensity: 0.45 }));
    const sprigs: { o: THREE.Group; base: number; phase: number }[] = [];
    [[-1.5, 0.9, 112, 2.5, 10], [-1.7, 0.2, 148, 2.1, 9], [-1.1, 1.1, 74, 2.1, 9], [1.55, -0.85, -68, 2.5, 10], [1.8, -0.2, -32, 2, 9], [1.2, -1.1, -108, 2.1, 9], [1.5, 0.95, -48, 1.7, 8], [-1.5, -0.95, 128, 1.7, 8]].forEach(([x, y, a, length, leaves], i) => {
      const o = makeSprig(leafMaterials, length, leaves);
      o.position.set(x, y, -0.3 - (i % 3) * 0.08);
      o.rotation.z = rad(a);
      garden.add(o);
      sprigs.push({ o, base: rad(a), phase: i * 1.4 });
    });
    [[-1.72, 1.08, 0.62, "#f9d3df"], [-1.2, 1.3, 0.4, "#ddc8ec"], [-2.1, 0.62, 0.36, "#fdf3ee"], [1.76, -1.05, 0.66, "#e2d0f0"], [2.22, -0.62, 0.38, "#f9d3df"], [1.25, -1.3, 0.36, "#fdf3ee"]].forEach(([x, y, s, tint]) => {
      const f = makeBlossom(tint as string);
      f.position.set(x as number, y as number, 0.08);
      f.scale.setScalar(s as number);
      f.rotation.z = (x as number) * 2;
      garden.add(f);
    });

    // Carousel of event cards
    const ring = new THREE.Group();
    ring.position.z = -2.4;
    scene.add(ring);
    const ringIds = ["katb-kitab", "church-wedding", "eid-fitr", "henna", "baptism", "iftar", "engagement", "christmas", "birthday", "wedding-week", "aqiqah", "graduation"];
    const ringEvents = ringIds.map((id) => EVENTS.find((e) => e.id === id)).filter((e) => !!e);
    const ringArt = ringEvents.map((e, i) => {
      const art = canvas(768, 1074), tone = TONES[i % TONES.length];
      drawEventCard(art.c, art.g, e, tone, i);
      const t = texture(art.c);
      const m = paperCard(1.7, 2.38, t, new THREE.MeshStandardMaterial({ color: tone.bg, roughness: 0.9 }), true);
      const a = (i / ringEvents.length) * Math.PI * 2;
      m.position.set(Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6);
      m.rotation.y = a;
      const tie = makeBow(silk);
      tie.scale.setScalar(0.27);
      tie.position.set(0, 0.86, 0.02);
      m.add(tie);
      ring.add(m);
      return { art, e, t, tone, i };
    });
    ring.traverse((o) => { o.castShadow = false; });
    ring.visible = false;

    // Fonts load after the first paint, so textures are redrawn once they arrive.
    let alive = true;
    const fonts = ['80px "Amiri"', '40px "Jost"', '90px "Pinyon Script"'];
    Promise.all(fonts.map((f) => document.fonts.load(f, "ليلى Layla"))).then(() => {
      if (!alive) return;
      drawCard(cardArt.c, cardArt.g); cardTexture.needsUpdate = true;
      ringArt.forEach(({ art, e, t, tone, i }) => { drawEventCard(art.c, art.g, e, tone, i); t.needsUpdate = true; });
    }).catch(() => {});

    // Sizing
    let aspect = 1, halfW = 4;
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      halfW = Math.tan(rad(16)) * camera.position.z * aspect;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
    const onMove = (e: PointerEvent) => { pointer.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.y = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener("pointermove", onMove, { passive: true });

    const stageNow = () => {
      if (mode === "login") return 0;
      const sections = [...document.querySelectorAll<HTMLElement>("[data-stage]")];
      const y = window.scrollY + window.innerHeight / 2;
      const centers = sections.map((s) => s.offsetTop + s.offsetHeight / 2);
      if (!centers.length || y <= centers[0]) return 0;
      for (let i = 0; i < centers.length - 1; i++) {
        if (y <= centers[i + 1]) return i + (y - centers[i]) / (centers[i + 1] - centers[i]);
      }
      return centers.length - 1;
    };

    const skyA = new THREE.Color(), skyB = new THREE.Color();
    let slow = 0, ratio = renderer.getPixelRatio(), tick = 0;
    let stage = stageNow(), sideNow = sideRef.current, last = performance.now(), time = 0, frame = 0, visible = true;
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(el);

    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      if (!reduced) time += dt;
      // Lower the resolution on devices that struggle, so motion stays smooth.
      slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); renderer.setPixelRatio(ratio); resize(); slow = 0; }
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 8);
      stage += (stageNow() - stage) * ease;
      sideNow += (sideRef.current - sideNow) * ease;
      pointer.cx += (pointer.x - pointer.cx) * ease;
      pointer.cy += (pointer.y - pointer.cy) * ease;

      const i = Math.min(Math.floor(stage), KEYS.length - 2), f = smooth(0, 1, stage - i);
      const a = KEYS[i], b = KEYS[i + 1];
      const v = (k: keyof (typeof KEYS)[number]) => lerp(a[k], b[k], f);
      const portrait = aspect < 0.95;
      const login = mode === "login";

      // A slow settle when the page loads.
      const intro = reduced ? 1 : 1 - Math.pow(1 - clamp(time / 1.3), 3);
      const scale = login ? (portrait ? 0.62 : Math.min(0.86, halfW / 3.1)) : portrait ? Math.min(0.52, halfW / 2.9) : Math.min(0.82, halfW / 5.6);
      const offset = portrait || login ? 0 : halfW * 0.64 * sideNow;
      // The envelope waits until the ribbon is off before it crosses the page.
      const x = lerp(a.x, b.x, i === 0 ? smooth(0.3, 0.85, stage) : f) * offset;
      const y = login ? 0 : portrait ? v("py") : v("y");
      const breathe = Math.sin(time * 1.1) * 0.02;

      envelope.scale.setScalar(scale);
      envelope.position.set(x, y + breathe + (1 - intro) * 0.5, v("z") + (1 - intro) * 0.9);
      envelope.rotation.set(v("rx") + pointer.cy * 0.045, (portrait || login ? v("ry") * 0.5 : v("ry") * sideNow) + pointer.cx * 0.07, v("rz") * sideNow + (1 - intro) * 0.12);

      const open = v("open");
      const untie = smooth(0, 0.42, open);
      const flapOpen = smooth(0.34, 1, open);
      // The knot slips, then both loops are drawn apart along the ribbon and off the edges.
      const pull = smooth(0.14, 1, untie);
      bow.visible = pull < 0.995;
      bowKnot.scale.set(1, 1.15, 0.72).multiplyScalar(1 - smooth(0, 0.3, untie));
      bowSides.forEach((side, n) => {
        const d = n ? 1 : -1;
        side.position.x = (d * pull * W) / 2;
        side.scale.setScalar(1 - pull);
        side.rotation.z = d * Math.sin(pull * Math.PI) * 0.16;
      });
      bands.forEach((half) => { half.visible = pull < 0.995; half.scale.x = Math.max(0.001, 1 - pull); });
      flap.rotation.x = -flapOpen * Math.PI * 1.03;
      flap.position.z = lerp(0.04, -0.08, smooth(0.45, 0.75, flapOpen));
      const rise = v("rise") * smooth(0.6, 1, flapOpen);
      card.position.y = lerp(-0.04, 1.86, rise);
      card.scale.setScalar(lerp(0.68, 1.16, rise));
      card.visible = flapOpen > 0.15;

      const arr = v("arr") * smooth(0.1, 1, intro);
      garden.visible = arr > 0.01;
      garden.position.set(x, y, 0);
      garden.scale.setScalar(scale * lerp(0.86, 1, arr) * (portrait && !login ? 0.82 : 1));
      garden.rotation.z = v("rz") * sideNow * 0.5;
      sprigs.forEach((s) => { s.o.rotation.z = s.base + Math.sin(time * 0.5 + s.phase) * 0.018; });

      const ringIn = v("ring");
      ring.visible = ringIn > 0.01;
      ring.scale.setScalar(lerp(0.6, portrait ? 0.6 : 1, ringIn));
      ring.position.y = lerp(-6.5, portrait ? -0.7 : -0.72, ringIn);
      ring.rotation.y = (stage - 2) * 2.4 + time * 0.05;

      camera.position.x = pointer.cx * 0.1;
      camera.position.y = -pointer.cy * 0.07;
      camera.lookAt(0, 0, 0);

      const si = Math.min(Math.floor(stage), SKY.length - 2);
      (scene.background as THREE.Color).copy(skyA.set(SKY[si])).lerp(skyB.set(SKY[si + 1]), stage - si);
      // Shadows only change near the envelope, and every other frame is enough.
      tick += 1;
      table.visible = garden.visible;
      (table.material as THREE.ShadowMaterial).opacity = 0.15 * arr;
      if (garden.visible) renderer.shadowMap.needsUpdate = tick % 2 === 0;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(render);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x: THREE.Material & { map?: THREE.Texture | null }) => { x.map?.dispose(); x.dispose(); });
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode]);

  return <div ref={host} className="scene" aria-hidden="true" />;
}
