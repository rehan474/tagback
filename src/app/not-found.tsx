import Link from "next/link";
import { PageHeader } from "./page-header";

export default function NotFound() {
  return <main className="workspace-shell finder">
    <PageHeader page="Help" />
    <section className="finder-panel scan-panel">
      <h1>Page <span>unavailable.</span></h1>
      <p>Check the link or return to TagBack to continue.</p>
      <Link href="/" className="button primary">Return home</Link>
    </section>
  </main>;
}
