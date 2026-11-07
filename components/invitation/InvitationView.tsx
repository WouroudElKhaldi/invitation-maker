"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import type { PageGuest, Block, Invitation, L, Lang } from "@/lib/types";
import { isDark, EFFECTS, FONTS, ITEM_BLOCKS, LABELS, LINK_BLOCKS, PAGE_TEXTURES, TEXT_BLOCKS, decorOf, rsvpClosed } from "@/lib/catalog";
import { ArchFrame, Divider, LancetFrame, LanternString, Motif, SilkBow, StarField } from "./Ornaments";
import { DecorLayer, DecorMini, DecorPiece, decorVars } from "./Decor";
import "./invitation.css";
import "./options.css";
import "./canvas.css";
import Layers from "./Layers";
import { moveOf, moveStyle } from "@/lib/canvas";

const pick = (v: L | undefined, lang: Lang) => {
  if (!v) return "";
  return v[lang]?.trim() || v[lang === "ar" ? "en" : "ar"]?.trim() || "";
};

const label = (inv: Invitation, key: string, lang: Lang) => pick(inv.labels?.[key], lang) || LABELS[key].text[lang];
const nu = (inv: Invitation) => (inv.design.digits === "western" ? "latn" : "arab");
const locale = (inv: Invitation, lang: Lang) => (lang === "ar" ? `ar-u-nu-${nu(inv)}` : "en-GB");
const num = (inv: Invitation, n: number, lang: Lang) => new Intl.NumberFormat(locale(inv, lang), { useGrouping: false }).format(n);

function formatDate(inv: Invitation, date: string, lang: Lang) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  return new Intl.DateTimeFormat(locale(inv, lang), { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function formatTime(inv: Invitation, date: string, time: string, lang: Lang) {
  if (!/^\d{2}:\d{2}$/.test(time)) return "";
  return new Intl.DateTimeFormat(lang === "ar" ? `ar-u-nu-${nu(inv)}` : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(`${date || "2026-01-01"}T${time}:00Z`));
}

function dateParts(inv: Invitation, date: string, lang: Lang) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const at = new Date(`${date}T12:00:00Z`), f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(inv, lang), { ...o, timeZone: "UTC" }).format(at);
  return { weekday: f({ weekday: "long" }), day: f({ day: "numeric" }), month: f({ month: "long" }), year: f({ year: "numeric" }) };
}

function DateBlock({ inv, lang, kind }: { inv: Invitation; lang: Lang; kind: string }) {
  const d = inv.details;
  const main = formatDate(inv, d.date, lang), clock = formatTime(inv, d.date, d.time, lang);
  const parts = dateParts(inv, d.date, lang);
  const hijri = d.showHijri && d.date ? <p className="hijri">{formatHijri(inv, d.date, lang)}</p> : null;
  if (!parts || kind === "lines") return main ? <div className="when"><p>{main}</p>{hijri}{clock && <p>{clock}</p>}</div> : null;
  const [y, m, day] = d.date.split("-").map(Number);
  const two = (n: number) => new Intl.NumberFormat(locale(inv, lang), { minimumIntegerDigits: 2, useGrouping: false }).format(n);
  const after = <>{clock && <p className="d-sub">{clock}</p>}{hijri}</>;
  switch (kind) {
    case "trio": return <div className="when-trio"><span>{parts.weekday}</span><strong><small>{parts.month}</small>{parts.day}<small>{parts.year}</small></strong><span>{clock}</span>{hijri}</div>;
    case "calendar": {
      const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), total = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const names = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale(inv, lang), { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2023, 0, 1 + i))));
      return <><div className="d-cal"><b>{parts.month} {parts.year}</b><div className="d-grid">{names.map((n, i) => <small key={i}>{n}</small>)}{Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}{Array.from({ length: total }, (_, i) => <span key={i} className={i + 1 === day ? "on" : ""}>{num(inv, i + 1, lang)}</span>)}</div></div>{after}</>;
    }
    case "leaf": return <><div className="d-leaf"><b>{parts.month}</b><strong className="date-num">{parts.day}</strong><span>{parts.weekday}</span></div>{after}</>;
    case "big": return <><div className="d-big"><strong className="date-num">{parts.day}</strong><span>{parts.month} {parts.year}</span><span className="d-sub">{parts.weekday}</span></div>{after}</>;
    case "dots": return <><p className="d-dots">{two(day)} · {two(m)} · {num(inv, y, lang)}</p><p className="d-sub">{parts.weekday}</p>{after}</>;
    case "ring": return <><div className="d-ring"><span>{parts.weekday}</span><strong className="date-num">{parts.day}</strong><span>{parts.month} {parts.year}</span></div>{after}</>;
    case "stacked": return <><div className="d-stack"><span>{parts.weekday}</span><strong className="date-num">{parts.day} {parts.month}</strong><span>{parts.year}</span></div>{after}</>;
    case "ribbon": return <><div className="d-ribbon">{main}</div>{after}</>;
    case "formal": return <><p className="d-formal">{lang === "ar" ? `يوم ${parts.weekday}، ${parts.day} ${parts.month} ${parts.year}` : `${parts.weekday}, the ${parts.day} of ${parts.month}, ${parts.year}`}</p>{after}</>;
    default: return <div className="when"><p>{main}</p>{hijri}{clock && <p>{clock}</p>}</div>;
  }
}

function formatHijri(inv: Invitation, date: string, lang: Lang) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const shifted = new Date(new Date(`${date}T12:00:00Z`).getTime() + (inv.design.hijriOffset || 0) * 86400000);
  return new Intl.DateTimeFormat(lang === "ar" ? `ar-SA-u-ca-islamic-umalqura-nu-${nu(inv)}` : "en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(shifted);
}

function youtubeId(url: string) {
  return /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,20})/.exec(url)?.[1] ?? "";
}
// Marks a part of the page that can be moved by hand in the editor.
const mv = (inv: Invitation, lang: Lang, key: string) => ({ "data-mv": key, style: moveStyle(moveOf(inv.design, key, lang)) });

const safeUrl = (url?: string) => (url && /^https:\/\//.test(url.trim()) ? url.trim() : "");
const mapLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

function Countdown({ inv, lang, variant }: { inv: Invitation; lang: Lang; variant: string }) {
  const [left, setLeft] = useState<number | null>(null);
  const { date, time } = inv.details;
  useEffect(() => {
    if (!date) return setLeft(null);
    const target = new Date(`${date}T${time || "00:00"}:00`).getTime();
    const tick = () => setLeft(target - Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [date, time]);
  if (left === null) return <div className="count-placeholder" />;
  if (left <= 0) return <p className="lead">{label(inv, "started", lang)}</p>;
  const s = Math.floor(left / 1000);
  const parts = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hours"], [Math.floor(s / 60) % 60, "minutes"], [s % 60, "seconds"]] as const;
  if (variant === "line") return <p className="count-line">{parts.map(([v, k]) => `${num(inv, v, lang)} ${label(inv, k, lang)}`).join("  ·  ")}</p>;
  return <div className="count">{parts.map(([v, k]) => <div key={k}><strong>{num(inv, v, lang)}</strong><span>{label(inv, k, lang)}</span></div>)}</div>;
}

function CopyRow({ inv, name, value, lang }: { inv: Invitation; name: string; value: string; lang: Lang }) {
  const [done, setDone] = useState(false);
  return (
    <div className="bank-row">
      <div><span>{name}</span><strong dir="ltr">{value}</strong></div>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); }}>{label(inv, done ? "copied" : "copy", lang)}</button>
    </div>
  );
}

function calendarLinks(inv: Invitation, lang: Lang, place: string) {
  const { date, time } = inv.details;
  const title = [pick(inv.details.nameA, lang), pick(inv.details.nameB, lang)].filter(Boolean).join(" & ");
  const start = `${date.replaceAll("-", "")}T${(time || "18:00").replace(":", "")}00`;
  const end = new Date(`${date}T${time || "18:00"}:00Z`);
  end.setUTCHours(end.getUTCHours() + 3);
  const stop = end.toISOString().replace(/[-:]/g, "").slice(0, 15);
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${stop}&location=${encodeURIComponent(place)}`;
  const esc = (v: string) => v.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, " ");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitation Maker//EN", "BEGIN:VEVENT", `UID:${inv.id}@invitation`, `DTSTAMP:${start}`, `DTSTART:${start}`, `DTEND:${stop}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return { google, ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}` };
}

function Symbol({ inv, size }: { inv: Invitation; size: number }) {
  if (inv.design.logo) return <img className="logo" src={inv.design.logo} alt="" style={{ height: size * 1.5 }} />;
  return <Motif id={inv.design.motif} size={size} />;
}

function Hero({ inv, block, lang, guest }: { inv: Invitation; block: Block; lang: Lang; guest?: PageGuest }) {
  const { details: d, design } = inv;
  const a = pick(d.nameA, lang), b = pick(d.nameB, lang);
  const photo = block.variant === "photo" && design.photo;
  const art = !photo && block.variant !== "names";
  const frame = design.frame ?? "none";
  return (
    <header data-block={block.id} className={`hero hero-${block.variant} ${photo ? "has-photo" : ""} hfr-${frame}`} style={photo ? { backgroundImage: `url(${design.photo})` } : undefined}>
      {art && <DecorLayer design={design} />}
      {!photo && frame !== "none" && frame !== "card" && frame !== "oval" && frame !== "plate" && <div className={`hero-frame hf-${frame}`} />}
      {art && design.theme === "arabesque" && <ArchFrame />}
      {art && design.theme === "sanctuary" && <LancetFrame />}
      {art && design.theme === "festive" && <LanternString motif={design.motif} />}
      {art && design.theme === "modern" && <div className="line-frame" />}
      {art && design.theme === "classic" && <div className="line-frame double" />}
      {art && design.theme === "celestial" && <div className="sky" aria-hidden="true">{[[12, 9, 15], [80, 7, 22], [24, 23, 10], [90, 30, 12], [7, 58, 18], [86, 66, 14], [18, 86, 12], [72, 90, 18]].map(([x, y, s], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%` }}><Motif id="star" size={s} /></span>)}</div>}
      <div className="hero-inner">
        {block.variant !== "names" && (design.logo || design.motif !== "none") && <div className="hero-motif" {...mv(inv, lang, "hero.motif")}><Symbol inv={inv} size={58} /></div>}
        {design.monogram && a && <div className="monogram" aria-hidden="true" {...mv(inv, lang, "hero.monogram")}><span>{[a, b].filter(Boolean).map((n) => n.trim().charAt(0)).join(lang === "ar" ? " و " : " & ")}</span></div>}
        {guest && <p className="guest-line" {...mv(inv, lang, "hero.guest")}>{label(inv, "dear", lang)} <bdi>{guest.name}</bdi></p>}
        <p className="headline" {...mv(inv, lang, "hero.headline")}>{pick(d.headline, lang)}</p>
        <h1 {...mv(inv, lang, "hero.names")}>
          <span {...mv(inv, lang, "hero.nameA")}>{a || (lang === "ar" ? "الاسم" : "Name")}</span>
          {b && <><em {...mv(inv, lang, "hero.amp")}>{lang === "ar" ? "و" : "&"}</em><span {...mv(inv, lang, "hero.nameB")}>{b}</span></>}
        </h1>
        {pick(d.subline, lang) && <p className="subline" {...mv(inv, lang, "hero.subline")}>{pick(d.subline, lang)}</p>}
        <div className="hero-date" {...mv(inv, lang, "hero.date")}><DateBlock inv={inv} lang={lang} kind={design.dateStyle ?? "lines"} /></div>
      </div>
      <Layers inv={inv} block={block.id} lang={lang} />
    </header>
  );
}

function QrImage({ link, className }: { link: string; className?: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode").then((q) => q.toDataURL(location.origin + link, { width: 512, margin: 1, color: { dark: "#2f2540", light: "#ffffff" } })).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [link]);
  return url ? <img className={className} src={url} alt="QR code" /> : null;
}

function Rsvp({ inv, block, lang, guest, preview, heading }: { inv: Invitation; block: Block; lang: Lang; guest?: PageGuest; preview: boolean; heading: ReactNode }) {
  const d = block.data;
  const [reply, setReply] = useState<"yes" | "no" | "">(guest && guest.status !== "waiting" ? guest.status : "");
  const [count, setCount] = useState(guest?.count || 1);
  const [name, setName] = useState("");
  const [note, setNote] = useState(guest?.message ?? "");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"form" | "sending" | "done" | "error">(guest && guest.status !== "waiting" ? "done" : "form");
  const most = guest ? guest.seats : Math.max(1, d.maxSeats ?? 5);
  const by = d.deadline ? formatDate(inv, d.deadline, lang) : "";
  if (rsvpClosed(d.deadline)) return <>{heading}<p className="lead">{label(inv, "rsvpClosed", lang)}</p></>;
  if (state === "done") return <>{heading}<p className="lead rsvp-done" role="status">{label(inv, "rsvpThanks", lang)}</p>{guest && <button type="button" className="btn" onClick={() => setState("form")}>{label(inv, "rsvpChange", lang)}</button>}</>;
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (preview || !reply) return;
    setState("sending");
    const res = await fetch("/api/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: inv.id, token: guest?.token, name, status: reply, count: Math.min(count, most), message: note, website: trap }) }).catch(() => null);
    setState(res?.ok ? "done" : "error");
  };
  return (
    <>
      {heading}
      {by && <p className="lead">{label(inv, "rsvpBy", lang)} {by}</p>}
      <form className="rsvp" onSubmit={send}>
        {guest && guest.seats > 1 && <p className="rsvp-seats">{label(inv, "rsvpSeats", lang)}: {num(inv, guest.seats, lang)}</p>}
        <div className="rsvp-choice" role="group" aria-label={pick(block.title, lang) || label(inv, "rsvpSend", lang)}>
          <button type="button" aria-pressed={reply === "yes"} onClick={() => setReply("yes")}>{label(inv, "rsvpYes", lang)}</button>
          <button type="button" aria-pressed={reply === "no"} onClick={() => setReply("no")}>{label(inv, "rsvpNo", lang)}</button>
        </div>
        {!guest && <label className="rsvp-field"><span>{label(inv, "rsvpName", lang)}</span><input required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>}
        {reply === "yes" && d.askCount !== false && most > 1 && (
          <div className="rsvp-field"><span>{label(inv, "rsvpCount", lang)}</span>
            <div className="rsvp-step">
              <button type="button" aria-label="Fewer" disabled={count <= 1} onClick={() => setCount(count - 1)}>−</button>
              <output>{num(inv, Math.min(count, most), lang)}</output>
              <button type="button" aria-label="More" disabled={count >= most} onClick={() => setCount(count + 1)}>+</button>
            </div>
          </div>
        )}
        {d.askNote !== false && reply && <label className="rsvp-field"><span>{label(inv, "rsvpNote", lang)}</span><textarea rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>}
        <input className="rsvp-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
        <button type="submit" className="btn" disabled={!reply || state === "sending"}>{label(inv, "rsvpSend", lang)}</button>
        {state === "error" && <p className="rsvp-error" role="alert">{label(inv, "rsvpError", lang)}</p>}
      </form>
    </>
  );
}

function Section({ inv, block, lang, guest, preview }: { inv: Invitation; block: Block; lang: Lang; guest?: PageGuest; preview: boolean }) {
  const d = block.data;
  // Marks a text the editor can change by double-clicking it on the page.
  const E = (path: string) => ({ "data-edit": `${block.id}|${path}` });
  const at = (list: unknown[] | undefined, item: unknown) => (list ?? []).indexOf(item);
  const title = pick(block.title, lang);
  const venue = inv.blocks.find((b) => b.type === "venue")?.data;
  const place = [pick(venue?.name, lang), pick(venue?.address, lang)].filter(Boolean).join(", ");
  const heading = title ? <h2 {...mv(inv, lang, `${block.id}.title`)}>{title}</h2> : null;
  const items = (d.items ?? []).filter((r) => pick(r.title, lang) || pick(r.text, lang));

  if (ITEM_BLOCKS.includes(block.type)) {
    if (!items.length) return null;
    return <>{heading}<ul className={`items items-${block.type}`}>{items.map((r, i) => <li key={i}>{pick(r.title, lang) && <strong {...E(`items.${at(d.items, r)}.title`)}>{pick(r.title, lang)}</strong>}{pick(r.text, lang) && <p className="pre" {...E(`items.${at(d.items, r)}.text`)}>{pick(r.text, lang)}</p>}{safeUrl(r.url) && <a className="btn" target="_blank" rel="noreferrer" href={safeUrl(r.url)}>{label(inv, "more", lang)}</a>}</li>)}</ul></>;
  }
  if (TEXT_BLOCKS.includes(block.type)) {
    if (!pick(d.text, lang)) return null;
    const Tag = block.type === "quote" || block.type === "poem" ? "blockquote" : "p";
    return <>{heading}<Tag className={Tag === "p" ? "lead pre" : ""} {...E("text")}>{pick(d.text, lang)}</Tag>{pick(d.signature, lang) && <p className="source" {...E("signature")}>{pick(d.signature, lang)}</p>}</>;
  }
  if (LINK_BLOCKS.includes(block.type)) {
    if (!safeUrl(d.url)) return null;
    return <>{heading}{pick(d.text, lang) && <p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>}<a className="btn" target="_blank" rel="noreferrer" href={safeUrl(d.url)}>{pick(d.button, lang) || label(inv, "more", lang)}</a></>;
  }

  switch (block.type) {
    case "social":
      if (!(d.items ?? []).some((r) => safeUrl(r.url))) return null;
      return <>{heading}<div className="btn-row">{(d.items ?? []).filter((r) => safeUrl(r.url)).map((r, i) => <a key={i} className="btn" target="_blank" rel="noreferrer" href={safeUrl(r.url)}>{pick(r.title, lang) || label(inv, "more", lang)}</a>)}</div></>;
    case "banner":
      if (!d.image) return null;
      return <figure className="banner"><img src={d.image} alt={pick(d.text, lang)} loading="lazy" />{pick(d.text, lang) && <figcaption {...E("text")}>{pick(d.text, lang)}</figcaption>}</figure>;
    case "spacer": return <div style={{ height: d.height ?? 40 }} aria-hidden="true" />;
    case "line": return <div className={`divider dv dv-${block.variant || "diamonds"}`} aria-hidden="true"><span /><b /><span /></div>;
    case "hashtag":
      if (!pick(d.text, lang)) return null;
      return <>{heading}<p className="hashtag" dir="auto" {...E("text")}>{pick(d.text, lang)}</p></>;
    case "datecard":
      if (!inv.details.date) return null;
      return <>{heading}<DateBlock inv={inv} lang={lang} kind={block.variant || "calendar"} /></>;
    case "audio":
      if (!d.audio) return null;
      return <>{heading}{pick(d.text, lang) && <p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>}<audio controls preload="none" src={d.audio} /></>;
    case "qr": return <>{heading}<QrImage link={`/i/${inv.slug}`} className="qr-share" />{pick(d.text, lang) && <p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>}</>;
    case "pass":
      if (!guest && !preview) return null;
      return <>{heading}<div className="pass"><strong>{guest?.name || label(inv, "rsvpName", lang)}</strong>{guest && guest.seats > 1 && <small>{label(inv, "rsvpSeats", lang)}: {num(inv, guest.seats, lang)}</small>}{guest?.table && <small>{label(inv, "table", lang)}: <bdi>{guest.table}</bdi></small>}<QrImage link={guest ? `/g/${inv.id}/${guest.token}` : `/i/${inv.slug}`} /></div></>;
    case "rsvp":
      if (!preview && !guest && !d.openReplies) return null;
      return <Rsvp inv={inv} block={block} lang={lang} guest={guest} preview={preview} heading={heading} />;
    case "blessing":
      if (!pick(d.text, lang)) return null;
      return <><blockquote className="blessing" {...E("text")}>{pick(d.text, lang)}</blockquote>{pick(d.reference, lang) && <p className="source" {...E("reference")}>{pick(d.reference, lang)}</p>}</>;
    case "hosts":
      if (!pick(d.left, lang) && !pick(d.right, lang)) return null;
      return <>{heading}<div className="hosts"><p {...E("left")}>{pick(d.left, lang)}</p>{pick(d.left, lang) && pick(d.right, lang) && <i />}<p {...E("right")}>{pick(d.right, lang)}</p></div></>;
    case "countdown":
      if (!inv.details.date) return null;
      return <>{heading}<Countdown inv={inv} lang={lang} variant={block.variant} /></>;
    case "venue": {
      const query = d.mapQuery?.trim() || [pick(d.name, lang), pick(d.address, lang)].filter(Boolean).join(", ");
      if (!query) return null;
      return <>{heading}<h3 {...E("name")}>{pick(d.name, lang)}</h3><p className="lead" {...E("address")}>{pick(d.address, lang)}</p>
        {d.showMap && <iframe className="map" title={title || "Map"} loading="lazy" referrerPolicy="no-referrer" src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`} />}
        <a className="btn" target="_blank" rel="noreferrer" href={mapLink(query)}>{label(inv, "maps", lang)}</a></>;
    }
    case "events":
      if (!d.events?.length) return null;
      return <>{heading}<div className="event-list">{d.events.map((e, i) => {
        const clock = formatTime(inv, e.date, e.time, lang);
        const q = e.map?.trim() || pick(e.place, lang);
        return <article key={i}>
          {pick(e.audience, lang) && <span className="tag" {...E(`events.${i}.audience`)}>{pick(e.audience, lang)}</span>}
          <h3 {...E(`events.${i}.name`)}>{pick(e.name, lang)}</h3>
          {e.date && <p>{formatDate(inv, e.date, lang)}</p>}
          {clock && <p>{clock}</p>}
          {pick(e.place, lang) && <p className="muted" {...E(`events.${i}.place`)}>{pick(e.place, lang)}</p>}
          {q && <a className="btn" target="_blank" rel="noreferrer" href={mapLink(q)}>{label(inv, "maps", lang)}</a>}
        </article>;
      })}</div></>;
    case "schedule":
      if (!d.rows?.length) return null;
      return <>{heading}<ol className={`schedule ${block.variant}`}>{d.rows.map((r, i) => <li key={i}><time>{r.time}</time><div><strong {...E(`rows.${i}.title`)}>{pick(r.title, lang)}</strong>{pick(r.desc, lang) && <p {...E(`rows.${i}.desc`)}>{pick(r.desc, lang)}</p>}</div></li>)}</ol></>;
    case "dress":
      if (!pick(d.text, lang) && !d.colors?.length) return null;
      return <>{heading}<p className="lead" {...E("text")}>{pick(d.text, lang)}</p><div className="swatches">{d.colors?.map((c, i) => <span key={i} style={{ background: c }} />)}</div></>;
    case "gallery":
      if (!d.photos?.length) return null;
      return <>{heading}<div className="gallery">{d.photos.map((p) => <img key={p} src={p} alt="" loading="lazy" />)}</div></>;
    case "note":
      if (!pick(d.text, lang)) return null;
      return <>{heading}<p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>{pick(d.signature, lang) && <p className="signature" {...E("signature")}>{pick(d.signature, lang)}</p>}</>;
    case "gifts":
      if (!pick(d.text, lang) && !d.bank?.length) return null;
      return <>{heading}<p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>{!!d.bank?.length && <div className="bank">{d.bank.map((r, i) => <CopyRow key={i} inv={inv} name={pick(r.label, lang)} value={r.value} lang={lang} />)}</div>}</>;
    case "faq":
      if (!d.faq?.length) return null;
      return <>{heading}<div className="faq">{d.faq.map((r, i) => <details key={i}><summary {...E(`faq.${i}.q`)}>{pick(r.q, lang)}</summary><p {...E(`faq.${i}.a`)}>{pick(r.a, lang)}</p></details>)}</div></>;
    case "video": {
      const id = youtubeId(d.url ?? "");
      if (!id) return null;
      return <>{heading}<iframe className="video" title={title || "Video"} loading="lazy" allowFullScreen src={`https://www.youtube-nocookie.com/embed/${id}`} /></>;
    }
    case "live":
      if (!safeUrl(d.url)) return null;
      return <>{heading}<a className="btn" target="_blank" rel="noreferrer" href={safeUrl(d.url)}>{pick(d.button, lang) || label(inv, "watch", lang)}</a></>;
    case "contact": {
      const phone = (d.phone ?? "").replace(/[^\d+]/g, "");
      if (!phone) return null;
      return <>{heading}<div className="btn-row"><a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${phone.replace("+", "")}`}>{label(inv, "whatsapp", lang)}</a><a className="btn" href={`tel:${phone}`}>{label(inv, "call", lang)}</a></div></>;
    }
    case "custom":
      if (!title && !pick(d.text, lang) && !d.image) return null;
      return <>{heading}{d.image && <img className="custom-img" src={d.image} alt="" loading="lazy" />}{pick(d.text, lang) && <p className="lead pre" {...E("text")}>{pick(d.text, lang)}</p>}
        {safeUrl(d.url) && pick(d.button, lang) && <a className="btn" target="_blank" rel="noreferrer" href={safeUrl(d.url)}>{pick(d.button, lang)}</a>}</>;
    case "calendar": {
      if (!inv.details.date) return null;
      const links = calendarLinks(inv, lang, place);
      return <>{heading}<div className="btn-row"><a className="btn" target="_blank" rel="noreferrer" href={links.google}>{label(inv, "google", lang)}</a><a className="btn" download="invitation.ics" href={links.ics}>{label(inv, "phone", lang)}</a></div></>;
    }
    default: return null;
  }
}

const CLASSIC_OPENINGS = ["ribbon", "doors", "envelope", "curtain", "seal"];
const TWO_PANELS = ["swing", "updown", "diagonal", "fold"];

function Opening({ inv, lang, guest, onTap, onDone }: { inv: Invitation; lang: Lang; guest?: PageGuest; onTap: () => void; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const design = inv.design, kind = design.opening;
  const classic = CLASSIC_OPENINGS.includes(kind);
  const a = pick(inv.details.nameA, lang), b = pick(inv.details.nameB, lang);
  const initials = inv.details.nameB.en || inv.details.nameB.ar ? [a, b].filter(Boolean).map((n) => n.trim().charAt(0)).join(lang === "ar" ? " و " : " & ") : a.trim().charAt(0);
  const go = () => {
    if (open) return;
    setOpen(true);
    onTap();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(onDone, reduced ? 0 : 1100 * ((design.motionSpeed || 100) / 100));
  };
  const image = design.openingImage;
  const panel = (side: string) => (image ? { backgroundImage: `url(${image})`, backgroundSize: classic || TWO_PANELS.includes(kind) ? "200% 100%" : "cover", backgroundPosition: classic || TWO_PANELS.includes(kind) ? side : "center" } : undefined);
  const art = !image && (kind === "ribbon" || !classic);
  const strips = kind === "blinds" ? 8 : kind === "corners" ? 4 : 0;
  const mark = !design.openingMark || design.openingMark === "auto" ? (kind === "ribbon" ? "bow" : "seal") : design.openingMark;
  const artId = decorOf(design).id;
  const name = classic ? `opening-${kind === "ribbon" ? "doors ribbon" : kind}` : `op-new op-${kind}`;
  return (
    <button type="button" className={`opening ${name} ${open ? "is-open" : ""} ${image ? "has-image" : ""}`} onClick={go} aria-label={label(inv, "open", lang)}>
      {strips > 0
        ? Array.from({ length: strips }, (_, i) => <span key={i} className="panel strip" style={{ "--i": i } as CSSProperties} />)
        : <>
          <span className="panel p1" style={panel("left")}>{!image && design.theme === "arabesque" && <StarField id="op1" />}{art && <DecorPiece design={design} spot="tl" />}{art && !classic && !TWO_PANELS.includes(kind) && <DecorPiece design={design} spot="br" />}</span>
          <span className="panel p2" style={panel("right")}>{!image && design.theme === "arabesque" && <StarField id="op2" />}{art && (kind === "ribbon" || TWO_PANELS.includes(kind)) && <DecorPiece design={design} spot="br" />}</span>
        </>}
      {kind === "envelope" && <span className="flap" />}
      {kind === "petals" && Array.from({ length: 26 }, (_, i) => <i key={i} className="op-burst" style={{ "--a": `${(i * 360) / 26}deg`, animationDelay: `${(i % 5) * 30}ms` } as CSSProperties} />)}
      <span className="opening-center">
        {mark === "bow" && <SilkBow />}
        {mark === "seal" && <span className="seal">{initials || (design.logo ? <img src={design.logo} alt="" /> : <Motif id={design.motif === "none" ? "star" : design.motif} size={40} />)}</span>}
        {mark === "flower" && <DecorMini id={artId === "none" ? "fa-rose-blush" : artId} size={130} />}
        {mark === "monogram" && <span className="op-mono">{initials}</span>}
        {mark === "names" && <span className="op-names">{a}{b && <><i>{lang === "ar" ? "و" : "&"}</i>{b}</>}</span>}
        {guest && <b className="opening-guest">{label(inv, "dear", lang)} <bdi>{guest.name}</bdi></b>}
        <small>{label(inv, "open", lang)}</small>
      </span>
    </button>
  );
}

function Effect({ design }: { design: Invitation["design"] }) {
  const fx = EFFECTS.find((e) => e.id === design.effect);
  if (!fx || fx.id === "none") return null;
  const wanted = design.effectAmount || 16;
  const count = fx.move === "rays" || fx.move === "sweep" ? 1 : fx.move === "mist" ? 5 : wanted;
  const pace = 100 / (design.effectSpeed || 100);
  const twinkle = fx.move === "twinkle" || fx.move === "wander";
  return <div className={`fx fx-${fx.id} mv-${fx.move}`} aria-hidden="true" style={design.effectColor ? { "--fxc": design.effectColor } as CSSProperties : undefined}>{Array.from({ length: count }, (_, i) => (
    <i key={i} style={{ left: fx.move === "rays" || fx.move === "sweep" || fx.move === "mist" ? undefined : `${(i * 37) % 100}%`, animationDelay: `${-((i * 1.7) % 11)}s`, animationDuration: `${(fx.move === "twinkle" ? 3 + (i % 4) : fx.move === "mist" ? 26 + i * 5 : 9 + (i % 5) * 2) * pace}s`, ...(twinkle ? { top: `${(i * 53) % 100}%` } : {}), "--sz": .75 + (i % 4) * .2, "--dx": `${10 + (i % 5) * 7}px`, "--y": `${8 + i * 19}%` } as CSSProperties} />
  ))}</div>;
}

export default function InvitationView({ inv, initialLang, preview = false, replayKey = 0, guest }: { inv: Invitation; initialLang?: Lang; preview?: boolean; replayKey?: number; guest?: PageGuest }) {
  const [localLang, setLang] = useState<Lang>(initialLang ?? inv.primaryLang);
  const forced = inv.languages === "both" ? null : inv.languages;
  const lang = forced ?? localLang;
  const skip = inv.design.opening === "none" || (preview && replayKey === 0);
  const [opened, setOpened] = useState(skip);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // The design canvas is 420 wide; it is scaled to the screen, up to 520 on large screens.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => { if (!el.dataset.capture) el.style.setProperty("--fit", String(Math.min(el.clientWidth || 420, 520) / 420)); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { setOpened(skip); }, [replayKey, skip]);

  // Runs in the guest's browser, so a link preview in a chat does not count as opened.
  const token = guest?.token;
  useEffect(() => {
    if (token) fetch("/api/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: inv.id, token, seen: true }) }).catch(() => {});
  }, [inv.id, token]);

  useEffect(() => {
    if (!preview) { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }
  }, [lang, preview]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.add("reveal-on");
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("shown"); seen.unobserve(e.target); } }), { threshold: 0.08 });
    el.querySelectorAll(".block:not(.shown)").forEach((b) => seen.observe(b));
    return () => seen.disconnect();
  });

  const toggleMusic = (on: boolean) => {
    const a = audio.current;
    if (!a) return;
    if (on) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { a.pause(); setPlaying(false); }
  };

  const font = FONTS.find((f) => f.id === inv.design.font) ?? FONTS[0];
  const d = inv.design;
  const mix = { enHead: d.fontEnHead || font.headEn, enBody: d.fontEnBody || font.bodyEn, arHead: d.fontArHead || font.headAr, arBody: d.fontArBody || font.bodyAr };
  const head = d.customHead?.trim() || (lang === "ar" ? mix.arHead : mix.enHead);
  const body = d.customBody?.trim() || (lang === "ar" ? mix.arBody : mix.enBody);
  const families = useMemo(() => [...new Set([mix.enHead, mix.enBody, mix.arHead, mix.arBody, d.customHead?.trim(), d.customBody?.trim(), ...(d.layers ?? []).map((l) => l.font)].filter(Boolean) as string[])], [mix.enHead, mix.enBody, mix.arHead, mix.arBody, d.customHead, d.customBody, d.layers]);

  const p = d.palette;
  const tex = PAGE_TEXTURES.find((t) => t.id === d.pageTexture && t.id !== "none");
  const foil = d.foil && d.foil !== "none" ? `has-foil foil-${d.foil}${isDark(d.palette.bg) ? " foil-dark" : ""}` : "";
  const vars = {
    "--bg": p.bg, "--surface": p.surface, "--ink": p.ink, "--accent": p.accent, "--accent2": p.accent2,
    "--head": `"${head}", serif`, "--body": `"${body}", serif`,
    ...decorVars(d),
    ...(tex ? { "--tex": `url(/textures/${tex.id}.jpg)` } : {}),
    "--ms": (d.motionSpeed || 100) / 100, "--ns": (d.nameScale || 100) / 100,
    ...(d.letterSpacing ? { "--ls": `${d.letterSpacing / 100}em` } : {}), ...(d.nameColor ? { "--namec": d.nameColor } : {}), ...(d.headingColor ? { "--headc": d.headingColor } : {}),
    "--scale": (d.fontScale || 100) / 100, "--radius": `${d.radius ?? 8}px`, "--gap": (d.spacing || 100) / 100,
    ...(d.bgImage ? { backgroundImage: `url(${d.bgImage})`, backgroundSize: "cover", backgroundAttachment: preview ? "scroll" : "fixed", backgroundPosition: "center" } : {}),
  } as CSSProperties;

  const blocks = inv.blocks.filter((b) => b.enabled);

  return (
    <div ref={root} className={`inv ${preview ? "is-editing" : ""} ${font.script ? "font-script" : ""} hs-${d.headingStyle ?? "plain"} bs-${d.buttonStyle ?? "auto"} mg-${d.monogramStyle ?? "ring"} nl-${d.nameLayout ?? "stack"} hp-${d.heroPos ?? "center"} ta-${d.textAlign ?? "center"} ha-${d.heroAnim ?? "none"} dm-${d.decorMotion ?? "none"} df-${d.decorFilter ?? "none"} ${opened ? "is-live" : ""} ${d.letterSpacing ? "has-tracking" : ""} ${d.nameColor ? "has-name-color" : ""} ${d.headingColor ? "has-head-color" : ""} theme-${d.theme} font-${font.id} scroll-${d.scroll} tex-${d.texture} sect-${d.sectionStyle ?? "plain"} bg-${d.bgStyle ?? "flat"} ${d.bgImage ? "has-bg" : ""} ${tex && !d.bgImage ? `has-tex ${tex.tint ? "tex-tint" : ""}` : ""} ${foil}`} style={vars} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      {families.map((f) => <link key={f} rel="stylesheet" precedence="default" href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(f).replaceAll("%20", "+")}&display=swap`} />)}
      {d.customCss && <style dangerouslySetInnerHTML={{ __html: d.customCss.replace(/<\/style/gi, "") }} />}
      {d.theme === "arabesque" && !d.bgImage && <StarField id="bgstars" />}
      <Effect design={d} />
      <div className="top-tools">
        {d.music && <button type="button" className="music" aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"} onClick={() => toggleMusic(!playing)}>{playing ? "❚❚" : "♪"}</button>}
        {inv.languages === "both" && (
          <div className="lang-switch" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>عربي</button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
          </div>
        )}
      </div>
      {d.music && <audio ref={audio} src={d.music} loop preload="none" />}
      <main className="sheet">
        {blocks.map((b, i) => b.type === "hero"
          ? <Hero key={b.id} inv={inv} block={b} lang={lang} guest={guest} />
          : <BlockShell key={b.id} first={i === 0} inv={inv} block={b} lang={lang} guest={guest} preview={preview} />)}
        <footer className="foot">
          {(d.logo || d.motif !== "none") && <Symbol inv={inv} size={28} />}
          <p>{[pick(inv.details.nameA, lang), pick(inv.details.nameB, lang)].filter(Boolean).join(lang === "ar" ? " و " : " & ")}</p>
        </footer>
      </main>
      {!opened && d.opening !== "none" && <Opening key={replayKey} inv={inv} lang={lang} guest={guest} onTap={() => toggleMusic(true)} onDone={() => setOpened(true)} />}
    </div>
  );
}

function BlockShell({ inv, block, lang, first, guest, preview }: { inv: Invitation; block: Block; lang: Lang; first: boolean; guest?: PageGuest; preview: boolean }) {
  const content = Section({ inv, block, lang, guest, preview });
  if (!content) return null;
  const s = block.style ?? {};
  const style = {
    ...(s.bg ? { background: s.bg } : {}),
    ...(s.image ? { backgroundImage: `url(${s.image})`, backgroundSize: "cover", backgroundPosition: "center" } : {}),
    ...(s.ink ? { "--ink": s.ink, "--muted": s.ink, color: s.ink } : {}),
    ...(s.align === "start" ? { textAlign: "start" } : {}),
    ...(s.pad ? { "--gap": s.pad / 100 } : {}),
    ...(s.size ? { fontSize: `${s.size}%` } : {}),
  } as CSSProperties;
  const art = decorOf(inv.design).id;
  const kind = inv.design.dividerStyle ?? "art";
  const line = kind === "none" ? null
    : kind !== "art" ? <div className={`divider dv dv-${kind}`} aria-hidden="true"><span /><b /><span /></div>
    : art !== "none" && inv.design.divider !== false ? <div className="divider art" aria-hidden="true"><span /><DecorMini id={art} size={38} /><span /></div> : <Divider theme={inv.design.theme} motif={inv.design.motif} />;
  const quiet = block.type === "spacer" || block.type === "line";
  return <>{!first && !quiet && line}<section id={`b-${block.id}`} data-block={block.id} className={`block block-${block.type} look-${quiet ? "plain" : s.look || inv.design.sectionStyle || "plain"} an-${s.anim || inv.design.scroll || "fade"}`} style={style}>{content}<Layers inv={inv} block={block.id} lang={lang} /></section></>;
}
