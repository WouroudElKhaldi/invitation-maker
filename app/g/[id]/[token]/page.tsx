import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getInvitation } from "@/lib/store";
import { listGuests } from "@/lib/guests";
import InvitationView from "@/components/invitation/InvitationView";
import FitScript from "@/components/invitation/FitScript";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string; token: string }> };

// The link stays the same even if the invitation's link name changes later.
async function load({ id, token }: { id: string; token: string }) {
  const inv = await getInvitation(id);
  if (inv?.status !== "published") return null;
  const guest = (await listGuests(id)).find((g) => g.token === token);
  return guest ? { inv, guest } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(await params);
  if (!found) return { robots: { index: false } };
  const { details, languages, primaryLang } = found.inv;
  const lang = languages === "both" ? primaryLang : languages;
  const title = [details.nameA[lang], details.nameB[lang]].filter(Boolean).join(lang === "ar" ? " و " : " & ");
  return { title, description: details.headline[lang], robots: { index: false, follow: false }, referrer: "no-referrer", openGraph: { title, description: details.headline[lang] } };
}

export default async function Page({ params }: Props) {
  const found = await load(await params);
  if (!found) notFound();
  const { token, name, seats, table, status, count, message } = found.guest;
  return <><FitScript /><InvitationView inv={found.inv} guest={{ token, name, seats, table: table ?? "", status, count, message }} /></>;
}
