import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { getBySlug } from "@/lib/store";
import Landing from "@/components/landing/Landing";
import "@/components/landing/landing.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${BRAND.name} | ${BRAND.nameAr} · Digital invitations in Arabic and English`,
  description: "A private invitation website for your wedding, Eid, baptism or any occasion, in Arabic, English or both. One link, ready to send.",
};

export default async function Home() {
  const found = await Promise.all(BRAND.samples.map(getBySlug));
  const sample = found.find((i) => i?.status === "published")?.slug ?? null;
  return <Landing sample={sample} />;
}
