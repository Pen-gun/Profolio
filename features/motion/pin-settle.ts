"use client";

import { ScrollTrigger } from "./gsap";
import { getLenis } from "./smooth-scroll";

/**
 * Helpers for pins created after hydration (DescentTrack, AuditDiff). Pins in this codebase
 * also reserve their scroll room in CSS from the first paint, so creating them never moves
 * anything below; what's left is timing.
 */

/** A scroll is "settled" after this long without a scroll event. */
const QUIET_MS = 150;
/** Never hold a pin back longer than this after load, even if the page keeps scrolling. */
const MAX_WAIT_MS = 2000;

/**
 * Runs `setup` once the page has loaded and any scroll in progress has settled (an anchor's
 * smooth jump, say), on an animation frame. Returns a cleanup that cancels a pending setup or
 * undoes a finished one.
 *
 * Why wait: creating a trigger refreshes it, and a refresh scrolls to the top to measure, then
 * back to where ScrollTrigger last saw the page. Done mid-way through the browser's smooth jump
 * to `/#audit`, that cancels the jump and leaves the visitor halfway down the page.
 */
export function afterLoad(setup: () => () => void) {
  let undo: (() => void) | null = null;
  let frame = 0;
  let lastScroll = 0;
  let loadedAt = 0;

  const onScroll = () => (lastScroll = performance.now());
  window.addEventListener("scroll", onScroll, { passive: true });

  const poll = () => {
    const now = performance.now();
    if (now - lastScroll < QUIET_MS && now - loadedAt < MAX_WAIT_MS) {
      frame = window.requestAnimationFrame(poll);
      return;
    }
    frame = 0;
    window.removeEventListener("scroll", onScroll);
    // ScrollTrigger caches the scroll position per scroll event; make sure it has the real one
    ScrollTrigger.getScrollFunc(window)(window.scrollY);
    undo = setup();
  };
  const start = () => {
    loadedAt = performance.now();
    frame = window.requestAnimationFrame(poll);
  };

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });

  return () => {
    window.removeEventListener("load", start);
    window.removeEventListener("scroll", onScroll);
    if (frame) window.cancelAnimationFrame(frame);
    undo?.();
  };
}

/**
 * Lenis caches the page height and clamps every scroll to it. Pins change the height without
 * always tripping its observer, so an anchor below a pin could stop short at the old bottom of
 * the page. Re-measures Lenis now and on every ScrollTrigger refresh. Returns a cleanup.
 */
export function syncLenisOnRefresh() {
  const resize = () => getLenis()?.resize();
  ScrollTrigger.addEventListener("refresh", resize);
  resize();
  return () => ScrollTrigger.removeEventListener("refresh", resize);
}
