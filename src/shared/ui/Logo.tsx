import Image from "next/image";
import wordmark from "../../../public/brand/quickcheck-wordmark.png";
import mark from "../../../public/brand/quickcheck-mark.png";

// The QuickCheck logo, cut from the original artwork (transparent PNGs in public/brand).
// Use it on light backgrounds only: the dark QR strokes disappear on dark ones.

/** "QuickCheck" in the logo's own lettering. `height` in pixels; width follows. */
export function Wordmark({ height = 26, priority = false }: { height?: number; priority?: boolean }) {
  return (
    <Image
      src={wordmark}
      alt="QuickCheck"
      height={height}
      style={{ width: "auto", height }}
      priority={priority}
    />
  );
}

/** The QR-and-check mark on its own. */
export function LogoMark({ height = 40 }: { height?: number }) {
  return <Image src={mark} alt="" aria-hidden="true" height={height} style={{ width: "auto", height }} />;
}
