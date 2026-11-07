"use client";
import { useEffect, useState, type FormEvent, type PointerEvent } from "react";
import Link from "next/link";
import { BLOCKS, EVENT_GROUPS, EVENTS, FONTS, PALETTES } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";
import SceneLoader from "./SceneLoader";

type Lang = "en" | "ar";

const T = {
  en: {
    nav: ["What it is", "What you get", "Occasions", "How it works"], request: "Request your invitation", sample: "See a live sample",
    eyebrow: "Digital invitations, designed for you",
    h1: ["Your celebration begins", "the moment they open it."],
    lead: "We design a private invitation website for your event, in Arabic, English or both. One link, ready to send on WhatsApp.",
    scroll: "Scroll to open",
    whatEyebrow: "What it is", whatTitle: "More than a card. A little website of your own.",
    whatText: "Your guests tap the link, the invitation opens, and everything they need is there: the date, the place, the map, the program and your own words. Nothing gets lost in a chat.",
    whatPoints: ["Opens with an animation you choose", "Works beautifully on every phone", "Nothing for guests to download"],
    getEyebrow: "What you get", getTitle: "Everything your guests need, in one beautiful place.",
    features: [
      ["Your own private link", "A personal address for your event, ready to share on WhatsApp."],
      ["A design made for you", "Your colors, fonts, symbols, photos and wording."],
      ["Arabic, English or both", "Guests switch language with one tap. Arabic reads right to left, as it should."],
      ["An opening moment", "Doors, an envelope, curtains or a wax seal, opened by your guest."],
      ["Live countdown", "Days, hours, minutes and seconds until your event."],
      ["Venue and map", "One tap takes guests straight to directions."],
      ["Your full program", "Several events on one page, with separate women's and men's halls."],
      ["Hijri and Gregorian dates", "Both calendars, with Arabic or Western numerals."],
      ["Music, photos and video", "Your song, your gallery and your story."],
      ["Add to calendar", "Guests save the date to their phone with one tap."],
    ],
    soon: "Included", soonText: "Guest replies, personal guest links, QR codes and print-ready PDFs.",
    occEyebrow: "Occasions", occTitle: "Made for every occasion, and for our traditions.",
    occText: "From katb al-kitab to baptism, from Eid to a first birthday. Every event starts with a design that suits it, then we make it yours.",
    groups: { Islamic: "Islamic", Christian: "Christian", "Arabic celebrations": "Arabic celebrations", General: "Every other occasion" } as Record<string, string>,
    stats: ["event types", "page sections", "color palettes", "font pairings"],
    howEyebrow: "How it works", howTitle: "From your idea to your guests' phones.",
    steps: [["Tell us about your event", "Send us the names, date, place and the feeling you want."], ["We design it", "We build your invitation with the colors and sections you choose."], ["You review it", "See it on your phone and ask for changes."], ["Send your link", "We publish it. Share your link and enjoy the reactions."]],
    sampleEyebrow: "Try it", sampleTitle: "Open a real invitation.", sampleText: "This is a working sample with made-up names. Tap it, scroll it and switch the language.", sampleOpen: "Open it full screen",
    formEyebrow: "Start here", formTitle: "Tell us about your event.", formText: "Send your details and we will contact you.",
    name: "Your name", phone: "Phone or WhatsApp", event: "Type of event", pick: "Choose an event", date: "Event date", message: "Anything you would like to tell us", send: "Send my request", sending: "Sending…",
    done: "Thank you. We received your request and will contact you soon.", fail: "We could not send your request. Please try again.",
    rights: "All rights reserved.", admin: "Admin sign in",
  },
  ar: {
    nav: ["ما هي", "ماذا تحصلون", "المناسبات", "كيف نعمل"], request: "اطلبوا دعوتكم", sample: "شاهدوا نموذجاً حياً",
    eyebrow: "دعوات رقمية مصممة خصيصاً لكم",
    h1: ["تبدأ فرحتكم", "منذ لحظة فتح الدعوة."],
    lead: "نصمم لمناسبتكم موقع دعوة خاصاً بالعربية أو الإنجليزية أو باللغتين. رابط واحد جاهز للإرسال عبر واتساب.",
    scroll: "مرّروا لفتح الدعوة",
    whatEyebrow: "ما هي", whatTitle: "أكثر من بطاقة، موقع صغير خاص بكم.",
    whatText: "يضغط ضيوفكم على الرابط فتُفتح الدعوة، ويجدون كل ما يحتاجون إليه: الموعد والمكان والخريطة والبرنامج وكلماتكم الخاصة. لا شيء يضيع بين الرسائل.",
    whatPoints: ["تُفتح بحركة تختارونها", "تظهر بشكل جميل على كل هاتف", "لا يحتاج الضيوف إلى تحميل أي شيء"],
    getEyebrow: "ماذا تحصلون", getTitle: "كل ما يحتاجه ضيوفكم في مكان واحد جميل.",
    features: [
      ["رابط خاص بكم", "عنوان خاص بمناسبتكم، جاهز للمشاركة عبر واتساب."],
      ["تصميم خاص بكم", "ألوانكم وخطوطكم ورموزكم وصوركم وكلماتكم."],
      ["بالعربية أو الإنجليزية أو باللغتين", "يبدّل الضيف اللغة بضغطة واحدة، مع اتجاه عربي صحيح."],
      ["لحظة افتتاح مميزة", "أبواب أو ظرف أو ستائر أو ختم شمع يفتحه الضيف."],
      ["عد تنازلي مباشر", "الأيام والساعات والدقائق والثواني حتى موعدكم."],
      ["المكان والخريطة", "ضغطة واحدة توصل الضيوف إلى الاتجاهات."],
      ["برنامجكم الكامل", "عدة مناسبات في صفحة واحدة، مع قاعات منفصلة للنساء والرجال."],
      ["التاريخ الهجري والميلادي", "التقويمان معاً، بالأرقام العربية أو الغربية."],
      ["موسيقى وصور وفيديو", "أغنيتكم وصوركم وقصتكم."],
      ["إضافة إلى التقويم", "يحفظ الضيوف الموعد في هواتفهم بضغطة واحدة."],
    ],
    soon: "متوفر", soonText: "ردود الضيوف، روابط شخصية لكل ضيف، رموز QR، وملفات PDF جاهزة للطباعة.",
    occEyebrow: "المناسبات", occTitle: "لكل مناسبة، ولعاداتنا وتقاليدنا.",
    occText: "من كتب الكتاب إلى العماد، ومن العيد إلى أول عيد ميلاد. تبدأ كل مناسبة بتصميم يناسبها، ثم نجعله خاصاً بكم.",
    groups: { Islamic: "مناسبات إسلامية", Christian: "مناسبات مسيحية", "Arabic celebrations": "أفراح عربية", General: "كل المناسبات الأخرى" } as Record<string, string>,
    stats: ["نوع مناسبة", "قسماً للصفحة", "لوحة ألوان", "مجموعة خطوط"],
    howEyebrow: "كيف نعمل", howTitle: "من فكرتكم إلى هواتف ضيوفكم.",
    steps: [["أخبرونا عن مناسبتكم", "أرسلوا الأسماء والموعد والمكان والإحساس الذي تريدونه."], ["نصممها لكم", "نبني دعوتكم بالألوان والأقسام التي تختارونها."], ["تراجعونها", "شاهدوها على هاتفكم واطلبوا أي تعديل."], ["أرسلوا الرابط", "ننشر الدعوة، فتشاركون الرابط وتستمتعون بردود الفعل."]],
    sampleEyebrow: "جرّبوها", sampleTitle: "افتحوا دعوة حقيقية.", sampleText: "هذا نموذج يعمل بأسماء غير حقيقية. اضغطوا عليه ومرّروا وبدّلوا اللغة.", sampleOpen: "افتحوها بملء الشاشة",
    formEyebrow: "ابدأوا من هنا", formTitle: "أخبرونا عن مناسبتكم.", formText: "أرسلوا تفاصيلكم وسنتواصل معكم.",
    name: "الاسم", phone: "الهاتف أو واتساب", event: "نوع المناسبة", pick: "اختاروا مناسبة", date: "تاريخ المناسبة", message: "أي شيء تودون إخبارنا به", send: "إرسال الطلب", sending: "جارٍ الإرسال…",
    done: "شكراً لكم. وصلنا طلبكم وسنتواصل معكم قريباً.", fail: "تعذر إرسال طلبكم. يرجى المحاولة مرة أخرى.",
    rights: "جميع الحقوق محفوظة.", admin: "دخول الإدارة",
  },
};

function Phone({ slug, label }: { slug: string; label: string }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -9, y: ((e.clientX - r.left) / r.width - 0.5) * 12 });
  };
  return (
    <div className="phone-stage" onPointerMove={move} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <div className="phone3d" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
        <iframe src={`/i/${slug}`} title={label} loading="lazy" />
      </div>
    </div>
  );
}

function RequestForm({ t, lang }: { t: (typeof T)["en"]; lang: Lang }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    const res = await fetch("/api/requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }).catch(() => null);
    if (res?.ok) { form.reset(); setState("done"); } else setState("error");
  };
  if (state === "done") return <p className="form-done" role="status">{t.done}</p>;
  return (
    <form className="request" onSubmit={submit}>
      <label><span>{t.name}</span><input name="name" required maxLength={100} autoComplete="name" /></label>
      <label><span>{t.phone}</span><input name="phone" type="tel" dir="ltr" required maxLength={40} autoComplete="tel" /></label>
      <label><span>{t.event}</span>
        <select name="event" required defaultValue="">
          <option value="" disabled>{t.pick}</option>
          {EVENT_GROUPS.map((g) => <optgroup key={g} label={t.groups[g]}>{EVENTS.filter((e) => e.group === g).map((e) => <option key={e.id} value={e.id}>{e.label[lang]}</option>)}</optgroup>)}
        </select>
      </label>
      <label><span>{t.date}</span><input name="date" type="date" /></label>
      <label className="wide"><span>{t.message}</span><textarea name="message" rows={3} maxLength={1000} /></label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state === "error" && <p className="form-error wide" role="alert">{t.fail}</p>}
      <button className="cta wide" type="submit" disabled={state === "sending"}>{state === "sending" ? t.sending : t.send}</button>
    </form>
  );
}

export default function Landing({ sample }: { sample: string | null }) {
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];
  const rtl = lang === "ar";

  useEffect(() => {
    try { const saved = localStorage.getItem("site-lang"); if (saved === "ar" || saved === "en") setLang(saved); } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    try { localStorage.setItem("site-lang", lang); } catch {}
  }, [lang, rtl]);

  useEffect(() => {
    const items = document.querySelectorAll(".rise");
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.05, rootMargin: "100000px 0px 0px 0px" });
    items.forEach((i) => seen.observe(i));
    return () => seen.disconnect();
  }, [lang]);

  const stats = [EVENTS.length, Object.keys(BLOCKS).length, PALETTES.length, FONTS.length];
  const ids = ["what", "gets", "occasions", "how"];

  return (
    <div className="land" dir={rtl ? "rtl" : "ltr"} lang={lang}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:ital@0;1&family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400&family=Tajawal:wght@300;400;500&display=swap" />
      <SceneLoader mode="landing" side={rtl ? -1 : 1} />

      <nav className="top" aria-label="Main">
        <a href="#start" className="logo">{rtl ? BRAND.nameAr : BRAND.name}</a>
        <div className="links">{t.nav.map((n, i) => <a key={n} href={`#${ids[i]}`}>{n}</a>)}</div>
        <button type="button" className="lang" onClick={() => setLang(rtl ? "en" : "ar")} lang={rtl ? "en" : "ar"}>{rtl ? "English" : "العربية"}</button>
        <a className="cta small" href="#request">{t.request}</a>
      </nav>

      <main>
        <section id="start" data-stage className="panel hero-panel">
          <div className="copy rise">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.h1[0]} <em>{t.h1[1]}</em></h1>
            <p className="lead">{t.lead}</p>
            <div className="actions">
              <a className="cta" href="#request">{t.request}</a>
              {sample && <a className="ghost-cta" href="#sample">{t.sample}</a>}
            </div>
          </div>
          <a href="#what" className="scroll-hint">{t.scroll}<i /></a>
        </section>

        <section id="what" data-stage className="panel end">
          <div className="copy rise">
            <p className="eyebrow">{t.whatEyebrow}</p>
            <h2>{t.whatTitle}</h2>
            <p className="lead">{t.whatText}</p>
            <ul className="ticks">{t.whatPoints.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </section>

        <section id="gets" data-stage className="panel tall">
          <div className="copy wide-copy">
            <div className="rise">
              <p className="eyebrow">{t.getEyebrow}</p>
              <h2>{t.getTitle}</h2>
            </div>
            <div className="features">
              {t.features.map(([title, text]) => <article className="rise" key={title}><h3>{title}</h3><p>{text}</p></article>)}
              <article className="rise soon"><span>{t.soon}</span><p>{t.soonText}</p></article>
            </div>
          </div>
        </section>

        <section id="occasions" data-stage className="panel occasions">
          <div className="center-copy pinned rise">
            <p className="eyebrow">{t.occEyebrow}</p>
            <h2>{t.occTitle}</h2>
          </div>
        </section>

        <section id="collection" data-stage className="panel collection">
          <p className="lead center rise">{t.occText}</p>
          <div className="stats rise">{stats.map((n, i) => <div key={t.stats[i]}><strong>{n}</strong><span>{t.stats[i]}</span></div>)}</div>
          <div className="event-cloud rise">
            {EVENT_GROUPS.map((g) => <div key={g}><h3>{t.groups[g]}</h3><p>{EVENTS.filter((e) => e.group === g).map((e) => e.label[lang]).join(rtl ? "، " : ", ")}</p></div>)}
          </div>
        </section>

        <section id="how" data-stage className="panel">
          <div className="center-copy rise">
            <p className="eyebrow">{t.howEyebrow}</p>
            <h2>{t.howTitle}</h2>
            <ol className="steps">{t.steps.map(([title, text], i) => <li key={title}><b>{(i + 1).toLocaleString(rtl ? "ar-u-nu-arab" : "en")}</b><h3>{title}</h3><p>{text}</p></li>)}</ol>
          </div>
        </section>

        <section id="sample" data-stage className="panel sample">
          {sample ? <>
            <div className="copy rise">
              <p className="eyebrow">{t.sampleEyebrow}</p>
              <h2>{t.sampleTitle}</h2>
              <p className="lead">{t.sampleText}</p>
              <a className="ghost-cta" href={`/i/${sample}`} target="_blank" rel="noreferrer">{t.sampleOpen}</a>
            </div>
            <Phone slug={sample} label={t.sampleTitle} />
          </> : <div className="spacer" />}
        </section>

        <section id="request" data-stage className="panel form-panel">
          <div className="copy rise">
            <p className="eyebrow">{t.formEyebrow}</p>
            <h2>{t.formTitle}</h2>
            <p className="lead">{t.formText}</p>
            <RequestForm t={t} lang={lang} />
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <span>{rtl ? BRAND.nameAr : BRAND.name} © {new Date().getFullYear()}. {t.rights}</span>
        <Link href="/login">{t.admin}</Link>
      </footer>
    </div>
  );
}
