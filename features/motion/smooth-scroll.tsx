"use client";

import { useEffect, useSyncExternalStore } from "react";
import Lenis from "lenis";

import { gsap, ScrollTrigger } from "./gsap";
import { REDUCED_QUERY } from "./tokens";
import { refreshStory, startStoryTracking } from "@/features/story/lib/story-store";

/** The live instance, kept outside React so non-React code (the scene, GSAP timelines) can reach it. */
let current: Lenis | null = null;
const listeners = new Set<() => void>();
function setCurrent(next: Lenis | null) {
  current = next;
  listeners.forEach((l) => l());
}

/** The smooth-scroll instance outside React, or null. */
export const getLenis = () => current;

/** The smooth-scroll instance, or null (reduced motion, server). */
export function useLenis() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null
  );
}

/**
 * Lenis already honours `scroll-padding-top` from globals.css (room for the sticky nav),
 * so anchors need no extra offset; adding one here doubles the gap.
 */
const NAV_OFFSET = 0;

/**
 * Lenis drives the scroll, GSAP's ticker drives Lenis, and every Lenis scroll updates
 * ScrollTrigger: one clock for smooth scroll, pinned scenes and the 3D camera.
 *
 * Reduced motion: no Lenis at all. Native scroll, native anchor jumps.
 * Touch: Lenis leaves touch scrolling native (syncTouch off), so phones keep their momentum.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    startStoryTracking();
    if (window.matchMedia(REDUCED_QUERY).matches) return;

    const instance = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      // Lenis must not fight the browser over the initial /#hash jump
      autoRaf: false,
    });
    instance.on("scroll", ScrollTrigger.update);
    instance.on("scroll", refreshStory);

    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setCurrent(instance);

    // Same-page anchors ("/#work", "#work") glide instead of jumping
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      history.pushState(null, "", url.hash);
      instance.scrollTo(target, {
        offset: NAV_OFFSET,
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        onComplete: () => {
          // Keep keyboard and screen-reader focus with the content we moved to
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener("click", onClick);

    // Back/forward between hashes on the same page
    const onPop = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      instance.scrollTo(target ?? 0, { offset: target ? NAV_OFFSET : 0, immediate: true });
    };
    window.addEventListener("popstate", onPop);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      gsap.ticker.remove(raf);
      instance.destroy();
      setCurrent(null);
    };
  }, []);

  return children;
}
