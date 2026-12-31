import Image from "next/image";
import { ArrowDown, MessageSquareText, ScanLine, Tags } from "lucide-react";
import { UseCases } from "./use-cases";
import { ProjectLinks } from "./project-links";
import { ScanDemo } from "./scan-demo";
import suitcase from "../../public/tagback-suitcase.jpg";
import { ScrollStory } from "./scroll-story";
import { SiteHeader } from "./site-header";
import suitcaseDetail from "../../public/tagback-suitcase-detail.jpg";

const steps = [
  { Icon: Tags, title: "Attach a tag", body: "Print a QR label and put it on a bag or anything you carry." },
  { Icon: ScanLine, title: "A finder scans it", body: "They open the return page on their phone. No app or account needed." },
  { Icon: MessageSquareText, title: "Get a message", body: "Read it in your private inbox without publishing your contact details." },
];

export default function Home() {
  return (
    <main className="shell" id="top">
      <SiteHeader />

      <div className="hero-showcase">
      <section className="hero" aria-labelledby="hero-title">
        <div className="pitch">
          <p className="eyebrow">Private QR return tags</p>
          <h1 id="hero-title">Give lost things a way back.</h1>
          <p className="lead">A printable QR tag lets finders reach you without seeing your phone number or email.</p>
          <a className="button primary" href="#demo">Try the scan demo <ArrowDown size={18} aria-hidden="true" /></a>
        </div>
        <div className="hero-photo">
          <Image className="hero-wide" src={suitcase} alt="Lime return tag on a graphite rolling suitcase with a small TagBack badge" preload sizes="(max-width: 760px) 100vw, 55vw" />
          <Image className="hero-detail" src={suitcaseDetail} alt="" loading="eager" sizes="(max-width: 760px) 100vw, 55vw" />
        </div>
      </section>
      </div>

      <section id="how-it-works" className="steps" aria-label="How TagBack works">
        {steps.map((step) => (
          <article key={step.title}>
            <span className="step-icon" aria-hidden="true"><step.Icon size={21} strokeWidth={1.8} /></span>
            <div><h2>{step.title}</h2><p>{step.body}</p></div>
          </article>
        ))}
      </section>

      <ScrollStory />
      <ScanDemo />
      <UseCases />

      <footer className="footer">
        <a className="brand" href="#top"><Image src="/tagback-icon.svg" alt="" width={30} height={28} />TagBack</a>
        <p>A solo project for GeeksforGeeks Build with Codex.</p>
        <ProjectLinks />
      </footer>
    </main>
  );
}
