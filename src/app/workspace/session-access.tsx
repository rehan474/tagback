"use client";

import { useActionState, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

export function SessionAccess({ expires, renew }: { expires: number; renew: () => Promise<string> }) {
  const [status, action, pending] = useActionState(renew, "");
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(true), []);
  const date = new Date(expires);
  return (
    <form action={action} className="session-access">
      <small role="status">{status && status + ". "}Access until <time dateTime={date.toISOString()}>
        {local ? date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }) : date.toUTCString()}
      </time></small>
      <button className="button primary" disabled={pending}>
        <RefreshCw size={15} aria-hidden="true" />{pending ? "Renewing…" : "Renew for 7 days"}
      </button>
    </form>
  );
}
