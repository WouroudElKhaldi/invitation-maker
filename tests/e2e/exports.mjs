// Files for sending and printing: story picture, print-ready PDFs and the video.
import { start, out } from "./helpers.mjs";
import fs from "fs";
// Chrome normally asks before a tab is recorded; these let the test answer "this tab".
const t = await start({ args: ["--auto-accept-this-tab-capture", "--use-fake-ui-for-media-stream"] });
const { page: p, ok } = t;
const jpegSize = (b) => { for (let i = 2; i < b.length;) { if (b[i] !== 0xff) return null; const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } return null; };
const save = async (label, ms = 60000) => {
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: ms }), p.click(`.st-panel button:has-text("${label}")`)]);
  const to = `${out}/${dl.suggestedFilename()}`; await dl.saveAs(to); return [to, fs.readFileSync(to)];
};
try {
  await t.login();
  const id = await t.newInvitation();
  await t.tab("Share");

  // Story picture.
  const [storyFile, story] = await save("Story picture");
  const sz = jpegSize(story);
  ok("story is 1080 x 1920", sz?.[0] === 1080 && sz?.[1] === 1920, JSON.stringify(sz));
  ok("story file name", storyFile.endsWith("-story.jpg"));

  // Print cards: page = trim + 3 mm bleed + 10 mm for the marks on every side; picture at 300 dpi.
  const mm = (v) => (v * 72) / 25.4;
  for (const [label, w, h] of [["Print card, tall", 99, 210], ["Print card, A5", 148, 210]]) {
    const [file, pdf] = await save(label);
    const text = pdf.toString("latin1");
    const box = text.match(/\/MediaBox \[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/);
    ok(`${label}: page has room for bleed and marks`, box && Math.abs(+box[1] - mm(w + 26)) < .5 && Math.abs(+box[2] - mm(h + 26)) < .5, box?.slice(1).join(" x "));
    const trim = text.match(/\/TrimBox \[\s*([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)\s*\]/);
    ok(`${label}: trim box is the card`, trim && Math.abs(+trim[3] - +trim[1] - mm(w)) < .5 && Math.abs(+trim[4] - +trim[2] - mm(h)) < .5, trim?.slice(1).join(" "));
    ok(`${label}: bleed box set`, /\/BleedBox/.test(text));
    const W = +(text.match(/\/Width (\d+)/)?.[1] ?? 0), H = +(text.match(/\/Height (\d+)/)?.[1] ?? 0);
    ok(`${label}: 300 dpi with bleed`, Math.abs(W - Math.round(((w + 6) / 25.4) * 300)) <= 1 && Math.abs(H - Math.round(((h + 6) / 25.4) * 300)) <= 1, `${W} x ${H}`);
    ok(`${label}: crop marks drawn`, (text.match(/ l\b|\bl\n/g) ?? []).length >= 8 || /\bm\b[\s\S]{0,40}\bl\b/.test(text));
    // The picture inside, to look at.
    const s0 = pdf.indexOf("stream", pdf.indexOf("/DCTDecode")) + 7, e0 = pdf.indexOf("endstream", s0);
    fs.writeFileSync(file.replace(/\.pdf$/, "-art.jpg"), pdf.subarray(s0 + (pdf[s0] === 0x0a ? 1 : 0), e0));
  }

  // Whole invitation PDF still works.
  const [, whole] = await save("Whole invitation");
  ok("whole invitation PDF", whole.subarray(0, 5).toString() === "%PDF-");

  // Video: opening, then a slow scroll; MP4 where Chrome can make it.
  const [vfile, video] = await save("Video", 90000);
  ok("video saved", video.length > 50_000, `${vfile} ${video.length}`);
  ok("video is MP4", vfile.endsWith(".mp4") && video.subarray(4, 8).toString() === "ftyp", vfile);
  ok("editor back to normal", (await p.locator('.st-panel button:has-text("Video")').isEnabled()) && !(await p.locator(".studio.is-recording").count()));
} catch (e) { t.ok("finished without crashing", false, String(e).slice(0, 300)); }
process.exitCode = (await t.end()) ? 1 : 0;
