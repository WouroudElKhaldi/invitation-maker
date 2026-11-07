import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getInvitation } from "@/lib/store";
import { addVersion, listVersions, removeVersion } from "@/lib/versions";

type Ctx = { params: Promise<{ id: string }> };
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

// The list, newest first. Each version carries its full copy, for comparing and restoring.
export async function GET(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  return NextResponse.json(await listVersions((await params).id));
}

// A version is made from the invitation as last saved, so only checked data is ever kept.
export async function POST(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  const inv = await getInvitation((await params).id);
  if (!inv) return fail("Invitation not found.", 404);
  const body = await req.json().catch(() => null) as { name?: unknown; thumb?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
  const thumb = typeof body?.thumb === "string" ? body.thumb : "";
  if (!name) return fail("Give the version a name.");
  if (thumb && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(thumb) || thumb.length > 150_000)) return fail("The small picture is not valid.");
  return NextResponse.json(await addVersion(inv, name, thumb));
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  const v = new URL(req.url).searchParams.get("v") ?? "";
  if (!/^[a-f0-9]{12}$/.test(v)) return fail("Not found.", 404);
  await removeVersion((await params).id, v);
  return NextResponse.json({ ok: true });
}
