// Title, description and link picture for a guest page, as WhatsApp and others read them.
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { Invitation } from "./types";
import { previewInfo } from "./preview";

export async function shareMeta(inv: Invitation, extra: Metadata = {}): Promise<Metadata> {
  const lang = inv.languages === "both" ? inv.primaryLang : inv.languages;
  const title = [inv.details.nameA[lang], inv.details.nameB[lang]].filter(Boolean).join(lang === "ar" ? " و " : " & ");
  const description = inv.details.headline[lang];
  // Link pictures need a full address; it comes from the address the page was opened on.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https");
  const info = await previewInfo(inv.id);
  const image = { url: `/og/${inv.id}${info ? `?v=${info.v}` : ""}`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(`${proto}://${host}`),
    title, description, robots: { index: false, follow: false },
    openGraph: { type: "website", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    ...extra,
  };
}
