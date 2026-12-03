"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * The one place GSAP plugins are registered. Import gsap, ScrollTrigger and SplitText
 * from here, never from "gsap" directly, so registration always happens first.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // No automatic refresh on "load": a full refresh scrolls to the top to measure, then back to
  // the position it cached at the last scroll event. An anchor jump made at load has not fired
  // that event yet, so the page was put back at the top. Pins refresh themselves when created
  // (after load, see pin-settle.ts), and resizes still refresh everything.
  ScrollTrigger.config({ autoRefreshEvents: "visibilitychange,DOMContentLoaded,resize" });
}

export { gsap, ScrollTrigger, SplitText };
