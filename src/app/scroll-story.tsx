import { Plus } from "lucide-react";
import Image from "next/image";
import detail from "../../public/tagback-hero.jpg";

const steps = [
  { title: "Attach your tag", body: "Put a printed TagBack QR on belongings you carry, somewhere a finder can see it." },
  { title: "A finder scans it", body: "Their phone opens a simple page where they can leave a message. No app or account needed." },
  { title: "Read it privately", body: "The message goes to your TagBack inbox. Your email and phone number stay off the label and the finder page." },
];

export function ScrollStory() {
  return (
    <section className="story" id="how-it-works" aria-labelledby="story-title">
      <div className="story-inner shell">
        <figure className="story-visual editorial-reveal">
          <Image src={detail} alt="Close-up of the lime TagBack return tag and attachment loop" sizes="(max-width: 760px) 100vw, 46vw" />
        </figure>
        <div className="story-copy editorial-reveal">
          <h2 id="story-title">From found<br /><span className="copy-accent">to returned.</span></h2>
          <div className="story-steps">
            {steps.map(({ title, body }, index) => (
              <details key={title} name="tagback-steps" open={index === 0}>
                <summary><span className="step-index" aria-hidden="true">0{index + 1}</span>{title}<Plus size={22} aria-hidden="true" /></summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
