"use client";

import type { PointerEvent, ReactNode } from "react";

export function ScanCard({ children }: { children: ReactNode }) {
  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const card = event.currentTarget;
    if (card.querySelector("video")) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
    card.style.setProperty("--yaw", (x - 0.5) * 8 + "deg");
    card.style.setProperty("--light-x", x * 100 + "%");
    card.style.setProperty("--light-y", y * 100 + "%");
  }
  return <section className="finder-panel scan-panel" onPointerMove={tilt}>{children}</section>;
}
