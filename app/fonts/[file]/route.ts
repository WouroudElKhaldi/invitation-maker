import { promises as fs } from "fs";
import path from "path";
import { FONT_DIR } from "@/lib/fontCache";

// Font files kept by lib/fontCache. Their names are hashes, so they never change and cache for a year.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[a-f0-9]{20}\.woff2$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(FONT_DIR, file));
    return new Response(new Uint8Array(buf), { headers: { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
