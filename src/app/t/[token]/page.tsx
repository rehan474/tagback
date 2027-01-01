import { randomUUID } from "node:crypto";
import Image from "next/image";
import { CheckCircle2, Send, ArrowUpRight } from "lucide-react";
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
      <header className="finder-head">
        <div className="brand"><Image src="/tagback-icon.svg" width={30} height={28} alt="" />TagBack</div>
        <span className="eyebrow">Local preview</span>
      </header>
      <section className="finder-panel">
        {status === "sent" ? (
          <div role="status">
            <CheckCircle2 size={44} aria-hidden="true" />
            <h1>Message sent.</h1>
            <p>Your message is in the owner’s inbox. You can close this page.</p>
          </div>
        ) : (
          <>
            <h1>Found this <span>{tag.category === "Other" ? "item" : tag.category.toLowerCase()}?</span></h1>
            <p>Tell the owner where to collect it. They’ll see everything you write. Use sample data only.</p>
            <form className="workspace-form" action={send.bind(null, token, randomUUID())}>
              <label htmlFor="message">Your message</label>
              <textarea id="message" name="message" rows={4} maxLength={500} required
                placeholder="I left it at the front desk." aria-describedby="message-limit" />
              <small id="message-limit">Up to 500 characters</small>
              {status === "invalid" && <p role="alert">Enter a message of up to 500 characters.</p>}
              {status === "limited" && <p role="alert">This tag has reached its message limit. Please try later.</p>}
              <button className="button primary">Send message <Send size={17} aria-hidden="true" /></button>
            </form>
          </>
        )}
      </section>
      <a className="finder-privacy" href="/privacy" target="_blank" rel="noreferrer">How your message is stored <ArrowUpRight size={16} aria-hidden="true" /></a>
    </main>
  );
}
