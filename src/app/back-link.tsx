"use client";

import { ArrowLeft } from "lucide-react";

export function BackLink() {
  return <a className="back-link" href="/" onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const nav = (window as Window & { navigation?: { currentEntry: { index: number }; entries(): { url?: string }[] } }).navigation;
    const previous = nav ? nav.entries()[nav.currentEntry.index - 1]?.url : document.referrer;
    if (previous && new URL(previous).origin === location.origin && history.length > 1) {
      event.preventDefault();
      history.back();
    }
  }}><ArrowLeft size={17} aria-hidden="true" />Back</a>;
}
