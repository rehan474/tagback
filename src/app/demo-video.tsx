"use client";

import { useId, useRef } from "react";
import { Play, X } from "lucide-react";

export function DemoVideo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const title = useId();
  return <>
    <button className="watch-demo" type="button" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      video.current?.play().catch(() => {});
    }}><i className="play-disc" aria-hidden="true"><Play size={15} fill="currentColor" /></i>Watch demo <span>0:18</span></button>
    <dialog ref={dialog} className="video-dialog" aria-labelledby={title} onClose={() => video.current?.pause()}>
      <header><strong id={title}>How TagBack works</strong>
        <button className="icon-button" aria-label="Close video" onClick={() => dialog.current?.close()}><X size={18} /></button>
      </header>
      <video ref={video} src="/tagback-demo.mp4" poster="/tagback-demo.jpg" preload="none" playsInline controls aria-label="Animated sample return, silent" />
      <details><summary>Read the walkthrough</summary>
        <p>Create a suitcase tag, print the label and attach it to your bag. A finder scans it and writes that the bag is at the front desk. The message arrives in your private inbox. The example QR in this video links to the project repository.</p>
      </details>
    </dialog>
  </>;
}
