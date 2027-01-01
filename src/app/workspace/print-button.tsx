"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Printer, ImageIcon, X } from "lucide-react";

export function PrintButton({ cardId, finderUrl }: { cardId: string; finderUrl: string }) {
  const preview = useRef<HTMLDialogElement>(null);
  const [png, setPng] = useState("");
  const [checking, setChecking] = useState(false);
  useEffect(() => () => { if (png) URL.revokeObjectURL(png); }, [png]);
  const [failed, setFailed] = useState(false);
  function printLabel() {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.classList.add("printing-tag");
    try { window.print(); }
    finally { card.classList.remove("printing-tag"); }
  }

  async function showLabel() {
    setChecking(true);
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
      const { default: decode } = await import("jsqr");
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = decode(pixels.data, pixels.width, pixels.height);
      if (result?.data !== finderUrl) throw new Error("Label verification failed");
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob || !preview.current) throw new Error("Label unavailable");
      setPng(URL.createObjectURL(blob));
      preview.current.showModal();
    } catch { setFailed(true); }
    finally { setChecking(false); }
  }

  return <>
    <button type="button" className="button primary" disabled={checking} onClick={showLabel}><ImageIcon size={16} aria-hidden="true" />{checking ? "Checking QR…" : "Preview PNG"}</button>
    <button type="button" className="button" onClick={printLabel}><Printer size={16} aria-hidden="true" />Print label</button>
    <dialog ref={preview} className="label-preview" aria-label="Label preview" onClose={() => setPng("")}>
      <header><strong>Label preview</strong>
        <button type="button" aria-label="Close preview" className="icon-button" onClick={() => preview.current?.close()}><X size={18} /></button>
      </header>
      {png && <>
        <img src={png} alt="TagBack printable return label" />
        <a className="button primary" href={png} download="TagBack-label.png"><Download size={18} aria-hidden="true" />Save PNG</a>
        <p>QR verified for this tag. You can also save the image directly.</p>
      </>}
    </dialog>
    {failed && <p role="alert">Couldn’t verify the label. Refresh the page and try again.</p>}
  </>;
}
