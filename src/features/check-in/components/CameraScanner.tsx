"use client";

import { useEffect, useRef, useState } from "react";
import type { IScannerControls } from "@zxing/browser";

type Props = {
  /** Called every time a QR code is in view, with its text. The caller decides what to act on. */
  onScan: (text: string) => void;
  /** True while a result is showing (only changes the hint under the preview). */
  paused: boolean;
};

type CameraError = "insecure" | "blocked" | "no_camera" | "busy" | "other";

const ERROR_TEXT: Record<CameraError, string> = {
  insecure: "The camera only works on a secure (https://) page. Type the code below instead.",
  blocked: "Camera access is blocked. Allow the camera in your browser's site settings, or type the code below.",
  no_camera: "No camera was found on this device. Type the code below instead.",
  busy: "The camera is being used by another app. Close it and try again, or type the code below.",
  other: "The camera couldn't start. Type the code below instead.",
};

function toCameraError(err: unknown): CameraError {
  const name = err instanceof DOMException || err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "blocked";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "no_camera";
  if (name === "NotReadableError" || name === "AbortError") return "busy";
  return "other";
}

/**
 * Live camera preview that reads ticket QR codes. The scanner library is loaded only when the
 * camera is turned on, so the check-in page stays light for people who type codes.
 */
export function CameraScanner({ onScan, paused }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<CameraError | null>(null);
  const [starting, setStarting] = useState(true);

  // The scan callback lives in a ref, so a new result never restarts the camera.
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  });

  useEffect(() => {
    let controls: IScannerControls | null = null;
    let cancelled = false;
    // Each start gets its own <video>. React may start, stop and restart this effect quickly
    // (it does in development); a slow, already-cancelled start then only stops its own video
    // and can never cut the stream of the camera that is actually showing.
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("aria-label", "Camera preview");
    video.className = "h-full w-full object-cover";
    boxRef.current?.prepend(video);

    async function start() {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setError("insecure");
        setStarting(false);
        return;
      }
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 150 });
        const c = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } }, audio: false },
          video,
          (result) => {
            if (!result) return;
            const text = result.getText().trim();
            // Ticket codes are short; ignore anything that clearly isn't one (a URL, a menu QR).
            if (text.length > 0 && text.length <= 40) onScanRef.current(text);
          },
        );
        if (cancelled) c.stop();
        else controls = c;
      } catch (err) {
        if (!cancelled) setError(toCameraError(err));
      } finally {
        if (!cancelled) setStarting(false);
      }
    }

    start();
    return () => {
      cancelled = true;
      controls?.stop();
      video.remove();
    };
  }, []);

  if (error) {
    return (
      <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-950">
        {ERROR_TEXT[error]}
      </p>
    );
  }

  return (
    <div ref={boxRef} className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-ink">
      {/* The camera's <video> is added here by the effect above. */}
      {/* Aim box in the brand orange */}
      <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-accent-500/90" aria-hidden="true" />
      <p
        className="absolute inset-x-3 bottom-3 rounded-lg bg-ink/75 px-3 py-1.5 text-center text-sm font-semibold text-white"
        aria-live="polite"
      >
        {starting ? "Starting camera…" : paused ? "Got it. Ready for the next scan in a moment…" : "Point the camera at the ticket QR code"}
      </p>
    </div>
  );
}
