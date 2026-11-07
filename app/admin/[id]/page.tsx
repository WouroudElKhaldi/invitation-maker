import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getInvitation } from "@/lib/store";
import Editor from "@/components/admin/Editor";

export const dynamic = "force-dynamic";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const inv = await getInvitation((await params).id);
  if (!inv) notFound();
  return <Editor initial={inv} />;
}
