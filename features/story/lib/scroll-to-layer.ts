"use client";

import { getLenis } from "@/features/motion/smooth-scroll";
import { REDUCED_QUERY } from "@/features/motion/tokens";
import { layers } from "../data/layers";

/**
 * The block that covers layer `i`: the first one marked with it (`data-scene-layer`), or with the
 * next layer down when none is (the API work was in the same job as the first containers).
 */
function layerTarget(i: number) {
  for (let k = i; k < layers.length; k++) {
    const el = document.querySelector<HTMLElement>(`[data-scene-layer="${layers[k].id}"]`);
    if (el) return el;
  }
  return null;
}

/** Glides the page to the block for layer `i`, just under the fixed nav (instant with reduced motion). */
export function scrollToLayer(i: number) {
  const el = layerTarget(i);
  if (!el) return;
  // The nav's real height: scroll-padding-top leaves extra air for anchors
  const nav = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - nav);
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(top, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else {
    const reduced = window.matchMedia(REDUCED_QUERY).matches;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
}
