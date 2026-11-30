// The QuickCheck mark and wordmark, used in the site header and on the staff sign-in page.
// The mark: three QR finder squares with the orange check sweeping through, as in the logo.

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="var(--color-ink)" strokeWidth="3">
        <rect x="3.5" y="3.5" width="11" height="11" rx="1.5" />
        <rect x="25.5" y="3.5" width="11" height="11" rx="1.5" />
        <rect x="3.5" y="25.5" width="11" height="11" rx="1.5" />
      </g>
      <g fill="var(--color-ink)">
        <rect x="7" y="7" width="4" height="4" rx="0.5" />
        <rect x="29" y="7" width="4" height="4" rx="0.5" />
        <rect x="7" y="29" width="4" height="4" rx="0.5" />
        <rect x="19" y="4" width="3" height="3" />
        <rect x="19" y="11" width="3" height="3" />
        <rect x="4" y="19" width="3" height="3" />
        <rect x="11" y="19" width="3" height="3" />
      </g>
      <path
        d="M15.5 25.5 L22.5 32.5 L38 15"
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 25.5 L22.5 32.5 L38 15"
        fill="none"
        stroke="var(--color-accent-500)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-tight ${className}`}>
      <span className="text-brand-600">Quick</span>
      <span className="text-accent-700">Check</span>
    </span>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className={size === "lg" ? "h-11 w-11" : "h-8 w-8"} />
      <Wordmark className={size === "lg" ? "text-3xl" : "text-xl"} />
    </span>
  );
}
