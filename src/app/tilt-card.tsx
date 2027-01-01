"use client";

import type { PointerEvent, ReactNode } from "react";

export function TiltCard({ children, className, as: Container = "section" }: { children: ReactNode; className: string; as?: "section" | "article" }) {
  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const card = event.currentTarget;
    if (card.querySelector("video, textarea:focus, select:focus")) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
    card.style.setProperty("--yaw", (x - 0.5) * 8 + "deg");
    card.style.setProperty("--light-x", x * 100 + "%");
    card.style.setProperty("--light-y", y * 100 + "%");
  }
  return <Container className={`tilt-card ${className}`} onPointerMove={tilt}>{children}</Container>;
}
