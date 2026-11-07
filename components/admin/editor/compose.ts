// Pictures and print files made from a capture of the main screen (a canvas from html-to-image).

const make = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.round(w); c.height = Math.round(h);
  return [c, c.getContext("2d")!] as const;
};

// The capture on a canvas of another shape.
// "cover" fills it (the edges are cut a little); "height" fits the full height and fills the sides
// with the page's own colour, with the edges of the capture faded into it.
export function onBackdrop(shot: HTMLCanvasElement, W: number, H: number, bg: string, fit: "cover" | "height", shadow = false) {
  const [c, g] = make(W, H);
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (fit === "cover") {
    const k = Math.max(c.width / shot.width, c.height / shot.height);
    g.drawImage(shot, (c.width - shot.width * k) / 2, (c.height - shot.height * k) / 2, shot.width * k, shot.height * k);
    return c;
  }
  // The sides take the page's own colour, read from the middle of its left edge
  // (a blurred copy smeared the corner flowers into grey patches on paper).
  const edge = shot.getContext("2d")?.getImageData(2, Math.round(shot.height / 2), 1, 1).data;
  if (edge) { g.fillStyle = `rgb(${edge[0]}, ${edge[1]}, ${edge[2]})`; g.fillRect(0, 0, c.width, c.height); }
  const h = shadow ? c.height * .952 : c.height, w = shot.width * (h / shot.height);
  const x = (c.width - w) / 2, y = (c.height - h) / 2;
  if (shadow) {
    g.shadowColor = "rgba(40, 20, 70, .32)"; g.shadowBlur = c.height / 20; g.shadowOffsetY = c.height / 80;
    g.drawImage(shot, x, y, w, h);
    g.shadowColor = "transparent";
  } else {
    // Faded sides, so the page and the backdrop meet without a visible edge on paper.
    const [f, fg] = make(w, h);
    fg.drawImage(shot, 0, 0, f.width, f.height);
    const fade = fg.createLinearGradient(0, 0, f.width, 0);
    fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(.07, "#000"); fade.addColorStop(.93, "#000"); fade.addColorStop(1, "rgba(0,0,0,0)");
    fg.globalCompositeOperation = "destination-in"; fg.fillStyle = fade; fg.fillRect(0, 0, f.width, f.height);
    g.drawImage(f, x, y);
  }
  return c;
}

export const toBlob = (c: HTMLCanvasElement, type = "image/jpeg", q = .92) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), type, q));

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// A print file: the card at 300 dpi with 3 mm bleed on every side, crop marks outside it,
// and the trim and bleed boxes set so print shops read the size correctly.
export async function printPdf(shot: HTMLCanvasElement, o: { trimW: number; trimH: number; bg: string; fit: "cover" | "height"; title: string; note: string }) {
  const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
  const BLEED = 3, MARGIN = 10, MARK = 6, GAP = 1;
  const pt = (mm: number) => (mm * 72) / 25.4;
  const px = (mm: number) => Math.round((mm / 25.4) * 300);
  const art = onBackdrop(shot, px(o.trimW + 2 * BLEED), px(o.trimH + 2 * BLEED), o.bg, o.fit);
  const jpg = new Uint8Array(await (await toBlob(art, "image/jpeg", .95)).arrayBuffer());
  const doc = await PDFDocument.create();
  doc.setTitle(o.title); doc.setCreator("Invitation Maker");
  const pageW = o.trimW + 2 * (BLEED + MARGIN), pageH = o.trimH + 2 * (BLEED + MARGIN);
  const page = doc.addPage([pt(pageW), pt(pageH)]);
  const img = await doc.embedJpg(jpg);
  const x0 = MARGIN + BLEED, y0 = MARGIN + BLEED, x1 = x0 + o.trimW, y1 = y0 + o.trimH;
  page.drawImage(img, { x: pt(MARGIN), y: pt(MARGIN), width: pt(o.trimW + 2 * BLEED), height: pt(o.trimH + 2 * BLEED) });
  page.setBleedBox(pt(MARGIN), pt(MARGIN), pt(o.trimW + 2 * BLEED), pt(o.trimH + 2 * BLEED));
  page.setTrimBox(pt(x0), pt(y0), pt(o.trimW), pt(o.trimH));
  const line = (ax: number, ay: number, bx: number, by: number) => page.drawLine({ start: { x: pt(ax), y: pt(ay) }, end: { x: pt(bx), y: pt(by) }, thickness: .25, color: rgb(0, 0, 0) });
  const out = BLEED + GAP;
  for (const y of [y0, y1]) { line(x0 - out - MARK, y, x0 - out, y); line(x1 + out, y, x1 + out + MARK, y); }
  for (const x of [x0, x1]) { line(x, y0 - out - MARK, x, y0 - out); line(x, y1 + out, x, y1 + out + MARK); }
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText(o.note, { x: pt(x0), y: pt(3), size: 6, font, color: rgb(.4, .4, .4) });
  // Plain (not packed) objects: older print shop software reads these best.
  return new Blob([await doc.save({ useObjectStreams: false }) as BlobPart], { type: "application/pdf" });
}
