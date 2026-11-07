"use client";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function SceneLoader({ mode, side = 1 }: { mode: "landing" | "login"; side?: number }) {
  return <Scene mode={mode} side={side} />;
}
