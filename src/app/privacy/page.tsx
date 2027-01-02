import { finderMode } from "../../lib/finder";
import { PageHeader } from "../page-header";
import Link from "next/link";
import { Inbox, Camera, Clock, ShieldCheck, ArrowRight } from "lucide-react";

const sampleSections = [
  [ShieldCheck, "What’s in the sample QR?", "It contains a link to the demo on this site. It has no owner ID or contact details."],
  [Camera, "Does my photo leave this device?", "Your browser reads the QR on your device. TagBack does not upload the photo or camera feed. Stop the camera or leave the scanner to end the scan."],
  [Inbox, "Who receives the message?", "You play both roles. Choose a prewritten message to see it appear in the sample inbox on this page."],
  [Clock, "How do I clear the demo?", "Reset the demo or reload the page to clear the sample message. If you downloaded the sample QR, the file stays on your device until you delete it."],
] as const;

const sections = (managed: boolean) => [
  [ShieldCheck, "What does a scan reveal?", "The finder sees the item category. The owner’s private nickname, email address, phone number and inbox stay hidden. Anyone with a copy of the QR link can use it while it is active."],
  [Inbox, "Who sees my message?", "Anyone with an active finder link can see the item category and send a message. The owner sees everything you type. Use sample details and leave out personal contact information."],
  [Camera, "What happens to my photo?", "The scanner reads images on this device. It opens the matching finder page without uploading the photo. Stop the camera or leave the page to end the scan."],
  [Clock, "How long is it stored?", managed ? "The managed database stores finder messages and timestamps with each tag. The seven-day local preview expiry does not apply. There is no automatic deletion schedule for managed messages." : "This computer stores nicknames, tags, messages, timestamps and inbox status in SQLite. Access lasts seven days from creation or your latest renewal. Renew before expiry in My tags to keep your labels and messages. Expired workspaces are removed when a new workspace starts."],
  [ShieldCheck, "How can I stop messages?", managed ? "A disabled label stops accepting messages. Owners with label controls can disable a label from its preview. Contact the operator to request deletion." : "Disable a tag or replace its label to retire old copies. Archiving keeps messages available. Clearing cookies ends your access but leaves records until cleanup."],
] as const;

export const dynamic = "force-dynamic";

export default function Privacy() {
  const mode = finderMode();
  const rows = mode === "sample" ? sampleSections : sections(mode === "managed");
  return <main className="workspace-shell finder privacy">
    <PageHeader page="Privacy" />
    <section className="finder-panel scan-panel">
      <h1>Your messages.<span>Your privacy.</span></h1>
      <p>{mode === "sample" ? "This is a practice return. No message goes to a real owner or a database." : "The homepage demo uses sample messages that disappear when you reload. An active QR tag sends messages to the owner’s inbox."}</p>
    </section>
    {rows.map(([Icon, title, body]) => <section key={title} className="privacy-row">
      <h2><Icon size={20} aria-hidden="true" />{title}</h2><p>{body}</p>
    </section>)}
    <Link className="button primary" href="/#demo">Try the sample demo <ArrowRight size={17} aria-hidden="true" /></Link>
  </main>;
}
