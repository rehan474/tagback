import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { addMessage, getFinderTag } from "../../../lib/local-workspace";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Found an item? | TagBack", robots: { index: false, follow: false }, referrer: "no-referrer" };

async function send(token: string, nonce: string, form: FormData) {
  "use server";
  const body = String(form.get("message") ?? "").trim();
  const result = addMessage(token, nonce, body);
  if (result === "unavailable") notFound();
  redirect(`/t/${token}?status=${result}`);
}

export default async function FinderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ status?: string }> }) {
  const { token } = await params;
  const tag = getFinderTag(token);
  if (!tag) notFound();
  const { status } = await searchParams;

  return (
    <main className="workspace-shell finder">
      <p className="brand">TagBack</p>
      <h1>Found this {tag.category === "Other" ? "item" : tag.category.toLowerCase()}?</h1>
      <p>Leave a message for the owner. This local preview is for sample data only.</p>
      {status === "sent"
        ? <div className="receipt" role="status"><strong>Message received</strong><p>Your message is in the owner’s inbox.</p></div>
        : <form className="workspace-form" action={send.bind(null, token, randomUUID())}>
            <label htmlFor="message">Your message</label>
            <textarea id="message" name="message" rows={5} maxLength={500} required />
            {status === "invalid" && <p role="alert">Enter a message of up to 500 characters.</p>}
            {status === "limited" && <p role="alert">This tag has reached its message limit. Please try later.</p>}
            <button className="button primary">Send message</button>
          </form>}
      <a className="finder-privacy inline-link" href="/privacy" target="_blank" rel="noreferrer">How your message is stored ↗</a>
    </main>
  );
}
