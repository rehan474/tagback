import { ScanCard } from "./scan-card";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { localEnabled } from "../../lib/local-workspace";
import { ScanPhoto } from "./scan-photo";

export const dynamic = "force-dynamic";

export default function ScanPage() {
  if (!localEnabled()) notFound();
  return <main className="workspace-shell finder">
    <header className="finder-head"><Link className="brand" href="/"><Image src="/tagback-icon.svg" alt="" width={30} height={28} />TagBack</Link><span className="eyebrow">Local preview</span></header>
    <ScanCard>
      <h1>Scan a <span>TagBack QR.</span></h1>
      <p>Use your camera or choose a QR photo. Images stay on this device.</p>
      <ScanPhoto />
    </ScanCard>
  </main>;
}
