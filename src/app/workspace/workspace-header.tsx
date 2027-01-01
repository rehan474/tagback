import Link from "next/link";
import { ArrowRight, Inbox, ScanLine, ShieldCheck, Tags } from "lucide-react";
import { Brand } from "../brand";
import { DemoVideo } from "../demo-video";
import { BackLink } from "../back-link";
import { start, renew } from "./actions";
import { SessionAccess } from "./session-access";

export function WorkspaceNav() {
  return (
    <nav className="owner-nav">
      <BackLink />
      <Brand />
      <DemoVideo />
      <Link href="/scan" className="owner-tool"><ScanLine size={17} aria-hidden="true" />Scan a tag</Link>
      <Link href="/privacy" className="owner-tool"><ShieldCheck size={17} aria-hidden="true" />Privacy</Link>
    </nav>
  );
}

export function WorkspaceStart() {
  return (
    <section className="owner-banner owner-start">
      <p className="eyebrow"><i aria-hidden="true" />Local preview</p>
      <h1>Give your things<br />a <span>way back.</span></h1>
      <p>Create a printable QR tag and receive finder messages in your private inbox.</p>
      <form action={start}><button className="button primary">Start local workspace <ArrowRight size={18} aria-hidden="true" /></button></form>
      <small>Use sample data. Links work only on this computer. This browser keeps access for seven days.</small>
    </section>
  );
}

type HeaderProps = {
  expires: number;
  hasTags: boolean;
  activeCount: number;
  unreadCount: number;
};

export function WorkspaceHeader({ expires, hasTags, activeCount, unreadCount }: HeaderProps) {
  return (
    <header className="owner-banner">
      <p className="eyebrow"><i aria-hidden="true" />Local workspace</p>
      <h1>My tags</h1>
      <div className="owner-stats">
        <a href={hasTags ? "#labels" : "#nickname"}><Tags size={16} aria-hidden="true" />{activeCount} active</a>
        <Link href="/workspace#inbox"><Inbox size={16} aria-hidden="true" />{unreadCount} unread</Link>
      </div>
      <small>Use sample data. QR links work on this computer only.</small>
      <SessionAccess expires={expires} renew={renew} />
    </header>
  );
}
