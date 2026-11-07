import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getInvitation, saveInvitation } from "@/lib/store";
import { addGuests, listGuests, removeGuest, updateGuest, type NewGuest } from "@/lib/guests";
import { GUEST_MESSAGE } from "@/lib/catalog";
import AdminNav from "@/components/admin/AdminNav";
import Guests, { type GuestEdit } from "@/components/admin/Guests";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const seatsOf = (v: unknown) => Math.min(50, Math.max(1, Math.floor(Number(v)) || 1));

export default async function GuestsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const inv = await getInvitation(id);
  if (!inv) notFound();
  const guests = await listGuests(id);
  const lang = inv.languages === "both" ? inv.primaryLang : inv.languages;
  const here = `/admin/${id}/guests`;

  async function add(rows: NewGuest[]) {
    "use server";
    await requireAdmin();
    const clean = rows.slice(0, 1000).map((r) => ({ name: text(r.name, 80), phone: text(r.phone, 30), seats: seatsOf(r.seats), group: text(r.group, 40), table: text(r.table, 30) })).filter((r) => r.name);
    if (clean.length) await addGuests(id, clean);
    revalidatePath(here);
  }
  async function edit(guestId: string, patch: GuestEdit) {
    "use server";
    await requireAdmin();
    const seats = seatsOf(patch.seats);
    const status = patch.status === "yes" || patch.status === "no" ? patch.status : "waiting";
    const count = status === "yes" ? Math.min(seats, Math.max(1, Math.floor(Number(patch.count)) || 1)) : 0;
    const name = text(patch.name, 80);
    if (name) await updateGuest(id, text(guestId, 40), { name, phone: text(patch.phone, 30), seats, group: text(patch.group, 40), table: text(patch.table, 30), status, count });
    revalidatePath(here);
  }
  async function remove(guestId: string) {
    "use server";
    await requireAdmin();
    await removeGuest(id, text(guestId, 40));
    revalidatePath(here);
  }
  async function sent(guestId: string) {
    "use server";
    await requireAdmin();
    await updateGuest(id, text(guestId, 40), { sentAt: new Date().toISOString() });
    revalidatePath(here);
  }
  async function saveMessage(message: string) {
    "use server";
    await requireAdmin();
    const fresh = await getInvitation(id);
    if (!fresh) return;
    const before = fresh.labels.guestMessage ?? { en: "", ar: "" };
    await saveInvitation({ ...fresh, labels: { ...fresh.labels, guestMessage: { ...before, [lang]: text(message, 600) } } });
    revalidatePath(here);
  }

  const title = [inv.details.nameA.en || inv.details.nameA.ar, inv.details.nameB.en || inv.details.nameB.ar].filter(Boolean).join(" & ") || "Untitled";
  return (
    <>
      <AdminNav />
      <Guests invId={id} title={title} published={inv.status === "published"} guests={guests}
        hasRsvp={inv.blocks.some((b) => b.type === "rsvp" && b.enabled)}
        message={inv.labels.guestMessage?.[lang] || GUEST_MESSAGE[lang]}
        add={add} edit={edit} remove={remove} sent={sent} saveMessage={saveMessage} />
    </>
  );
}
