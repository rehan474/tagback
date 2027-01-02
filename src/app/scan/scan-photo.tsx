"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, SwitchCamera, X } from "lucide-react";
import { scanDestination, labelOptions } from "../../lib/tag-qr";

type Facing = "environment" | "user";

function readPixels(source: ImageBitmap | HTMLVideoElement, canvas: HTMLCanvasElement, limit: number) {
  const [w, h] = source instanceof HTMLVideoElement
    ? [source.videoWidth, source.videoHeight] : [source.width, source.height];
  const scale = Math.min(1, limit / Math.max(w, h));
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

export function ScanPhoto({ sampleOnly }: { sampleOnly: boolean }) {
  async function downloadSample() {
    try {
      const qr = await import("qrcode");
      const link = document.createElement("a");
      link.href = await qr.toDataURL(window.location.origin + "/#demo", labelOptions);
      link.download = "tagback-sample.png";
      link.click();
      setError("");
    } catch {
      setError("Couldn’t create the sample. Try again.");
    }
  }
  const photoRequest = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<Facing | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function cancelPhoto() {
      photoRequest.current++;
      setBusy(false);
    }
    window.addEventListener("pagehide", cancelPhoto);
    return () => {
      photoRequest.current++;
      window.removeEventListener("pagehide", cancelPhoto);
    };
  }, []);

  function openTag(data: string) {
    const path = scanDestination(data, window.location.origin, sampleOnly);
    if (!path) {
      setError(sampleOnly ? "This preview reads only the sample QR below." : "Choose a TagBack code created on this site.");
      return false;
    }
    window.location.assign(path);
    return true;
  }

  useEffect(() => {
    if (!facing || !video.current) return;
    const preview = video.current;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let cancelled = false;
    function stop() {
      cancelled = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      preview.srcObject = null;
    }
    function close() {
      stop();
      setFacing(null);
    }
    function onVisibility() {
      if (document.hidden) close();
    }
    function fail(reason?: unknown) {
      if (cancelled) return;
      close();
      const name = reason instanceof DOMException ? reason.name : "";
      setError(name === "NotAllowedError" ? "Camera access blocked. Allow camera access in site settings or choose a QR photo."
        : name === "NotFoundError" ? "No camera found. Choose a QR photo instead."
        : name === "NotReadableError" ? "Camera busy. Close other camera apps and try again, or choose a photo."
        : "Camera unavailable. Try again or choose a QR photo.");
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing! } }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        stream.getVideoTracks()[0].addEventListener("ended", fail, { once: true });
        preview.srcObject = stream;
        await preview.play();
        const { default: decode } = await import("jsqr");
        if (cancelled) return;
        setReady(true);
        const canvas = document.createElement("canvas");
        function scanFrame() {
          if (cancelled) return;
          try {
            if (preview.readyState >= 2) {
              const pixels = readPixels(preview, canvas, 720);
              const code = decode(pixels.data, pixels.width, pixels.height, { inversionAttempts: "dontInvert" });
              if (code && openTag(code.data)) return close();
            }
            timer = window.setTimeout(scanFrame, 220);
          } catch { fail(); }
        }
        scanFrame();
      } catch (reason) { fail(reason); }
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", close);
    void start();
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", close);
      stop();
    };
  }, [facing]);

  async function scan(file: File) {
    setFacing(null);
    setError("");
    if (file.size > 12 * 1024 * 1024) return setError("Choose an image smaller than 12 MB.");
    const request = ++photoRequest.current;
    setBusy(true);
    let image: ImageBitmap | undefined;
    try {
      image = await createImageBitmap(file);
      const { default: decode } = await import("jsqr");
      if (request !== photoRequest.current) return;
      const pixels = readPixels(image, document.createElement("canvas"), 1800);
      const code = decode(pixels.data, pixels.width, pixels.height);
      if (code) openTag(code.data);
      else setError("No QR found. Try a closer, sharper photo.");
    } catch {
      if (request === photoRequest.current) setError("Couldn’t read that image. Try a PNG or JPEG.");
    } finally {
      image?.close();
      if (request === photoRequest.current) setBusy(false);
    }
  }

  function camera(next: Facing | null) {
    setReady(false);
    setError("");
    setFacing(next);
  }

  return <div className="workspace-form scanner" aria-busy={busy}>
    {facing ? <>
      <div className="scan-window">
        <video ref={video} muted playsInline aria-label="Camera preview" />
        <div className="scan-guide" aria-hidden="true" />
      </div>
      <small role="status">{ready ? "Center the entire QR inside the frame." : "Waiting for camera access…"}</small>
      <div className="scan-controls">
        <button type="button" className="button" disabled={!ready} onClick={() => camera(facing === "environment" ? "user" : "environment")}><SwitchCamera size={18} aria-hidden="true" />Flip</button>
        <button type="button" className="button" onClick={() => camera(null)}><X size={18} aria-hidden="true" />Stop</button>
      </div>
    </> : <button type="button" className="button primary" disabled={busy} onClick={() => camera("environment")}><Camera size={19} aria-hidden="true" />Start camera</button>}
    <input hidden type="file" accept="image/png,image/jpeg,image/webp" ref={input} onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) void scan(file);
    }} />
    <button type="button" className="button scan-upload" disabled={busy} onClick={() => { camera(null); input.current?.click(); }}>
      <ImagePlus aria-hidden="true" size={20} />{busy ? "Reading code…" : "Choose QR photo"}
    </button>
    {sampleOnly && <>
      <p>Sample only. Download the QR, then choose it as a photo to open the demo. No owner is contacted.</p>
      <button type="button" className="button" onClick={downloadSample}>Download sample QR</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
