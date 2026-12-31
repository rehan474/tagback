import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import backpack from "../../public/tagback-backpack.jpg";
import suitcase from "../../public/tagback-suitcase.jpg";

const examples = [
  { name: "Carry-on", note: "At baggage claim", image: suitcase, alt: "Lime TagBack tag on a graphite suitcase", className: "carry-on" },
  { name: "Daily backpack", note: "On the commute", image: backpack, alt: "Lime TagBack tag on a charcoal backpack", className: "backpack" },
];

export function UseCases() {
  return (
    <section className="use-cases shell" id="use-cases" aria-labelledby="use-cases-title">
      <div className="section-heading editorial-reveal">
        <h2 id="use-cases-title">Tag what<br /><span className="copy-accent">you carry.</span></h2>
        <p>One return tag for the things you <span className="copy-accent">take everywhere.</span></p>
      </div>
      <div className="use-grid">
        {examples.map(({ name, note, image, alt, className }) =>
          <article className={`use-card editorial-reveal ${className}`} key={name}>
            <a href="#demo" aria-label={`Try TagBack from the ${name.toLowerCase()} example`}>
              <div className="use-media">
                <Image src={image} alt={alt} sizes="(max-width: 760px) 100vw, 52vw" />
                <span className="use-arrow" aria-hidden="true"><ArrowUpRight size={21} /></span>
              </div>
              <div className="use-caption"><h3>{name}</h3><span>{note}</span></div>
            </a>
          </article>
        )}
      </div>
    </section>
  );
}
