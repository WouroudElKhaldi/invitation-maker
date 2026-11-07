import { NextResponse } from "next/server";
import { blockedFor, clientIp, hit } from "@/lib/limit";
import { getInvitation } from "@/lib/store";
import { listGuests, markOpened, replyAsGuest, replyOpen } from "@/lib/guests";
import { rsvpClosed } from "@/lib/catalog";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const key = `rsvp:${await clientIp()}`;
  if (blockedFor(key, 40)) return fail("Too many requests.", 429);
  hit(key, 30);
  const body = await req.json().catch(() => null);
  if (!body) return fail("Invalid request.");
  // Bots fill the hidden field. They get a normal reply and nothing is stored.
  if (text(body.website, 100)) return NextResponse.json({ ok: true });

  const inv = await getInvitation(text(body.id, 40));
  if (inv?.status !== "published") return fail("Invitation not found.", 404);
  const token = text(body.token, 40);
  const guest = token ? (await listGuests(inv.id)).find((g) => g.token === token) : undefined;
  if (token && !guest) return fail("Invitation not found.", 404);

  if (body.seen === true) {
    if (guest && !guest.openedAt) await markOpened(inv.id, guest.token);
    return NextResponse.json({ ok: true });
  }

  const block = inv.blocks.find((b) => b.type === "rsvp" && b.enabled);
  if (!block) return fail("Replies are not open.", 403);
  if (rsvpClosed(block.data.deadline)) return fail("Replies are closed.", 403);
  if (!guest && !block.data.openReplies) return fail("Replies are not open.", 403);
  if (body.status !== "yes" && body.status !== "no") return fail("Please choose a reply.");

  const most = guest ? guest.seats : Math.max(1, block.data.maxSeats ?? 5);
  const wanted = block.data.askCount === false ? 1 : Math.floor(Number(body.count));
  const count = body.status === "yes" ? Math.min(most, Math.max(1, wanted || 1)) : 0;
  const reply = { status: body.status as "yes" | "no", count, message: block.data.askNote === false ? "" : text(body.message, 500) };

  if (guest) await replyAsGuest(inv.id, guest.token, reply);
  else {
    const name = text(body.name, 80);
    if (!name) return fail("Please add your name.");
    await replyOpen(inv.id, name, reply);
  }
  return NextResponse.json({ ok: true });
}
