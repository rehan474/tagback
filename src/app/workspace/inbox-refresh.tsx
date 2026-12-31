"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { RefreshCw } from "lucide-react";

export function InboxRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    function refreshOnReturn() {
      if (document.visibilityState === "visible") router.refresh();
    }
    document.addEventListener("visibilitychange", refreshOnReturn);
    return () => document.removeEventListener("visibilitychange", refreshOnReturn);
  }, [router]);

  return (
    <button type="button" className="icon-button" aria-label="Refresh inbox"
      disabled={pending} onClick={() => startTransition(() => router.refresh())}>
      <RefreshCw aria-hidden="true" size={17} />
    </button>
  );
}
