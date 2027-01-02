import { PrivacyBadge } from "./privacy-badge";
import { authSettings } from "../lib/managed-auth";
import { managedFinderEnabled } from "../lib/finder";
import { localEnabled } from "../lib/local-workspace";
import { Brand } from "./brand";
import Image from "next/image";
import { ArrowDown, ArrowUp, ArrowUpRight, ShieldCheck } from "lucide-react";
import { UseCases } from "./use-cases";
import { ProjectLinks } from "./project-links";
import returnTag from "../../public/tagback-hero.jpg";
import { ScrollStory } from "./scroll-story";
import { TagPreview } from "./tag-preview";
import { SiteHeader } from "./site-header";

export const dynamic = "force-dynamic";

const site = "https://tagback-rehan474.vercel.app";
export const metadata = {
  alternates: { canonical: site },
  openGraph: {
    title: "TagBack | Give lost things a way back",
    description: "Try a private QR tag return as both the finder and the owner.",
    url: site,
    images: [{ url: site + "/tagback-hero.jpg", alt: "Lime TagBack return tag" }],
  },
};

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="reading-progress" aria-hidden="true" />
      <main id="main">
        <div id="top" className="hero-showcase">
          <div className="hero-stage">
            <SiteHeader local={localEnabled()} managed={Boolean(authSettings())} scanner={localEnabled() || managedFinderEnabled()} />
            <section className="hero shell" aria-labelledby="hero-title">
              <figure className="hero-photo">
                <Image className="hero-wide" src={returnTag} alt="Lime TagBack return tag with a black arrow and graphite attachment loop" sizes="100vw" preload />
              </figure>
              <div className="pitch">
                <PrivacyBadge />
                <h1 id="hero-title"><span className="hero-line"><span>A small tag.</span></span><span className="hero-line"><span><em>A way back.</em></span></span></h1>
                <p className="lead">One scan lets a finder message you. Your phone number and email <span className="copy-accent">stay private.</span></p>
                <a className="button primary" href="#demo">Try the demo <span className="cta-arrow"><ArrowDown size={17} aria-hidden="true" /></span></a>
              </div>
              <TagPreview />
              <div className="hero-end"><a href="#use-cases"><ArrowDown size={16} aria-hidden="true" /> Explore TagBack</a></div>
            </section>
          </div>
        </div>

        <UseCases><ScrollStory /></UseCases>
      </main>

      <footer className="footer-stage">
        <div className="footer shell">
          <Brand home />
          <ProjectLinks />
          <p>Built by Rehan for GeeksforGeeks Build with Codex.</p>
          <nav className="footer-nav" aria-label="Project information">
            <a href="https://github.com/rehan474/tagback">Source code <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a href="/privacy">Privacy <ShieldCheck size={16} aria-hidden="true" /></a>
          </nav>
          <a className="back-top icon-button" href="#top" aria-label="Back to top"><ArrowUp size={19} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
