"use client";

import { ArrowUpRight, Check, ChevronDown, RotateCcw, Inbox, ScanLine, Send, LockKeyhole, ArrowRight } from "lucide-react";
import { DemoVideo } from "./demo-video";
import { TiltCard } from "./tilt-card";
import { useState } from "react";

const suitcaseMessages = [
  "I found your suitcase by baggage claim.",
  "I left your suitcase with the arrivals attendant.",
  "Your suitcase is at the reception desk.",
];

const backpackMessages = [
  "I left your backpack at the station help desk.",
  "Your backpack is with the bus driver.",
  "I found your backpack by the ticket counter.",
];

export function ScanDemo({ item }: { item: "suitcase" | "backpack" }) {
  const sampleMessages = item === "backpack" ? backpackMessages : suitcaseMessages;
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState(0);
  const [received, setReceived] = useState<string | null>(null);

  function reset() {
    setOpened(false);
    setSelected(0);
    setReceived(null);
  }

  return (
    <section className="demo" id="demo" aria-labelledby="demo-title">
      <div className="demo-inner shell">
        <div className="demo-heading editorial-reveal">
          <h2 className="motion-title" id="demo-title">Try a <span className="copy-accent">tag return.</span></h2>
          <div><p>Play both sides of a return. This demo stays in your browser.</p><DemoVideo /></div>
        </div>
        <div className="demo-grid editorial-reveal" data-sent={Boolean(received)}>
          <TiltCard as="article" className="demo-card finder-sample">
            <div className="demo-card-label"><ScanLine size={18} aria-hidden="true" /><p className="eyebrow">Finder view</p></div>
            <h3>Found this {item}?</h3>
            {opened ? (
              <form onSubmit={(event) => { event.preventDefault(); setReceived(sampleMessages[selected]); }}>
                <label htmlFor="sample-message">Choose a sample message</label>
                <div className="select-field"><select disabled={received !== null} id="sample-message" value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
                  {sampleMessages.map((message, index) => <option key={message} value={index}>{message}</option>)}
                </select><ChevronDown size={16} aria-hidden="true" /></div>
                <button className="button primary" type="submit" disabled={received !== null}>{received ? "Message sent" : "Send sample message"}<Send size={16} aria-hidden="true" /></button>
              </form>
            ) : (
              <>
                <p>Imagine you’ve just scanned the tag. Let the owner know where to pick up their {item}.</p>
                <button className="button primary" type="button" onClick={() => setOpened(true)}>Open sample tag <ArrowUpRight size={18} aria-hidden="true" /></button>
              </>
            )}
          </TiltCard>
          <span className="demo-transfer" aria-hidden="true">{received ? <Check size={22} /> : <ArrowRight size={22} />}</span>
          <TiltCard as="article" className="demo-card inbox">
            <div className="demo-card-label"><Inbox size={18} aria-hidden="true" /><p className="eyebrow">Owner view</p></div>
            <h3>Private inbox</h3>
            <div aria-live="polite">
              {received ? (
                <div className="receipt">
                  <strong><Check size={17} aria-hidden="true" /> Sample message received</strong>
                  <p>{received}</p>
                </div>
              ) : <div className="empty-inbox"><LockKeyhole size={18} aria-hidden="true" /><p>{opened ? "Waiting for the finder’s message." : "Your phone number and email stay private."}</p></div>}
            </div>
          </TiltCard>
        </div>
        {opened && <button type="button" className="reset" onClick={reset}><RotateCcw size={15} aria-hidden="true" />Reset demo</button>}
      </div>
    </section>
  );
}
