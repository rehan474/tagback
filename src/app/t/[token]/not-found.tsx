import Link from "next/link";
import { ScanLine } from "lucide-react";
import { PageHeader } from "../../page-header";

export default function InactiveTag() {
  return <main className="workspace-shell finder">
    <PageHeader page="Finder" />
    <section className="finder-panel scan-panel">
      <h1>Tag <span>unavailable.</span></h1>
      <p>This link may have expired or been replaced. Check the label and try another code.</p>
      <Link className="button primary" href="/scan"><ScanLine size={18} />Scan another tag</Link>
    </section>
  </main>;
}
