"use client";

import { ScrollTrigger } from "./gsap";
import { getLenis } from "./smooth-scroll";
import { refreshStory } from "@/features/story/lib/story-store";

/**
 * One ScrollTrigger refresh for everything that adds scroll length (pinned chapter
 * cards), batched to the next frame and repeated once the fonts have settled.
 *
 * Pin spacers make the page taller after the browser has already jumped to a
 * `/#hash`, which would leave a deep link short of its section. So each refresh
 * puts the hash target back at the top, unless the reader has moved since we last
 * placed it; and a smooth anchor glide that is still under way is re-aimed at the
 * target's new position.
 */
let frame = 0;
let fontsHooked = false;
/** Scroll position we last left the page at, or null before the first refresh */
let placedAt: number | null = null;
let readerMoved = false;

function hashTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return id ? document.getElementById(id) : null;
}

function run() {
  frame = 0;
  const lenis = getLenis();
  const gliding = !!lenis && lenis.isScrolling === "smooth";
  if (placedAt !== null && !gliding && Math.abs(window.scrollY - placedAt) > 4) readerMoved = true;

  ScrollTrigger.refresh();
  // Lenis caches the scroll limit; without this a glide stops short of the new page end
  lenis?.resize();

  const target = hashTarget();
  if (target && gliding) {
    lenis.scrollTo(target, { duration: 0.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else if (target && !readerMoved) {
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  placedAt = window.scrollY;
  refreshStory();
}

export function scheduleScrollRefresh() {
  if (typeof window === "undefined") return;
  if (!frame) frame = window.requestAnimationFrame(run);
  if (!fontsHooked) {
    fontsHooked = true;
    document.fonts?.ready.then(() => {
      if (!frame) frame = window.requestAnimationFrame(run);
    });
  }
}

/**
 * Runs `setup` once the page has loaded (on the next frame if it already has) and returns a
 * cleanup that cancels it or undoes it.
 *
 * For triggers created from a client-only branch (desktop with motion), which can mount
 * before the load event. ScrollTrigger holds back refreshing triggers created before load;
 * a trigger made in that window refreshes the held-back ones from inside its own refresh,
 * and that nested pass can crash ("reading 'end'") and take the page down with it.
 * After load, every earlier trigger has been measured and creation is a plain refresh.
 */
export function whenLoaded(setup: () => () => void) {
  let undo: (() => void) | null = null;
  let frame = 0;
  const run = () => {
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      // Creating a trigger refreshes it: ScrollTrigger scrolls to the top to measure, then back
      // to the position it cached at its last scroll event. A scroll made since (scrollIntoView,
      // an anchor) may not have fired that event yet; write the real position into the cache
      // so the page isn't put back. A hash deep link is re-aimed by the refresh scheduled after.
      ScrollTrigger.getScrollFunc(window)(window.scrollY);
      undo = setup();
    });
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    window.removeEventListener("load", run);
    if (frame) window.cancelAnimationFrame(frame);
    undo?.();
  };
}
