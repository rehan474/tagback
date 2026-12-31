"use client";

import { Check, ChevronDown, Inbox, ScanLine } from "lucide-react";
import { useState } from "react";

const sampleMessages = [
  "I found your suitcase by baggage claim.",
  "I left your suitcase with the arrivals attendant.",
  "Your suitcase is at the reception desk.",
];

export function ScanDemo() {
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
        <div className="demo-heading">
          <h2 id="demo-title">A suitcase was left behind.</h2>
          <p>Send a sample message and see it arrive in the owner’s inbox.</p>
        </div>
        <div className="demo-grid">
          <article className="demo-card">
            <div className="demo-card-label"><ScanLine size={18} aria-hidden="true" /><p className="eyebrow">Finder view</p></div>
            <h3>Found this suitcase?</h3>
            {opened ? (
              <form onSubmit={(event) => { event.preventDefault(); setReceived(sampleMessages[selected]); }}>
                <label htmlFor="sample-message">Choose a sample message</label>
                <div className="select-field"><select id="sample-message" value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
                  {sampleMessages.map((message, index) => <option key={message} value={index}>{message}</option>)}
                </select><ChevronDown size={16} aria-hidden="true" /></div>
                <button className="button primary" type="submit" disabled={received !== null}>Send sample message</button>
              </form>
            ) : (
              <>
                <p>Open the sample tag to see what a finder would see after a scan.</p>
                <button className="button primary" type="button" onClick={() => setOpened(true)}>Open sample tag <span aria-hidden="true">↗</span></button>
              </>
            )}
          </article>
          <article className="demo-card inbox">
            <div className="demo-card-label"><Inbox size={18} aria-hidden="true" /><p className="eyebrow">Owner view</p></div>
            <h3>Private inbox</h3>
            <div aria-live="polite">
              {received ? (
                <div className="receipt">
                  <strong><Check size={17} aria-hidden="true" /> Sample message received</strong>
                  <p>{received}</p>
                </div>
              ) : <p>Messages about your suitcase appear here.</p>}
            </div>
          </article>
        </div>
        {opened && <button type="button" className="reset" onClick={reset}>Reset demo</button>}
      </div>
    </section>
  );
}
