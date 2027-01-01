"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { DeliveryResult as Result } from "../../../lib/finder";

const errors = {
  unconfirmed: "Delivery couldn’t be confirmed. Retry the same message here to avoid sending a duplicate.",
  invalid: "Enter a message of up to 500 characters.",
  limited: "Too many messages recently. Try again in an hour.",
  full: "This inbox is full. Your message wasn’t sent. If possible, leave the item with lost and found.",
  unavailable: "This label is no longer active. Your message wasn’t sent.",
  conflict: "A different message was already sent from this form. Reload to start a new message.",
};

export function MessageForm({ item, action }: {
  item: string;
  action: (previous: unknown, form: FormData) => Promise<Result>;
}) {
  const [status, submit, pending] = useActionState<Result | null, FormData>(action, null);
  const [draft, setDraft] = useState("");

  if (status === "sent") return (
    <div role="status">
      <CheckCircle2 size={44} aria-hidden="true" />
      <h1>Message sent.</h1>
      <p>Your message is in the owner’s inbox. You can close this page.</p>
    </div>
  );

  return <>
    <h1>Found this <span>{item}?</span></h1>
    <p>Tell the owner where to collect it. They’ll see everything you write. Use sample data only.</p>
    <form className="workspace-form" action={submit} aria-busy={pending}>
      <label htmlFor="message">Your message</label>
      <textarea id="message" name="message" rows={4} maxLength={500} required
        value={draft} readOnly={pending} onChange={event => setDraft(event.target.value)}
        placeholder="I left it at the front desk." aria-describedby="message-limit" />
      <small id="message-limit">{500 - draft.length} characters remaining</small>
      {status && <p role="alert">{errors[status]}</p>}
      <button className="button primary" disabled={pending || status === "unavailable" || status === "conflict" || status === "full"}>
        {pending ? "Sending…" : "Send message"} <Send size={17} aria-hidden="true" />
      </button>
    </form>
  </>;
}
