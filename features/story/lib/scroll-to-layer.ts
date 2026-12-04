"use client";

import { getLenis } from "@/features/motion/smooth-scroll";
import { REDUCED_QUERY } from "@/features/motion/tokens";
import { layers } from "../data/layers";
import { READING_LINE, refreshStory } from "./story-store";

/** Inverse of smoothstep (s = t²(3 - 2t)) on [0, 1]. */
function unsmoothstep(s: number) {
  return 0.5 - Math.sin(Math.asin(1 - 2 * s) / 3);
}

/** Read from the same markers as story-store: `[data-scene-layer]`, with `data-scene-at` on the pinned track. */
type Stop = { y: number; layer: number; el: HTMLElement | null };

/**
 * Where the story reaches layer `i`. `el` is the section that opens it, when the marker is a
 * real block on the page (a chapter card, a section, a job on phones). The pinned track's
 * panels and a layer between markers only have a y: the reading line must cross it.
 */
export function layerTarget(i: number): Stop | null {
  const scrollY = window.scrollY;
  const stops: Stop[] = [{ y: 0, layer: -1, el: null }];
  for (const el of document.querySelectorAll<HTMLElement>("[data-scene-layer]")) {
    const idx = layers.findIndex((l) => l.id === el.dataset.sceneLayer);
    if (idx < 0) continue;
    const at = el.dataset.sceneAt ? Number(el.dataset.sceneAt) : NaN;
    stops.push(
      Number.isFinite(at)
        ? { y: at, layer: idx, el: null }
        : { y: el.getBoundingClientRect().top + scrollY, layer: idx, el }
    );
  }
  stops.sort((a, b) => a.y - b.y);

  const exact = stops.find((s) => s.layer === i);
  if (exact) return exact;
  for (let k = 0; k < stops.length - 1; k++) {
    const a = stops[k];
    const b = stops[k + 1];
    if (a.layer < i && i < b.layer) {
      // Stacked jobs (phones): the job that reached the layer above it covers this one too
      if (a.el && a.layer >= 0) return { ...a, layer: i };
      // The pinned track: where the camera passes through it
      return { y: a.y + (b.y - a.y) * unsmoothstep((i - a.layer) / (b.layer - a.layer)), layer: i, el: null };
    }
  }
  return null;
}

/**
 * How far below the top of the screen a section lands (negative: past its top). A chapter card
 * lands past its top, at the moment its number turns solid, so no strip of the section before
 * it shows. Anything else lands just under the fixed nav (its real height: scroll-padding-top leaves extra air for anchors, which here
 * would show a band of the previous section).
 */
function landingOffset(el: HTMLElement) {
  if (el.hasAttribute("data-chapter-card")) {
    // Stop when the number turns solid. Pinned (desktop): that far into the pin (ChapterCard
    // measures it). Phones scroll the card through and its ink is full once the stage's
    // bottom reaches 75% of the screen (the fill's scroll trigger).
    const settle = Number(el.dataset.cardSettle);
    if (Number.isFinite(settle) && el.dataset.cardSettle) return -settle * window.innerHeight;
    const stage = el.querySelector("[data-card-stage]")?.getBoundingClientRect();
    if (!stage) return 0;
    return el.getBoundingClientRect().top - (stage.bottom - window.innerHeight * 0.75);
  }
  return document.querySelector("header")?.getBoundingClientRect().height ?? 0;
}

/** Glides the page to where the story arrives at layer `i` (instant with reduced motion). */
export function scrollToLayer(i: number) {
  const stop = layerTarget(i);
  if (!stop) return;
  // A section lands at the top of the screen, under the nav. A bare y lands just past the
  // reading line, so the story counts the layer as reached.
  const top = Math.max(0, stop.el ? stop.y - landingOffset(stop.el) : stop.y - window.innerHeight * READING_LINE + 2);
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(top, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: refreshStory });
  } else {
    const reduced = window.matchMedia(REDUCED_QUERY).matches;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
}
