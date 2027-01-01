"use client";

import { useState, type ReactNode } from "react";
import { ScanDemo } from "./scan-demo";
import { TiltCard } from "./tilt-card";
import { ActionArrow } from "./action-arrow";
import Image from "next/image";
import backpack from "../../public/tagback-backpack.jpg";
import suitcase from "../../public/tagback-suitcase.jpg";

const examples = [
  { item: "suitcase", name: "Carry-on", note: "At baggage claim", image: suitcase, alt: "Lime TagBack tag on a graphite suitcase", className: "carry-on" },
  { item: "backpack", name: "Daily backpack", note: "On the commute", image: backpack, alt: "Lime TagBack tag on a charcoal backpack", className: "backpack" },
] as const;

export function UseCases({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState({ index: 0, revision: 0 });
  return (
    <>
    <section className="use-cases shell" id="use-cases" aria-labelledby="use-cases-title">
      <div className="section-heading editorial-reveal">
        <h2 className="motion-title" id="use-cases-title"><span>Tag</span> <span>what</span><br /><span>you</span> <span>carry.</span></h2>
        <p>Choose an item to try a return. See what the finder sees and what stays private.</p>
      </div>
      <div className="use-grid">
        {examples.map(({ name, note, image, alt, className }, index) =>
          <TiltCard as="article" className={`use-card ${className}`} key={name}>
            <a href="#demo" onClick={() => setChoice(value => ({ index, revision: value.revision + 1 }))} aria-label={`Try this tag from the ${name.toLowerCase()} example`}>
              <div className="use-media">
                <Image src={image} alt={alt} sizes="(max-width: 760px) 100vw, 52vw" />
                <span className="use-note">{note}</span>
              </div>
              <div className="use-caption"><h3>{name}</h3><span>Try this tag <ActionArrow /></span></div>
            </a>
          </TiltCard>
        )}
      </div>
    </section>
    {children}
    <ScanDemo key={choice.revision} item={examples[choice.index].item} />
    </>
  );
}
