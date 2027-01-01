import Link from "next/link";
import Image from "next/image";
import { Inbox, Camera, Clock, ShieldCheck, ArrowRight } from "lucide-react";

const sections = [
  [Inbox, "Who sees my message?", "Anyone with an active finder link can see the item category and send a message. The owner sees everything you type. Use sample details and leave out personal contact information."],
  [Camera, "What happens to my photo?", "The scanner reads images on this device. It opens the matching local finder page without uploading the photo. Stop the camera or leave the page to end the scan."],
  [Clock, "How long is it stored?", "This computer stores nicknames, tags, messages, timestamps and inbox status in SQLite. This browser profile has access for seven days. Expired workspaces are removed when a new workspace starts."],
  [ShieldCheck, "How can I stop messages?", "Disable a tag or replace its label to retire old copies. Archiving keeps messages available. Clearing cookies ends your access but leaves records until cleanup."],
] as const;

export default function Privacy() {
  return <main className="workspace-shell finder privacy">
    <header className="finder-head"><Link className="brand" href="/"><Image src="/tagback-icon.svg" width={30} height={28} alt="" />TagBack</Link><span className="eyebrow">Local preview</span></header>
    <section className="finder-panel scan-panel">
      <h1>Your messages.<span>Your privacy.</span></h1>
      <p>The homepage demo uses sample messages that disappear when you reload. A local QR tag sends messages to the owner’s inbox.</p>
    </section>
    {sections.map(([Icon, title, body]) => <section key={title} className="privacy-row">
      <h2><Icon size={20} aria-hidden="true" />{title}</h2><p>{body}</p>
    </section>)}
    <Link className="button primary" href="/#demo">Try the sample demo <ArrowRight size={17} aria-hidden="true" /></Link>
  </main>;
}
