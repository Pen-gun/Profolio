/**
 * Shared motion vocabulary. Every timeline on the site picks from these, so the
 * page moves with one hand (docs/IMMERSIVE_PLAN.md).
 */
export const ease = {
  /** Arrivals: fast start, long settle. Headings, cards, the boot split. */
  out: "expo.out",
  /** Things leaving or being pushed: masks closing, the preloader exiting. */
  inOut: "expo.inOut",
  /** Small UI feedback: cursor, magnetic buttons. */
  soft: "power3.out",
  /** The same curve as the CSS reveal, for anything mixing CSS and GSAP. */
  css: "cubic-bezier(.22,1,.36,1)",
} as const;

export const duration = {
  fast: 0.35,
  base: 0.8,
  slow: 1.3,
} as const;

/** Delay between siblings in a staggered reveal (lines, letters, list items). */
export const stagger = {
  lines: 0.08,
  chars: 0.018,
  items: 0.06,
} as const;

/** Desktop breakpoint for pinning, horizontal tracks and the cursor (matches Tailwind `lg`). */
export const DESKTOP_QUERY = "(min-width: 1024px)";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
