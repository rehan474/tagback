"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";

export function PrintButton({ cardId }: { cardId: string }) {
  const [failed, setFailed] = useState(false);
  function printLabel() {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.classList.add("printing-tag");
    try { window.print(); }
    finally { card.classList.remove("printing-tag"); }
  }

  async function download() {
    setFailed(false);
    try {
      const label = document.getElementById(cardId)!.querySelector(".print-label")!;
      const [logo, qr] = label.querySelectorAll("img");
      await Promise.all([logo.decode(), qr.decode()]);
      const canvas = document.createElement("canvas");
      const size = qr.naturalWidth;
      canvas.width = size + 64;
      canvas.height = size + 208;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#c9f35b";
      ctx.fillRect(0, 0, canvas.width, 12);
      const center = canvas.width / 2;
      ctx.drawImage(logo, center - 109, 34, 54, 51);
      ctx.fillStyle = "#111820";
      ctx.font = "bold 40px sans-serif";
      ctx.fillText("TagBack", center - 47, 74);
      ctx.drawImage(qr, 32, 96);
      ctx.textAlign = "center";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("Found this? Scan to contact the owner.", center, size + 133, size);
      ctx.font = "20px sans-serif";
      ctx.fillText("Local test · This computer only", center, size + 174);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "TagBack-label.png";
      link.click();
    } catch { setFailed(true); }
  }

  return <>
    <button type="button" className="button primary" onClick={download}><Download size={16} aria-hidden="true" />Save PNG</button>
    <button type="button" className="button" onClick={printLabel}><Printer size={16} aria-hidden="true" />Print label</button>
    {failed && <p role="alert">Couldn’t save the image. Try printing the label instead.</p>}
  </>;
}
