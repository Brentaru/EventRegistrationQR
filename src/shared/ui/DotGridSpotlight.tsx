"use client";

import { useEffect } from "react";

/**
 * Makes the page's dot grid react to the mouse: dots near the cursor light up in the brand
 * orange (the body::after layer in globals.css). It only passes the cursor position to CSS.
 * Off on touch screens and when the visitor asks for reduced motion; the grid then stays still.
 */
export function DotGridSpotlight() {
  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || calm) return;

    const body = document.body;
    let frame = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      body.style.setProperty("--dot-x", `${x}px`);
      body.style.setProperty("--dot-y", `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.pageX;
      y = e.pageY;
      body.dataset.dotSpotlight = "on";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      delete body.dataset.dotSpotlight;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      onLeave();
    };
  }, []);

  return null;
}
