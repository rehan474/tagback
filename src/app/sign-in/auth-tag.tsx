"use client";

import { CornerUpLeft } from "lucide-react";
import type { PointerEvent } from "react";

export function AuthTag() {
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const art = event.currentTarget;
    const rect = art.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    art.style.setProperty("--swing", (-10 - x * 32) + "deg");
    art.style.setProperty("--depth", x * 48 + "deg");
    art.style.setProperty("--pitch", -y * 32 + "deg");
    art.style.setProperty("--beam", (50 + x * 135) + "%");
    art.style.setProperty("--drift", x * 6 + "% " + y * 6 + "%");
  }
  return <div className="auth-art" aria-hidden="true" onPointerMove={follow} onPointerEnter={follow}>
    <div className="auth-orbit" />
    <div className="auth-fob"><i /><CornerUpLeft strokeWidth={3.8} /></div>
  </div>;
}
