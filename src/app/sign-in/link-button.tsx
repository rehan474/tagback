"use client";

import { useFormStatus } from "react-dom";
import { Send } from "lucide-react";

export function LinkButton({ signup }: { signup: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="button primary" disabled={pending}>
      <Send size={17} aria-hidden="true" />
      {pending ? "Requesting link…" : signup ? "Send signup link" : "Send sign-in link"}
    </button>
  );
}
