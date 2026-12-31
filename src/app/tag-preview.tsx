"use client";

import { ArrowDownRight, MessageCircle, Plus } from "lucide-react";
import { useRef, useState } from "react";

export function TagPreview() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="tag-preview" onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button type="button" className="tag-trigger" ref={trigger}
        aria-label="Preview a finder message" aria-controls="tag-message"
        aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={20} aria-hidden="true" />
      </button>
      <div id="tag-message" className="tag-message" hidden={!open}>
        <strong><MessageCircle size={16} aria-hidden="true" /> Sample message</strong>
        <p>I found your bag and left it at the front desk.</p>
        <a href="#demo" onClick={() => setOpen(false)}>Try it yourself <ArrowDownRight size={16} aria-hidden="true" /></a>
      </div>
    </div>
  );
}
