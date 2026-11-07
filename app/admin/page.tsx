import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteInvitation, getInvitation, listInvitations, listRequests, saveInvitation } from "@/lib/store";
import { deleteGuests, listGuests } from "@/lib/guests";
import { deletePreview } from "@/lib/preview";
import { deleteVersions } from "@/lib/versions";
import { EVENTS, uid } from "@/lib/catalog";
import AdminNav from "@/components/admin/AdminNav";
import Dashboard, { type Card } from "@/components/admin/Dashboard";

export const dynamic = "force-dynamic";

const daysUntil = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const today = new Date().toISOString().slice(0, 10);
  return Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
};

export default async function Admin() {
  await requireAdmin();
  const items = await listInvitations();
  const waiting = (await listRequests()).filter((r) => !r.handled).length;
  async function remove(form: FormData) {
    "use server";
    await requireAdmin();
    const id = String(form.get("id"));
    await deleteInvitation(id);
    await deleteGuests(id);
    await deletePreview(id);
    await deleteVersions(id);
    revalidatePath("/admin");
  }
  async function duplicate(form: FormData) {
    "use server";
    await requireAdmin();
    const from = await getInvitation(String(form.get("id")));
    if (!from) return;
    const now = new Date().toISOString();
    const copy = { ...structuredClone(from), id: uid() + uid(), slug: `${from.slug.slice(0, 70)}-${uid().slice(0, 5)}`, status: "draft" as const, createdAt: now, updatedAt: now };
    await saveInvitation(copy);
    redirect(`/admin/${copy.id}`);
  }
  const lists = await Promise.all(items.map((inv) => listGuests(inv.id)));
  const cards: Card[] = items.map((inv, i) => ({
    inv,
    guests: lists[i].length,
    coming: lists[i].reduce((n, g) => n + (g.status === "yes" ? g.count : 0), 0),
    name: [inv.details.nameA.en || inv.details.nameA.ar, inv.details.nameB.en || inv.details.nameB.ar].filter(Boolean).join(" & ") || "Untitled",
    event: EVENTS.find((e) => e.id === inv.eventType)?.label.en ?? "Event",
    days: daysUntil(inv.details.date),
  }));
  return <><AdminNav /><Dashboard cards={cards} waiting={waiting} remove={remove} duplicate={duplicate} /></>;
}
