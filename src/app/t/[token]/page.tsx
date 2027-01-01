import { TiltCard } from "../../tilt-card";
import { randomUUID } from "node:crypto";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { MessageForm } from "./message-form";
import { notFound } from "next/navigation";
import { addMessage, getFinderTag } from "../../../lib/local-workspace";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Found an item? | TagBack", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function FinderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tag = getFinderTag(token);
  if (!tag) notFound();
  const nonce = randomUUID();

  async function send(_previous: unknown, form: FormData) {
    "use server";
    const values = form.getAll("message");
    return addMessage(token, nonce, values.length === 1 ? values[0] : null);
  }

  return (
    <main className="workspace-shell finder">
      <header className="finder-head">
        <div className="brand"><Image src="/tagback-icon.svg" width={30} height={28} alt="" />TagBack</div>
        <span className="eyebrow">Local preview</span>
      </header>
      <TiltCard className="finder-panel scan-panel">
        <MessageForm key={token} action={send} item={tag.category === "Other" ? "item" : tag.category.toLowerCase()} />
      </TiltCard>
      <a className="finder-privacy" href="/privacy" target="_blank" rel="noreferrer"><ShieldCheck size={19} aria-hidden="true" />How your message is stored <ArrowUpRight size={16} aria-hidden="true" /></a>
    </main>
  );
}
