import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBySlug } from "@/lib/store";
import InvitationView from "@/components/invitation/InvitationView";
import FitScript from "@/components/invitation/FitScript";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

const published = async (slug: string) => {
  const inv = await getBySlug(slug);
  return inv?.status === "published" ? inv : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const inv = await published((await params).slug);
  if (!inv) return { robots: { index: false } };
  const lang = inv.languages === "both" ? inv.primaryLang : inv.languages;
  const title = [inv.details.nameA[lang], inv.details.nameB[lang]].filter(Boolean).join(lang === "ar" ? " و " : " & ");
  return { title, description: inv.details.headline[lang], robots: { index: false, follow: false }, openGraph: { title, description: inv.details.headline[lang] } };
}

export default async function Page({ params }: Props) {
  const inv = await published((await params).slug);
  if (!inv) notFound();
  return <><FitScript /><InvitationView inv={inv} /></>;
}
