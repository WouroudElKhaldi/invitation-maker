"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { Guest } from "@/lib/types";
import QrBox from "./QrBox";
import "./dashboard.css";
import "./guests.css";

type Row = { name: string; phone: string; seats: number; group: string; table: string };
export type GuestEdit = Row & { status: Guest["status"]; count: number };

type Props = {
  invId: string; title: string; published: boolean; hasRsvp: boolean; guests: Guest[]; message: string;
  add: (rows: Row[]) => Promise<void>;
  edit: (id: string, patch: GuestEdit) => Promise<void>;
  remove: (id: string) => Promise<void>;
  sent: (id: string) => Promise<void>;
  saveMessage: (message: string) => Promise<void>;
};

const REPLY = { waiting: "No reply yet", yes: "Coming", no: "Not coming" };

// One guest per line: name, phone, seats, group, table. Commas, Arabic commas and tabs all work.
export function parseList(textValue: string): Row[] {
  return textValue.split(/\r?\n/).map((line) => {
    const [name = "", phone = "", seats = "", group = "", table = ""] = line.split(/[,،\t]/).map((p) => p.trim());
    return { name, phone, seats: Number(seats) || 1, group, table };
  }).filter((r) => r.name);
}

// Excel runs cells that start with these signs as formulas, and replies come from the public.
const cell = (v: string | number) => {
  const s = String(v);
  const safe = /^\+?[\d\s()-]+$/.test(s) || !/^[=+\-@\t\r]/.test(s) ? s : `'${s}`;
  return `"${safe.replaceAll('"', '""')}"`;
};

const phoneDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "");

function EditRow({ g, save, close }: { g: Guest; save: Props["edit"]; close: () => void }) {
  const [v, setV] = useState<GuestEdit>({ name: g.name, phone: g.phone, seats: g.seats, group: g.group, table: g.table ?? "", status: g.status, count: g.count || 1 });
  const set = (p: Partial<GuestEdit>) => setV({ ...v, ...p });
  const submit = async (e: FormEvent) => { e.preventDefault(); await save(g.id, v); close(); };
  return (
    <form className="gs-edit" onSubmit={submit}>
      <label>Name<input required maxLength={80} value={v.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label>Phone<input dir="ltr" maxLength={30} value={v.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
      <label>Seats<input type="number" min={1} max={50} value={v.seats} onChange={(e) => set({ seats: Number(e.target.value) })} /></label>
      <label>Group<input maxLength={40} value={v.group} onChange={(e) => set({ group: e.target.value })} /></label>
      <label>Table<input maxLength={30} value={v.table} onChange={(e) => set({ table: e.target.value })} /></label>
      <label>Reply<select value={v.status} onChange={(e) => set({ status: e.target.value as Guest["status"] })}>{Object.entries(REPLY).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      {v.status === "yes" && <label>People coming<input type="number" min={1} max={v.seats} value={v.count} onChange={(e) => set({ count: Number(e.target.value) })} /></label>}
      <div className="gs-edit-actions"><button type="submit" className="gs-primary">Save</button><button type="button" onClick={close}>Cancel</button></div>
    </form>
  );
}

export default function Guests({ invId, title, published, hasRsvp, guests, message, add, edit, remove, sent, saveMessage }: Props) {
  const [origin, setOrigin] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Row>({ name: "", phone: "", seats: 2, group: "", table: "" });
  const [paste, setPaste] = useState(false);
  const [list, setList] = useState("");
  const [note, setNote] = useState(message);
  const [editing, setEditing] = useState("");
  const [qr, setQr] = useState<Guest | null>(null);
  const [copied, setCopied] = useState("");
  useEffect(() => { setOrigin(location.origin); }, []);

  const link = (g: Guest) => `${origin}/g/${invId}/${g.token}`;
  const yes = guests.filter((g) => g.status === "yes");
  const no = guests.filter((g) => g.status === "no");
  const waiting = guests.filter((g) => g.status === "waiting");
  const people = yes.reduce((n, g) => n + g.count, 0);
  const seats = guests.reduce((n, g) => n + (g.status === "no" ? 0 : g.status === "yes" ? g.count : g.seats), 0);
  const words = search.trim().toLowerCase();
  const shown = guests.filter((g) => (filter === "all" || g.status === filter) && (!words || `${g.name} ${g.group} ${g.phone}`.toLowerCase().includes(words)));
  const rows = parseList(list);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (paste) { await add(rows); setList(""); setPaste(false); return; }
    await add([form]);
    setForm({ ...form, name: "", phone: "" });
  };
  const copy = (g: Guest) => { navigator.clipboard?.writeText(link(g)); setCopied(g.id); setTimeout(() => setCopied(""), 1500); };
  const whatsapp = (g: Guest) => {
    const words2 = note.replaceAll("{name}", g.name).replaceAll("{link}", link(g));
    window.open(`https://wa.me/${phoneDigits(g.phone)}?text=${encodeURIComponent(words2)}`, "_blank", "noopener");
    sent(g.id);
  };
  const exportCsv = () => {
    const head = ["Name", "Group", "Table", "Phone", "Seats", "Reply", "People coming", "Message", "Sent", "Opened", "Replied", "Personal link"];
    const body = guests.map((g) => [g.name, g.group, g.table ?? "", g.phone, g.seats, REPLY[g.status], g.count, g.message, g.sentAt.slice(0, 10), g.openedAt.slice(0, 10), g.repliedAt.slice(0, 10), g.source === "list" ? link(g) : ""]);
    const csv = `﻿${[head, ...body].map((r) => r.map(cell).join(",")).join("\r\n")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "guests.csv"; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <main className="board guests">
      <header className="gs-head">
        <div><Link href={`/admin/${invId}`} className="gs-back">‹ Back to the invitation</Link><h1>Guests of {title}</h1></div>
        <button type="button" className="gs-ghost" disabled={!guests.length} onClick={exportCsv}>Export to Excel (CSV)</button>
      </header>

      {!published && <p className="gs-warn">This invitation is a draft. Personal links will open after you publish it.</p>}
      {!hasRsvp && <p className="gs-warn">The RSVP section is off, so guests cannot reply yet. Add it in the editor under Sections.</p>}
      {origin.includes("localhost") && <p className="gs-warn">Links and QR codes only work on this computer until the site is online. Please do not send them to guests yet.</p>}

      <section className="bd-stats gs-stats" aria-label="Summary">
        <div><strong>{guests.length}</strong><span>Invitations</span></div>
        <div><strong>{people}</strong><span>People coming</span></div>
        <div><strong>{no.length}</strong><span>Not coming</span></div>
        <div><strong>{waiting.length}</strong><span>No reply yet</span></div>
        <div><strong>{seats}</strong><span>Seats to plan for</span></div>
      </section>

      <div className="gs-panels">
        <form className="gs-card" onSubmit={submit}>
          <div className="gs-card-head"><h2>Add guests</h2><button type="button" className="gs-link" onClick={() => setPaste(!paste)}>{paste ? "Add one guest" : "Paste a list"}</button></div>
          {paste ? <>
            <label className="gs-field">One guest per line: name, phone, seats, group, table<textarea rows={6} value={list} placeholder={"Sara Haddad, +961 70 000 000, 2, Family\nعائلة الأحمد، +961 71 000 000، 4، الأصدقاء"} onChange={(e) => setList(e.target.value)} /></label>
            <button type="submit" className="gs-primary" disabled={!rows.length}>Add {rows.length || ""} {rows.length === 1 ? "guest" : "guests"}</button>
          </> : <>
            <div className="gs-grid">
              <label className="gs-field">Name<input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="gs-field">Phone with country code<input dir="ltr" maxLength={30} placeholder="+961 70 000 000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
              <label className="gs-field">Seats<input type="number" min={1} max={50} value={form.seats} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })} /></label>
              <label className="gs-field">Group (optional)<input maxLength={40} placeholder="Family, friends…" value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} /></label>
              <label className="gs-field">Table (optional)<input maxLength={30} value={form.table} onChange={(e) => setForm({ ...form, table: e.target.value })} /></label>
            </div>
            <button type="submit" className="gs-primary">Add guest</button>
          </>}
        </form>
        <div className="gs-card">
          <div className="gs-card-head"><h2>WhatsApp message</h2></div>
          <label className="gs-field">{"{name} becomes the guest's name and {link} their personal link."}<textarea rows={5} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => { if (note !== message) saveMessage(note); }} /></label>
        </div>
      </div>

      <div className="bd-tools">
        <div className="bd-pills" role="group" aria-label="Show">
          {[["all", "All"], ["yes", "Coming"], ["no", "Not coming"], ["waiting", "No reply yet"]].map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        <input type="search" value={search} placeholder="Search guests" aria-label="Search guests" onChange={(e) => setSearch(e.target.value)} />
      </div>

      {!guests.length && <p className="bd-empty">No guests yet. Add your first guest above, or paste a whole list.</p>}
      {guests.length > 0 && !shown.length && <p className="bd-empty">Nothing matches. Try another search or filter.</p>}
      <ul className="gs-list">
        {shown.map((g) => (
          <li key={g.id} className="gs-row">
            {editing === g.id ? <EditRow g={g} save={edit} close={() => setEditing("")} /> : <>
              <div className="gs-who">
                <strong><bdi>{g.name}</bdi></strong>
                <small>{[g.group, g.table && `Table ${g.table}`, g.phone && <bdi key="p" dir="ltr">{g.phone}</bdi>, g.source === "open" ? "Replied on the shared link" : `${g.seats} ${g.seats === 1 ? "seat" : "seats"}`].filter(Boolean).map((p, i) => <span key={i}>{p}</span>)}</small>
                {g.message && <p><bdi>{g.message}</bdi></p>}
              </div>
              <div className="gs-state">
                <span className={`gs-badge ${g.status}`}>{REPLY[g.status]}{g.status === "yes" && ` · ${g.count}`}</span>
                {g.source === "list" && <small>{g.openedAt ? "Opened" : g.sentAt ? "Sent" : "Not sent"}</small>}
              </div>
              <div className="gs-actions">
                {g.source === "list" && <>
                  <button type="button" onClick={() => whatsapp(g)}>WhatsApp</button>
                  <button type="button" onClick={() => copy(g)}>{copied === g.id ? "Copied" : "Copy link"}</button>
                  <button type="button" onClick={() => setQr(g)}>QR code</button>
                </>}
                <button type="button" onClick={() => setEditing(g.id)}>Edit</button>
                <button type="button" className="danger" aria-label={`Delete ${g.name}`} onClick={() => { if (window.confirm(`Delete ${g.name}? Their personal link will stop working.`)) remove(g.id); }}>Delete</button>
              </div>
            </>}
          </li>
        ))}
      </ul>

      {qr && (
        <div className="gs-modal" role="dialog" aria-modal="true" aria-label={`QR code for ${qr.name}`} onClick={(e) => { if (e.target === e.currentTarget) setQr(null); }}>
          <div>
            <h2><bdi>{qr.name}</bdi></h2>
            <QrBox link={link(qr)} file={`guest-${qr.id}`} />
            <button type="button" className="gs-link" onClick={() => setQr(null)}>Close</button>
          </div>
        </div>
      )}
    </main>
  );
}
