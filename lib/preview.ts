// The picture shown when an invitation link is shared (WhatsApp, iMessage, Facebook).
// The editor makes it from the real main screen; it is kept in data/previews.
import { promises as fs } from "fs";
import path from "path";

export const PREVIEW_DIR = path.join(process.cwd(), "data", "previews");
const ok = (id: string) => /^[a-z0-9]+$/.test(id);

export type PreviewInfo = { key: string; v: number };

export async function previewInfo(id: string): Promise<PreviewInfo | null> {
  if (!ok(id)) return null;
  try { return JSON.parse(await fs.readFile(path.join(PREVIEW_DIR, `${id}.json`), "utf8")); } catch { return null; }
}

export async function previewImage(id: string): Promise<Buffer | null> {
  if (!ok(id)) return null;
  try { return await fs.readFile(path.join(PREVIEW_DIR, `${id}.jpg`)); } catch { return null; }
}

export async function deletePreview(id: string) {
  if (!ok(id)) return;
  await Promise.all(["jpg", "json"].map((x) => fs.rm(path.join(PREVIEW_DIR, `${id}.${x}`), { force: true })));
}

export async function savePreview(id: string, key: string, jpg: Buffer) {
  if (!ok(id)) throw new Error("bad id");
  await fs.mkdir(PREVIEW_DIR, { recursive: true });
  await fs.writeFile(path.join(PREVIEW_DIR, `${id}.jpg`), jpg);
  const info: PreviewInfo = { key, v: Date.now() };
  await fs.writeFile(path.join(PREVIEW_DIR, `${id}.json`), JSON.stringify(info));
  return info;
}
