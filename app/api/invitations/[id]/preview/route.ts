import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getInvitation } from "@/lib/store";
import { previewInfo, savePreview } from "@/lib/preview";

type Ctx = { params: Promise<{ id: string }> };

// Which design the stored link picture was made from, so the editor only remakes it after changes.
export async function GET(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  return NextResponse.json((await previewInfo((await params).id)) ?? {});
}

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const { id } = await params;
  if (!(await getInvitation(id))) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
  const form = await req.formData();
  const file = form.get("file"), key = String(form.get("key") ?? "");
  if (!(file instanceof File) || file.type !== "image/jpeg" || file.size > 1_500_000) return NextResponse.json({ error: "Send a JPEG under 1.5 MB." }, { status: 400 });
  if (!/^[a-z0-9]{1,20}$/.test(key)) return NextResponse.json({ error: "Bad key." }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return NextResponse.json({ error: "Not a JPEG." }, { status: 400 });
  return NextResponse.json(await savePreview(id, key, buf));
}
