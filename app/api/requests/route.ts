import { NextResponse } from "next/server";
import { blockedFor, clientIp, hit } from "@/lib/limit";
import { saveRequest } from "@/lib/store";
import { EVENTS } from "@/lib/catalog";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const key = `request:${await clientIp()}`;
  if (blockedFor(key, 5)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  // Bots fill the hidden field. They get a normal reply and nothing is stored.
  if (text(body.website, 100)) return NextResponse.json({ ok: true });
  const name = text(body.name, 100), phone = text(body.phone, 40), event = text(body.event, 40);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(body.date ?? "") ? body.date : "";
  if (!name || !phone || !EVENTS.some((e) => e.id === event)) return NextResponse.json({ error: "Please fill in the required fields." }, { status: 400 });
  hit(key, 60);
  await saveRequest({ name, phone, event, date, message: text(body.message, 1000) });
  return NextResponse.json({ ok: true });
}
