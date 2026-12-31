"use client";

import Image from "next/image";
import detail from "../../public/tagback-suitcase-detail.jpg";

export function ScrollStory() {
  return (
    <section className="scroll-story" aria-labelledby="story-title">
      <div className="story-stage">
        <div className="story-inner">
          <div className="story-copy">
            <p className="eyebrow">From scan to reunion</p>
            <h2 id="story-title">A small tag goes a long way.</h2>
            <p>Attach it to your suitcase. A finder scans it with their phone and sends you a private message.</p>
            <a className="button primary" href="#demo">Follow the message <span aria-hidden="true">↓</span></a>
          </div>
          <div className="story-visual">
            <Image src={detail} alt="Close-up of the lime TagBack tag on a graphite rolling suitcase" sizes="(max-width: 760px) 100vw, 58vw" />
            <div className="story-scan" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="story-receipt" aria-hidden="true"><span>↳</span><div><strong>Found-item message</strong><small>Your suitcase is at the arrivals desk.</small></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
