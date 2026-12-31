import Image from "next/image";
import { ArrowDown, ArrowUp } from "lucide-react";
import { UseCases } from "./use-cases";
import { ProjectLinks } from "./project-links";
import { ScanDemo } from "./scan-demo";
import returnTag from "../../public/tagback-hero.jpg";
import { ScrollStory } from "./scroll-story";
import { TagPreview } from "./tag-preview";
import { SiteHeader } from "./site-header";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="reading-progress" aria-hidden="true" />
      <main id="main">
        <div id="top" className="hero-showcase">
          <div className="hero-stage">
            <SiteHeader local={process.env.TAGBACK_LOCAL_WORKSPACE === "1"} />
            <section className="hero shell" aria-labelledby="hero-title">
              <figure className="hero-photo">
                <Image className="hero-wide" src={returnTag} alt="Lime TagBack return tag with a black arrow and graphite attachment loop" sizes="100vw" preload />
              </figure>
              <div className="pitch">
                <p className="eyebrow"><i aria-hidden="true" />Private QR return tags</p>
                <h1 id="hero-title"><span className="hero-line"><span>A small tag.</span></span><span className="hero-line"><span><em>A way back.</em></span></span></h1>
                <p className="lead">One scan lets a finder message you. Your phone number and email <span className="copy-accent">stay private.</span></p>
                <a className="button primary" href="#demo">Try the demo <span className="cta-arrow"><ArrowDown size={17} aria-hidden="true" /></span></a>
              </div>
              <TagPreview />
              <div className="hero-end"><a href="#use-cases"><ArrowDown size={16} aria-hidden="true" /> Explore TagBack</a></div>
            </section>
          </div>
        </div>

        <UseCases />
        <ScrollStory />
        <ScanDemo />
      </main>

      <footer className="footer-stage">
        <div className="footer shell">
          <a className="brand" href="#top"><Image src="/tagback-icon.svg" alt="" width={30} height={28} />TagBack</a>
          <ProjectLinks />
          <p>Built by Rehan for GeeksforGeeks Build with Codex.</p>
          <a className="inline-link" href="https://github.com/rehan474/tagback">Source code</a>
          <a className="inline-link" href="/privacy">Privacy</a>
          <a className="back-top icon-button" href="#top" aria-label="Back to top"><ArrowUp size={19} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
