"use client";

import { ArrowLeft, ArrowRight, Printer } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import backpack from "../../public/tagback-backpack.jpg";
import suitcase from "../../public/tagback-suitcase.jpg";

const slides = [
  {
    name: "Carry-on",
    title: "When your bag takes a detour.",
    body: "A visible tag gives someone at baggage claim a direct way to tell you where your suitcase ended up.",
    image: suitcase,
    alt: "Lime TagBack tag hanging from a graphite rolling suitcase",
  },
  {
    name: "Backpack",
    title: "Left behind on the commute.",
    body: "Attach a tag to your everyday bag. A finder can send a message without seeing your personal contact details.",
    image: backpack,
    alt: "Lime TagBack tag attached to a charcoal backpack",
  },
  {
    name: "Printable label",
    title: "Print a label for what you carry.",
    body: "The finder instruction and QR stay clear in black and white. Put the label somewhere a finder can easily see it.",
  },
];

export function UseCases() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function goTo(index: number) {
    const container = track.current;
    if (!container) return;
    const next = Math.min(slides.length - 1, Math.max(0, index));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({ left: next * container.clientWidth, behavior: reducedMotion ? "instant" : "smooth" });
  }

  function updateActive() {
    const container = track.current;
    if (container?.clientWidth) {
      const next = Math.min(slides.length - 1, Math.max(0, Math.round(container.scrollLeft / container.clientWidth)));
      setActive(next);
    }
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const destination = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    goTo(destination);
  }

  return (
    <section className="use-cases" id="use-cases" aria-labelledby="use-cases-title">
      <header className="use-cases-header">
        <div><p className="eyebrow">Where it fits</p><h2 id="use-cases-title">Tag the things you carry.</h2></div>
        <div className="carousel-controls" aria-label="Gallery controls">
          <button className="icon-button" type="button" aria-label="Previous example" onClick={() => goTo(active - 1)} disabled={active === 0}><ArrowLeft size={20} aria-hidden="true" /></button>
          <button className="icon-button" type="button" aria-label="Next example" onClick={() => goTo(active + 1)} disabled={active === slides.length - 1}><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </header>
      <div className="carousel-tabs" aria-label="Choose an example">
        {slides.map((slide, index) => <button type="button" key={slide.name} aria-current={active === index ? "true" : undefined} onClick={() => goTo(index)}>{slide.name}</button>)}
      </div>
      <div className="carousel-track" ref={track} tabIndex={0} role="region" aria-label="TagBack examples. Use the left and right arrow keys to switch." onScroll={updateActive} onKeyDown={handleKeys}>
        {slides.map((slide, index) => (
          <article className="carousel-slide" key={slide.name} aria-label={slide.name} aria-hidden={index !== active}>
            <div className="carousel-copy"><h3>{slide.title}</h3><p>{slide.body}</p></div>
            <div className="carousel-media">
              {slide.image
                ? <Image src={slide.image} alt={slide.alt ?? ""} sizes="(max-width: 760px) 100vw, 54vw" />
                : <div className="label-sample"><Printer size={29} aria-hidden="true" /><strong>Found this?</strong><span>Scan to message the owner.</span><small>Label layout preview</small></div>}
            </div>
          </article>
        ))}
      </div>
      <p className="sr-only" role="status">{slides[active].name}, example {active + 1} of {slides.length}</p>
    </section>
  );
}
