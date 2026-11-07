"use client";
import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { FONTS, PAGE_TEXTURES, decorOf } from "@/lib/catalog";
import { DecorArt, decorVars } from "@/components/invitation/Decor";
import type { Invitation } from "@/lib/types";
import "./dashboard.css";

export type Card = { inv: Invitation; name: string; event: string; days: number | null; guests: number; coming: number };


function when(c: Card) {
  if (!c.inv.details.date) return "No date yet";
  const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${c.inv.details.date}T12:00:00Z`));
  if (c.days === null) return date;
  if (c.days < 0) return `${date} · Passed`;
  return `${date} · ${c.days === 0 ? "Today" : c.days === 1 ? "Tomorrow" : `In ${c.days} days`}`;
}

function Preview({ c }: { c: Card }) {
  const d = c.inv.design, p = d.palette, art = decorOf(d);
  const font = FONTS.find((f) => f.id === d.font) ?? FONTS[0];
  const tex = PAGE_TEXTURES.find((t) => t.id === d.pageTexture && t.id !== "none");
  const style = { background: p.bg, color: p.ink, "--d1": p.accent2, "--d2": `color-mix(in srgb, ${p.accent2} 45%, white)`, "--d3": p.accent, "--d4": p.accent, ...decorVars(d), ...(tex ? { backgroundImage: `url(/textures/${tex.id}.jpg)`, backgroundSize: "cover", backgroundColor: p.bg, backgroundBlendMode: tex.tint ? "multiply" : "normal" } : {}) } as CSSProperties;
  const [a, b] = [c.inv.details.nameA.en || c.inv.details.nameA.ar, c.inv.details.nameB.en || c.inv.details.nameB.ar];
  return (
    <span className="dc-preview" style={style}>
      {art.id !== "none" && <><DecorArt id={art.id} className="pv-a" /><DecorArt id={art.id} className="pv-b" /></>}
      <span className="pv-names" style={{ fontFamily: `"${font.headEn}", "${font.headAr}", serif` }}>
        {a || "Your names"}{b && <><i>&amp;</i>{b}</>}
      </span>
    </span>
  );
}

export default function Dashboard({ cards, waiting, remove, duplicate }: { cards: Card[]; waiting: number; remove: (form: FormData) => Promise<void>; duplicate: (form: FormData) => Promise<void> }) {
  const fontLinks = [...new Set(cards.map((c) => (FONTS.find((f) => f.id === c.inv.design.font) ?? FONTS[0])).flatMap((f) => [f.headEn, f.headAr]))].map((f) => `family=${encodeURIComponent(f).replaceAll("%20", "+")}`).join("&");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState("");
  const live = cards.filter((c) => c.inv.status === "published").length;
  const next = cards.filter((c) => c.days !== null && c.days >= 0).sort((x, y) => x.days! - y.days!)[0];
  const words = search.trim().toLowerCase();
  const shown = cards.filter((c) => (filter === "all" || c.inv.status === filter) && (!words || `${c.name} ${c.event}`.toLowerCase().includes(words)));
  const copy = (slug: string) => { navigator.clipboard?.writeText(`${location.origin}/i/${slug}`); setCopied(slug); setTimeout(() => setCopied(""), 1500); };

  return (
    <main className="board">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&${fontLinks}&display=swap`} />
      <header className="bd-hero">
        <DecorArt id="fa-roses-blush" className="bd-art" />
        <div>
          <h1>Your invitations</h1>
          <p>{next ? `Next up: ${next.name}, ${next.days === 0 ? "today" : next.days === 1 ? "tomorrow" : `in ${next.days} days`}.` : "Everything you design lives here."}</p>
        </div>
        <Link className="bd-new" href="/admin/new">+ New invitation</Link>
      </header>

      <section className="bd-stats" aria-label="Summary">
        <div><strong>{cards.length}</strong><span>Invitations</span></div>
        <div><strong>{live}</strong><span>Published</span></div>
        <div><strong>{cards.length - live}</strong><span>Drafts</span></div>
        <Link href="/admin/requests"><strong>{waiting}</strong><span>New requests</span></Link>
      </section>

      <div className="bd-tools">
        <div className="bd-pills" role="group" aria-label="Show">
          {[["all", "All"], ["published", "Published"], ["draft", "Drafts"]].map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        <input type="search" value={search} placeholder="Search by name or event" aria-label="Search invitations" onChange={(e) => setSearch(e.target.value)} />
      </div>

      <ul className="bd-grid">
        {filter === "all" && !words && <li className="bd-add"><Link href="/admin/new"><b>+</b><span>Create a new invitation</span></Link></li>}
        {shown.map((c) => (
          <li key={c.inv.id} className="dcard">
            <Link href={`/admin/${c.inv.id}`} aria-label={`Edit ${c.name}`}>
              <Preview c={c} />
              <span className={`bd-status ${c.inv.status}`}>{c.inv.status === "published" ? "Published" : "Draft"}</span>
            </Link>
            <div className="dc-body">
              <strong>{c.name}</strong>
              <small>{c.event}</small>
              <small>{when(c)}</small>
              {c.guests > 0 && <small>{c.guests} {c.guests === 1 ? "guest" : "guests"} · {c.coming} coming</small>}
              <div className="dc-actions">
                <Link href={`/admin/${c.inv.id}`}>Edit</Link>
                <Link href={`/admin/${c.inv.id}/guests`}>Guests</Link>
                {c.inv.status === "published" && <><a href={`/i/${c.inv.slug}`} target="_blank" rel="noreferrer">View</a><button type="button" onClick={() => copy(c.inv.slug)}>{copied === c.inv.slug ? "Copied" : "Copy link"}</button></>}
                <form action={duplicate}><input type="hidden" name="id" value={c.inv.id} /><button type="submit">Duplicate</button></form>
                <form action={remove} onSubmit={(e) => { if (!window.confirm(`Delete "${c.name}"? This cannot be undone, and its link will stop working.`)) e.preventDefault(); }}><input type="hidden" name="id" value={c.inv.id} /><button type="submit" className="danger" aria-label={`Delete ${c.name}`}>Delete</button></form>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && (words || filter !== "all") && <p className="bd-empty">Nothing matches. Try another search or filter.</p>}
    </main>
  );
}
