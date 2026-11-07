import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { saveInvitation } from "@/lib/store";
import type { CSSProperties } from "react";
import { DECORS, EVENT_GROUPS, EVENTS, PALETTES, eventDecor, newInvitation } from "@/lib/catalog";
import { DecorArt } from "@/components/invitation/Decor";
import "@/components/admin/editor.css";
import AdminNav from "@/components/admin/AdminNav";

export default async function NewInvitation() {
  await requireAdmin();
  async function create(form: FormData) {
    "use server";
    await requireAdmin();
    const inv = newInvitation(String(form.get("event")));
    await saveInvitation(inv);
    redirect(`/admin/${inv.id}`);
  }
  return (
    <>
    <AdminNav />
    <main className="dash">
      <Link href="/admin" className="link">← All invitations</Link>
      <h1>Choose your event</h1>
      <p className="empty">Pick one to open it in the editor with a matching design and sections. You can change everything there.</p>
      {EVENT_GROUPS.map((g) => (
        <section key={g}>
          <h2>{g}</h2>
          <form action={create} className="ev-grid">
            {EVENTS.filter((e) => e.group === g).map((e) => {
              const c = PALETTES.find((p) => p.id === e.palette)!.colors;
              const art = e.theme === "botanical" ? eventDecor(e.id, EVENTS.indexOf(e)) : "sparkles";
              const nat = DECORS.find((d) => d.id === art)!.nat;
              const style = { background: c.bg, color: c.ink, "--d1": nat[0], "--d2": nat[1], "--d3": nat[2], "--d4": nat[3] } as CSSProperties;
              return (
                <button key={e.id} type="submit" name="event" value={e.id} className="ev" style={style}>
                  <DecorArt id={art} className="ev-a" /><DecorArt id={art} className="ev-b" />
                  <span><strong>{e.label.en}</strong><small lang="ar" dir="rtl">{e.label.ar}</small></span>
                </button>
              );
            })}
          </form>
        </section>
      ))}
    </main>
    </>
  );
}
