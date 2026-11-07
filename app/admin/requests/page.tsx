import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deleteRequest, listRequests, markRequest } from "@/lib/store";
import { EVENTS } from "@/lib/catalog";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function Requests() {
  await requireAdmin();
  const items = await listRequests();
  async function toggle(form: FormData) {
    "use server";
    await requireAdmin();
    await markRequest(String(form.get("id")), form.get("handled") === "1");
    revalidatePath("/admin/requests");
  }
  async function remove(form: FormData) {
    "use server";
    await requireAdmin();
    await deleteRequest(String(form.get("id")));
    revalidatePath("/admin/requests");
  }
  return (
    <>
      <AdminNav />
      <main className="dash">
        <header><h1>Client requests</h1></header>
        {items.length === 0 && <p className="empty">Requests from the home page will appear here.</p>}
        <ul className="req-list">
          {items.map((r) => (
            <li key={r.id} className={r.handled ? "handled" : ""}>
              <div>
                <strong>{r.name}</strong>
                <a dir="ltr" href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{r.phone}</a>
                <small>{EVENTS.find((e) => e.id === r.event)?.label.en ?? r.event}{r.date ? ` · ${r.date}` : ""} · received {r.createdAt.slice(0, 10)}</small>
                {r.message && <p dir="auto">{r.message}</p>}
              </div>
              <div className="btn-line">
                <form action={toggle}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="handled" value={r.handled ? "0" : "1"} /><button className="ghost small" type="submit">{r.handled ? "Mark as new" : "Mark as handled"}</button></form>
                <form action={remove}><input type="hidden" name="id" value={r.id} /><button className="link danger" type="submit">Delete</button></form>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
