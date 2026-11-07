"use client";
import { useEffect, useState } from "react";

// A scannable code for any link. Dark on white, because that scans most reliably in print.
export default function QrBox({ link, file }: { link: string; file: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode").then((q) => q.toDataURL(link, { width: 1024, margin: 2, errorCorrectionLevel: "M", color: { dark: "#2f2540", light: "#ffffff" } })).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [link]);
  if (!url) return <p className="qr-wait">Making the code…</p>;
  return (
    <div className="qr-box">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={`QR code for ${link}`} width={220} height={220} />
      <a className="ghost" href={url} download={`${file}-qr.png`}>Download QR code</a>
    </div>
  );
}
