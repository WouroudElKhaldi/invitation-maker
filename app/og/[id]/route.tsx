import { ImageResponse } from "next/og";
import { getInvitation } from "@/lib/store";
import { previewImage } from "@/lib/preview";

// The link picture of a published invitation. Before the editor has made one,
// a simple card in the invitation's colours stands in.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = /^[a-z0-9]+$/.test(id) ? await getInvitation(id) : null;
  if (!inv || inv.status !== "published") return new Response("Not found", { status: 404 });
  const jpg = await previewImage(id);
  if (jpg) return new Response(new Uint8Array(jpg), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=300" } });
  const p = inv.design.palette;
  const names = [inv.details.nameA.en, inv.details.nameB.en].filter((n) => n?.trim()).join(" & ") || "You are invited";
  const date = inv.details.date ? new Date(`${inv.details.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: p.bg, color: p.ink, border: `18px solid ${p.surface}` }}>
        <div style={{ display: "flex", width: 120, height: 2, background: p.accent, marginBottom: 40 }} />
        <div style={{ display: "flex", fontSize: 84, letterSpacing: 2 }}>{names}</div>
        {date && <div style={{ display: "flex", fontSize: 30, marginTop: 28, color: p.accent, letterSpacing: 6, textTransform: "uppercase" }}>{date}</div>}
        <div style={{ display: "flex", width: 120, height: 2, background: p.accent, marginTop: 40 }} />
      </div>
    ),
    { width: 1200, height: 630, headers: { "cache-control": "public, max-age=300" } },
  );
}
