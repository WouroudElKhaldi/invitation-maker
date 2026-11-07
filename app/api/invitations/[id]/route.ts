import { NextResponse } from "next/server";
import { pageFonts } from "@/lib/fontCache";
import { isAdmin } from "@/lib/auth";
import { getInvitation, listInvitations, saveInvitation } from "@/lib/store";
import type { Invitation } from "@/lib/types";
import { badCanvas, file, fontName, hex } from "@/lib/validate";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  const { id } = await params;
  const saved = await getInvitation(id);
  if (!saved) return fail("Invitation not found.", 404);
  const body = (await req.json()) as Invitation;
  const d = body.design;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(body.slug ?? "") || body.slug.length > 80) return fail("The link name can use only letters, numbers and dashes, and cannot end with a dash.");
  if ((await listInvitations()).some((i) => i.id !== id && i.slug === body.slug)) return fail("That link name is already used by another invitation.");
  if (!Object.values(d?.palette ?? {}).every((c) => hex.test(c))) return fail("One of the colors is not valid.");
  if (!fontName.test(d.customHead ?? "") || !fontName.test(d.customBody ?? "")) return fail("A font name can use only letters and numbers.");
  if (![d.decorColor, d.effectColor, d.nameColor, d.headingColor].every((c) => !c || hex.test(c))) return fail("One of the colors is not valid.");
  if (![d.fontEnHead, d.fontEnBody, d.fontArHead, d.fontArBody].every((f) => fontName.test(f ?? ""))) return fail("A font name can use only letters and numbers.");
  if (![d.decor, d.decorLayout, d.decorTone, d.frame, d.sectionStyle, d.bgStyle, d.dateStyle, d.pageTexture, d.foil, d.decorFilter, d.decorMotion, d.dividerStyle, d.headingStyle, d.buttonStyle, d.monogramStyle, d.nameLayout, d.heroPos, d.textAlign, d.heroAnim, d.openingMark, ...body.blocks.flatMap((b) => [b.style?.look, b.style?.anim])].every((v) => /^[a-z0-9-]*$/.test(v ?? ""))) return fail("One of the design options is not valid.");
  const canvas = badCanvas(d);
  if (canvas) return fail(canvas);
  if (!body.blocks.every((b) => !b.data.deadline || /^\d{4}-\d{2}-\d{2}$/.test(b.data.deadline))) return fail("The reply date is not valid.");
  const files = [d.photo, d.logo, d.bgImage, d.openingImage, d.music, d.decorImage, ...body.blocks.flatMap((b) => [...(b.data.photos ?? []), b.data.image, b.data.audio, b.style?.image])].filter(Boolean) as string[];
  if (!files.every((p) => file.test(p))) return fail("One of the uploaded files is not valid.");
  if (body.status === "published" && (!body.details.date || !(body.details.nameA.en.trim() || body.details.nameA.ar.trim()))) return fail("Add a name and a date before publishing.");
  await saveInvitation({ ...body, id, createdAt: saved.createdAt, updatedAt: new Date().toISOString() });
  // Fetch the fonts of a published invitation now, so its first guest does not wait for them.
  if (body.status === "published") void pageFonts(body).catch(() => {});
  return NextResponse.json({ ok: true });
}
