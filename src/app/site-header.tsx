"use client";

import { Brand } from "./brand";
import { ActionArrow } from "./action-arrow";
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, Menu, Play, ScanLine, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const destinations = [
  { href: "/scan", title: "Scan a tag", detail: "Read a QR photo on this device", Icon: ScanLine },
  { href: "#how-it-works", title: "How it works", detail: "From printed tag to private message", Icon: ScanLine },
  { href: "#demo", title: "Interactive demo", detail: "Try the finder and owner views", Icon: Play },
  { href: "#use-cases", title: "Use cases", detail: "Carry-ons, backpacks, and labels", Icon: BriefcaseBusiness },
];

export function SiteHeader({ local, managed, scanner }: { local: boolean; managed: boolean; scanner: boolean }) {
  const [open, setOpen] = useState(false);
  const disclosure = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !disclosure.current?.contains(event.target)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="masthead shell">
      <Brand home />
      <nav className="masthead-nav" aria-label="Main navigation">
        <div className="nav-disclosure" ref={disclosure}>
          <button type="button" ref={trigger} className="nav-trigger" aria-expanded={open} aria-controls="explore-panel" onClick={() => setOpen(!open)}>
            <span className="desktop-nav-label">Explore <ChevronDown size={15} aria-hidden="true" /></span>
            <span className="mobile-nav-label">{open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />} Menu</span>
          </button>
          <div id="explore-panel" className="explore-panel" hidden={!open}>
            {destinations.filter(item => scanner || item.href !== "/scan").map(({ href, title, detail, Icon }) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                <span className="nav-tile-icon"><Icon size={19} aria-hidden="true" /></span>
                <span><strong>{title}</strong><small>{detail}</small></span>
                <ActionArrow />
              </a>
            ))}
          </div>
        </div>
        <a className="nav-cta" href={local ? "/workspace" : managed ? "/account" : "#demo"}>{local || managed ? "My tags" : "Try the demo"} <ArrowUpRight size={15} aria-hidden="true" /></a>
      </nav>
    </header>
  );
}
