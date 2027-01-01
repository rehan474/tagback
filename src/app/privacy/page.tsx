import { managedFinderEnabled } from "../../lib/finder";
import { PageHeader } from "../page-header";
import Link from "next/link";
import { Inbox, Camera, Clock, ShieldCheck, ArrowRight } from "lucide-react";

const sections = (managed: boolean) => [
  [Inbox, "Who sees my message?", "Anyone with an active finder link can see the item category and send a message. The owner sees everything you type. Use sample details and leave out personal contact information."],
  [Camera, "What happens to my photo?", "The scanner reads images on this device. It opens the matching local finder page without uploading the photo. Stop the camera or leave the page to end the scan."],
  [Clock, "How long is it stored?", managed ? "The managed database stores finder messages and timestamps with each tag. The seven-day local preview expiry does not apply. There is no automatic deletion schedule for managed messages." : "This computer stores nicknames, tags, messages, timestamps and inbox status in SQLite. Access lasts seven days from creation or your latest renewal. Renew before expiry in My tags to keep your labels and messages. Expired workspaces are removed when a new workspace starts."],
  [ShieldCheck, "How can I stop messages?", managed ? "A disabled label stops accepting messages. The managed preview is read-only. Contact the operator to disable a label or request deletion." : "Disable a tag or replace its label to retire old copies. Archiving keeps messages available. Clearing cookies ends your access but leaves records until cleanup."],
] as const;

export const dynamic = "force-dynamic";

export default function Privacy() {
  return <main className="workspace-shell finder privacy">
    <PageHeader page="Privacy" />
    <section className="finder-panel scan-panel">
      <h1>Your messages.<span>Your privacy.</span></h1>
      <p>The homepage demo uses sample messages that disappear when you reload. An active QR tag sends messages to the owner’s inbox.</p>
    </section>
    {sections(managedFinderEnabled()).map(([Icon, title, body]) => <section key={title} className="privacy-row">
      <h2><Icon size={20} aria-hidden="true" />{title}</h2><p>{body}</p>
    </section>)}
    <Link className="button primary" href="/#demo">Try the sample demo <ArrowRight size={17} aria-hidden="true" /></Link>
  </main>;
}
