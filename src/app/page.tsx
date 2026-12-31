import Image from "next/image";
import { ArrowDown, ArrowUp } from "lucide-react";
import { UseCases } from "./use-cases";
import { ProjectLinks } from "./project-links";
import { ScanDemo } from "./scan-demo";
import suitcase from "../../public/tagback-suitcase.jpg";
import suitcaseDetail from "../../public/tagback-suitcase-detail.jpg";
import { ScrollStory } from "./scroll-story";
import { SiteHeader } from "./site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="reading-progress" aria-hidden="true" />
      <main id="main">
        <div id="top" className="hero-showcase">
          <div className="hero-stage">
            <SiteHeader />
            <section className="hero shell" aria-labelledby="hero-title">
              <figure className="hero-photo">
                <Image className="hero-wide" src={suitcase} alt="Graphite rolling suitcase with a lime TagBack return tag" sizes="(max-width: 760px) 100vw, 68vw" preload />
                <Image className="hero-detail" src={suitcaseDetail} alt="" sizes="(max-width: 760px) 100vw, 68vw" loading="eager" />
              </figure>
              <div className="pitch">
                <p className="eyebrow"><i aria-hidden="true" />Private QR return tags</p>
                <h1 id="hero-title"><span>Give lost things</span><span><em>a way back.</em></span></h1>
                <p className="lead">Clip on a TagBack. If someone finds your bag, they can scan it and send you a message without seeing your contact details.</p>
                <a className="button primary" href="#demo">Try the demo <ArrowDown size={17} aria-hidden="true" /></a>
              </div>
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
          <p>A solo project for GeeksforGeeks Build with Codex.</p>
          <ProjectLinks />
          <a className="back-top icon-button" href="#top" aria-label="Back to top"><ArrowUp size={19} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
