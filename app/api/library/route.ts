import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { addMine, listMine, removeMine } from "@/lib/myLibrary";
import { badCanvas, num } from "@/lib/validate";
import type { SetPart } from "@/lib/library";
import type { Invitation, Layer } from "@/lib/types";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
// Only these settings of an element are kept.
const KEYS = ["kind", "ref", "src", "text", "font", "size", "weight", "italic", "spacing", "caps", "w", "r", "o", "flip", "flipY", "back", "paint", "hue", "sat", "light", "shadow", "name", "dx", "dy"] as const;

export async function GET() {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  return NextResponse.json(await listMine());
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  const body = await req.json().catch(() => null) as { name?: unknown; thumb?: unknown; parts?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
  const thumb = typeof body?.thumb === "string" ? body.thumb : "";
  if (!name) return fail("Give the element a name.");
  if (thumb && (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(thumb) || thumb.length > 200_000)) return fail("The small picture is not valid.");
  if (!Array.isArray(body?.parts) || !body.parts.length || body.parts.length > 60) return fail("Select between 1 and 60 elements.");
  const parts = (body.parts as Record<string, unknown>[]).map((p) => Object.fromEntries(KEYS.filter((k) => p?.[k] !== undefined).map((k) => [k, p[k]]))) as SetPart[];
  if (!parts.every((p) => num(p.dx, -200, 200) && num(p.dy, -2000, 2000) && typeof p.dx === "number" && typeof p.dy === "number")) return fail("An element is not valid.");
  const layers = parts.map(({ dx, dy, ...p }, i) => ({ ...p, id: `p${i}`, block: "check", x: 50 + dx, y: 50 + dy }) as Layer);
  const bad = badCanvas({ layers } as Invitation["design"]);
  if (bad) return fail(bad);
  return NextResponse.json(await addMine({ name, thumb, parts }));
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return fail("Please log in again.", 401);
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[a-f0-9]{16}$/.test(id)) return fail("Not found.", 404);
  await removeMine(id);
  return NextResponse.json({ ok: true });
}
