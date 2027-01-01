import Link from "next/link";
import { notFound } from "next/navigation";
import { localEnabled } from "../../lib/local-workspace";
import { ScanPhoto } from "./scan-photo";

export const dynamic = "force-dynamic";

export default function ScanPage() {
  if (!localEnabled()) notFound();
  return <main className="workspace-shell finder">
    <header className="finder-head"><Link className="brand" href="/">← TagBack</Link><span className="eyebrow">Local preview</span></header>
    <section className="finder-panel">
      <h1>Scan a <span>TagBack QR.</span></h1>
      <p>Use your camera or choose a QR photo. Images stay on this device.</p>
      <ScanPhoto />
    </section>
  </main>;
}
