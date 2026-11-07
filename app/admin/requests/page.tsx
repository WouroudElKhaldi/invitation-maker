import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deleteRequest, listRequests, markRequest } from "@/lib/store";
import { EVENTS } from "@/lib/catalog";
import AdminNav from "@/components/admin/AdminNav";
import { DecorArt } from "@/components/invitation/Decor";
import "@/components/admin/dashboard.css";
import "@/components/admin/admin-pages.css";

export const dynamic = "force-dynamic";
type Show = "new" | "handled" | "all";

const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : days < 30 ? `${days} days ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const when = (date: string) => {
  const d = new Date(`${date}T12:00:00`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
};
const Svg = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export default async function Requests({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin();
  const all = await listRequests();
  const show: Show = ((await searchParams).show as Show) || (all.some((r) => !r.handled) ? "new" : "all");
  const open = all.filter((r) => !r.handled).length;
  const items = all.filter((r) => show === "all" || (show === "new" ? !r.handled : r.handled));
  const week = all.filter((r) => Date.now() - new Date(r.createdAt).getTime() < 7 * 86_400_000).length;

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
      <main className="board">
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap" />
        <header className="bd-hero ap-hero">
          <DecorArt id="fa-roses-blush" className="bd-art" />
          <div>
            <h1>Client requests</h1>
            <p>{open ? `${open} waiting for a reply.` : "All caught up."} People who asked for an invitation on your website.</p>
          </div>
        </header>

        <section className="bd-stats ap-stats" aria-label="Summary">
          <div><strong>{open}</strong><span>New</span></div>
          <div><strong>{all.length - open}</strong><span>Handled</span></div>
          <div><strong>{week}</strong><span>This week</span></div>
        </section>

        {all.length > 0 && <nav className="bd-pills ap-pills" aria-label="Show">
          {(["new", "handled", "all"] as Show[]).map((s) => <Link key={s} href={`/admin/requests?show=${s}`} aria-current={show === s ? "page" : undefined}>{s === "new" ? `New (${open})` : s === "handled" ? `Handled (${all.length - open})` : `All (${all.length})`}</Link>)}
        </nav>}

        {all.length === 0 ? (
          <div className="ap-empty">
            <DecorArt id="fa-roses-blush" className="ap-empty-art" />
            <h2>No requests yet</h2>
            <p>When someone fills in the form on your home page, they show up here with their phone number, event and message.</p>
            <a className="bd-new" href="/#request" target="_blank" rel="noreferrer">See the form</a>
          </div>
        ) : items.length === 0 ? (
          <p className="bd-empty">{show === "new" ? "No new requests. Everything has been handled." : "Nothing here yet."}</p>
        ) : (
          <ul className="ap-reqs">
            {items.map((r) => {
              const event = EVENTS.find((e) => e.id === r.event)?.label.en ?? r.event;
              const phone = r.phone.replace(/[^\d+]/g, "");
              return (
                <li key={r.id} className={`ap-req ${r.handled ? "is-done" : ""}`}>
                  <div className="ap-req-top">
                    <span className="ap-avatar" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase() || "?"}</span>
                    <div className="ap-who">
                      <strong dir="auto">{r.name}</strong>
                      <small>{r.handled ? "Handled" : "New"} · received {ago(r.createdAt)}</small>
                    </div>
                    {!r.handled && <span className="ap-dot" title="New" />}
                  </div>
                  <div className="ap-tags">
                    <span className="ap-tag">{event}</span>
                    {r.date && <span className="ap-tag ap-date"><Svg d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />{when(r.date)}</span>}
                  </div>
                  {r.message ? <blockquote dir="auto">{r.message}</blockquote> : <p className="ap-none">No message.</p>}
                  <div className="ap-contact">
                    <a className="ap-btn ap-wa" href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><Svg d="M4 20l1.4-4A8 8 0 1 1 8 18.6zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8A4 4 0 0 1 10.2 11l.8-1-1-2z" />WhatsApp</a>
                    <a className="ap-btn" href={`tel:${phone}`}><Svg d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /><span dir="ltr">{r.phone}</span></a>
                  </div>
                  <div className="ap-actions">
                    <Link href="/admin/new">Start an invitation</Link>
                    <form action={toggle}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="handled" value={r.handled ? "0" : "1"} /><button type="submit">{r.handled ? "Mark as new" : "Mark as handled"}</button></form>
                    <form action={remove}><input type="hidden" name="id" value={r.id} /><button type="submit" className="danger">Delete</button></form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
