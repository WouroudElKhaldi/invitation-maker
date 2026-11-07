import { preload } from "react-dom";
import type { pageFonts } from "@/lib/fontCache";

// The font rules inline, so text shows in its own font from the first paint, and the main fonts preloaded.
export default function HostedFonts({ fonts }: { fonts: Awaited<ReturnType<typeof pageFonts>> }) {
  fonts.preload.forEach((href) => preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" }));
  return fonts.css ? <style dangerouslySetInnerHTML={{ __html: fonts.css.replace(/<\/?style/gi, "") }} /> : null;
}
