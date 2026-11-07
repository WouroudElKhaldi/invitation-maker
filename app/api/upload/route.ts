import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { UPLOADS } from "@/lib/store";

const TYPES: Record<string, { ext: string; max: number }> = {
  "image/jpeg": { ext: "jpg", max: 8 },
  "image/png": { ext: "png", max: 8 },
  "image/webp": { ext: "webp", max: 8 },
  "audio/mpeg": { ext: "mp3", max: 15 },
};

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file was sent." }, { status: 400 });
  const type = TYPES[file.type];
  if (!type) return NextResponse.json({ error: "Use a JPG, PNG, WebP or MP3 file." }, { status: 400 });
  if (file.size > type.max * 1024 * 1024) return NextResponse.json({ error: `This file must be under ${type.max} MB.` }, { status: 400 });
  await fs.mkdir(UPLOADS, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${type.ext}`;
  await fs.writeFile(path.join(UPLOADS, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/api/files/${name}` });
}
