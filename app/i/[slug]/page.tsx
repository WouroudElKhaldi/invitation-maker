import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBySlug } from "@/lib/store";
import InvitationView from "@/components/invitation/InvitationView";
import FitScript from "@/components/invitation/FitScript";
import HostedFonts from "@/components/invitation/HostedFonts";
import { pageFonts } from "@/lib/fontCache";
import { shareMeta } from "@/lib/shareMeta";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

const published = async (slug: string) => {
  const inv = await getBySlug(slug);
  return inv?.status === "published" ? inv : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const inv = await published((await params).slug);
  if (!inv) return { robots: { index: false } };
  return shareMeta(inv);
}

export default async function Page({ params }: Props) {
  const inv = await published((await params).slug);
  if (!inv) notFound();
  const fonts = await pageFonts(inv);
  return <><FitScript /><HostedFonts fonts={fonts} /><InvitationView inv={inv} localFonts={fonts.local} /></>;
}
