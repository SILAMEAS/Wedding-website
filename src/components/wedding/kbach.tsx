import { cn } from "@/lib/utils";

/*
 * Original Khmer-inspired ornaments (ក្បាច់ — kbach): flame-leaf corner
 * flourishes, a lotus (ផ្កាឈូក) and a lotus divider. Drawn with currentColor
 * so they follow the text colour (usually text-gold). Decorative only.
 */

/** Flame-leaf corner flourish, drawn for the top-left corner. Mirror it with -scale-x-100 / -scale-y-100 / rotate-180. */
export function KbachCorner({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className={cn("pointer-events-none", className)}>
      <g fill="currentColor">
        {/* main flame leaf sweeping out of the corner */}
        <path d="M6 6C26 8 44 18 52 38 44 30 34 27 24 28c8 6 12 16 10 28C28 44 18 36 8 34 12 24 10 14 6 6Z" />
        {/* leaves along the two edges */}
        <path d="M30 8c14-2 28 0 40 6-10 0-18 2-24 6-4-6-10-10-16-12Z" />
        <path d="M8 30c-2 14 0 28 6 40 0-10 2-18 6-24-6-4-10-10-12-16Z" />
        <circle cx="60" cy="26" r="2" />
        <circle cx="26" cy="60" r="2" />
        <circle cx="40" cy="40" r="1.6" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        {/* curling tendrils */}
        <path d="M52 38c6 12 2 22-6 22-6 0-8-6-4-10 3-3 7-1 6 2" />
        <path d="M70 14c8 2 12 8 8 12-3 3-7 0-5-3" />
        <path d="M14 70c2 8 8 12 12 8 3-3 0-7-3-5" />
      </g>
    </svg>
  );
}

/** Stylised lotus flower. */
export function LotusMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 34" className={cn("pointer-events-none", className)}>
      <g fill="currentColor">
        <path d="M24 2c4 8 4 18 0 26-4-8-4-18 0-26Z" />
        <path d="M24 28c-7-4-12-12-12-20 6 4 10 12 12 20Z" opacity=".85" />
        <path d="M24 28c7-4 12-12 12-20-6 4-10 12-12 20Z" opacity=".85" />
        <path d="M24 29C14 28 6 22 3 14c8 2 16 8 21 15Z" opacity=".7" />
        <path d="M24 29c10-1 18-7 21-15-8 2-16 8-21 15Z" opacity=".7" />
      </g>
      <path d="M9 31q15 4 30 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Horizontal divider: fine lines, kbach curls and a lotus in the centre. */
export function KbachDivider({ className }: { className?: string }) {
  const half = (
    <>
      <path d="M2 17H82" strokeWidth="1" />
      <path d="M82 17c6-8 16-9 20-3 2 4-2 7-5 5" strokeWidth="1.4" />
      <path d="M66 17c4-4 9-4 11 0" strokeWidth="1" />
    </>
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 240 34" className={cn("pointer-events-none", className)}>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {half}
        <g transform="translate(240 0) scale(-1 1)">{half}</g>
      </g>
      <g transform="translate(104 0) scale(0.68)">
        <g fill="currentColor">
          <path d="M24 2c4 8 4 18 0 26-4-8-4-18 0-26Z" />
          <path d="M24 28c-7-4-12-12-12-20 6 4 10 12 12 20Z" opacity=".85" />
          <path d="M24 28c7-4 12-12 12-20-6 4-10 12-12 20Z" opacity=".85" />
          <path d="M24 29C14 28 6 22 3 14c8 2 16 8 21 15Z" opacity=".7" />
          <path d="M24 29c10-1 18-7 21-15-8 2-16 8-21 15Z" opacity=".7" />
        </g>
      </g>
    </svg>
  );
}

/** Repeating gold wave-and-bead band, for use as a CSS background on dark panels. */
const BAND_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='12' viewBox='0 0 24 12'>" +
  "<path d='M0 6Q6 0 12 6T24 6' fill='none' stroke='#c6a66b' stroke-width='1.2'/>" +
  "<circle cx='12' cy='6' r='1.5' fill='#c6a66b'/><circle cx='0' cy='6' r='1' fill='#c6a66b'/><circle cx='24' cy='6' r='1' fill='#c6a66b'/></svg>";

export const kbachBandStyle = {
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(BAND_SVG)}")`,
  backgroundRepeat: "repeat-x",
  backgroundPosition: "center",
} as const;

/** Shared metallic-gold gradient for the plaque ornaments. Render once inside each ticket. */
export function GoldGradientDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="kbach-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1bd" />
          <stop offset="0.4" stopColor="#e8bb57" />
          <stop offset="0.7" stopColor="#b07a24" />
          <stop offset="1" stopColor="#f2d585" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Gold flame-leaf ornament that frames the guest-name plaque (drawn for the LEFT
 * side, tip pointing outward; mirror it with -scale-x-100 for the right side).
 */
export function PlaqueOrnament({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 80" className={cn("pointer-events-none", className)}>
      <g fill="url(#kbach-gold)" stroke="#8f621c" strokeWidth="0.8" strokeLinejoin="round">
        {/* outer flame leaf */}
        <path d="M2 40C20 31 40 17 70 15c22-1 38 9 48 25-10 16-26 26-48 25C40 63 20 49 2 40Z" />
        {/* upper and lower flame curls */}
        <path d="M64 16c-6-9 0-16 10-15-6 3-7 9-2 13 4 3 10 1 11-4 4 7-2 13-10 12" />
        <path d="M64 64c-6 9 0 16 10 15-6-3-7-9-2-13 4-3 10-1 11 4 4-7-2-13-10-12" />
        {/* small side leaves */}
        <path d="M30 31c-8-6-18-5-24 1 9-1 15 1 20 6Z" />
        <path d="M30 49c-8 6-18 5-24-1 9 1 15-1 20-6Z" />
      </g>
      {/* inner panel and lotus bud */}
      <path d="M22 40c14-9 32-17 52-16 15 1 27 7 34 16-7 9-19 15-34 16-20 1-38-7-52-16Z" fill="#fff8e6" stroke="#b9862f" strokeWidth="0.8" />
      <g fill="url(#kbach-gold)" stroke="#8f621c" strokeWidth="0.6">
        <path d="M84 40c-4-7-4-14 0-19 4 5 4 12 0 19Z" />
        <path d="M84 40c-7-2-12-7-13-14 6 2 10 7 13 14Z" />
        <path d="M84 40c7-2 12-7 13-14-6 2-10 7-13 14Z" />
        <path d="M84 40c4 7 4 14 0 19-4-5-4-12 0-19Z" opacity=".8" />
        <circle cx="52" cy="40" r="3" />
        <circle cx="40" cy="40" r="2" />
        <circle cx="30" cy="40" r="1.4" />
      </g>
    </svg>
  );
}
