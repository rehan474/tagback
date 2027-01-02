"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "./skeleton";

function sceneFor(path: string) {
  if (path === "/") return "home";
  if (path === "/account" || path === "/workspace") return "inbox";
  if (path.startsWith("/account/labels/")) return "label";
  if (path.startsWith("/t/")) return "finder";
  if (path === "/sign-in" || path === "/scan" || path === "/privacy") return path.slice(1) as "sign-in" | "scan" | "privacy";
  return null;
}

// Keep server redirects and 404s intact. Show only after a perceptible wait.
export function NavigationSkeleton() {
  const pathname = usePathname();
  const [scene, setScene] = useState<ReturnType<typeof sceneFor>>(null);
  useEffect(() => {
    const nav = (window as Window & { navigation?: EventTarget }).navigation;
    let show: number;
    let clear: number;
    function reset() {
      window.clearTimeout(show);
      window.clearTimeout(clear);
      setScene(null);
    }
    function start(href: string) {
      reset();
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const next = sceneFor(url.pathname);
      if (!next) return;
      show = window.setTimeout(() => setScene(next), 170);
      clear = window.setTimeout(reset, 12000);
    }
    function navigate(event: Event) {
      const e = event as Event & { destination: { url: string }; downloadRequest?: string | null; signal: AbortSignal };
      if (e.downloadRequest != null) return;
      start(e.destination.url);
      e.signal.addEventListener("abort", reset, { once: true });
    }
    function click(e: MouseEvent) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element && e.target.closest("a[href]");
      if (link instanceof HTMLAnchorElement && !link.target && !link.hasAttribute("download")) start(link.href);
    }
    if (!nav) document.addEventListener("click", click);
    nav?.addEventListener("navigate", navigate);
    nav?.addEventListener("navigateerror", reset);
    nav?.addEventListener("navigatesuccess", reset);
    window.addEventListener("pageshow", reset);
    window.addEventListener("pagehide", reset);
    return () => {
      reset();
      document.removeEventListener("click", click);
      nav?.removeEventListener("navigate", navigate);
      nav?.removeEventListener("navigateerror", reset);
      nav?.removeEventListener("navigatesuccess", reset);
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("pagehide", reset);
    };
  }, [pathname]);
  return scene && <div className="sk-navigation"><Skeleton scene={scene} /></div>;
}
