import { TiltCard } from "../tilt-card";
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
    <TiltCard className="finder-panel scan-panel">
      <div className="scan-intro">
        <h1>Scan a <span>TagBack QR.</span></h1>
        <svg className="scan-mark" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          <path d="M7 22V13Q7 7 13 7H22 M58 7H67Q73 7 73 13V22 M73 58V67Q73 73 67 73H58 M22 73H13Q7 73 7 67V58" />
          <g className="scan-mark-tag">
            <path d="M19 25Q19 19 25 19H48L61 32V55Q61 61 55 61H25Q19 61 19 55Z" stroke="none" fill="currentColor" />
            <circle cx="28" cy="28" r="3" fill="var(--night)" stroke="none" />
            <path d="M48 51V46Q48 40 42 40H31M36 35L31 40L36 45" stroke="var(--night)" strokeWidth="4" strokeLinejoin="round" />
          </g>
          <path className="scan-mark-beam" d="M4 40H76" stroke="white" />
        </svg>
      </div>
      <p>Use your camera or choose a QR photo. Images stay on this device.</p>
      <ScanPhoto />
    </TiltCard>
  </main>;
}
