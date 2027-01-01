import { PageHeader } from "../../page-header";
import { TiltCard } from "../../tilt-card";
import { randomUUID } from "node:crypto";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { MessageForm } from "./message-form";
import { notFound } from "next/navigation";
import { deliverMessage, lookupFinderTag } from "../../../lib/finder";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Found an item? | TagBack", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function FinderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tag = await lookupFinderTag(token);
  if (tag === undefined) return (
    <main className="workspace-shell finder">
      <PageHeader page="Finder" />
      <section className="finder-panel scan-panel">
        <h1>Can’t check this tag yet.</h1>
        <p role="alert">Please refresh the page or scan the label again in a moment.</p>
      </section>
    </main>
  );
  if (!tag) notFound();
  const nonce = randomUUID();

  async function send(_previous: unknown, form: FormData) {
    "use server";
    const values = form.getAll("message");
    return deliverMessage(token, nonce, values.length === 1 ? values[0] : null);
  }

  return (
    <main className="workspace-shell finder">
      <PageHeader page="Finder" />
      <TiltCard className="finder-panel scan-panel">
        <MessageForm key={token} action={send} item={tag.category === "Other" ? "item" : tag.category.toLowerCase()} />
      </TiltCard>
      <a className="finder-privacy" href="/privacy" referrerPolicy="no-referrer"><ShieldCheck size={19} aria-hidden="true" />How your message is stored <ArrowUpRight size={16} aria-hidden="true" /></a>
    </main>
  );
}
