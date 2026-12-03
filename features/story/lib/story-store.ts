"use client";

import { useSyncExternalStore } from "react";

import { layers, type Layer } from "../data/layers";

/**
 * Where the reader is in the story, as numbers the 3D scene and UI can follow.
 *
 * Sections mark the layer they belong to with `data-scene-layer="<layer id>"`.
 * A marker is placed at its document position, unless it also carries `data-scene-at="<px>"`:
 * then that document y wins. Pinned horizontal tracks use this (see features/journey), because
 * their markers sit side by side on one row and their real position says nothing about when
 * the reader reaches them.
 * `depth` is continuous: -1 in the prologue, 0 at the Screen layer, 6 at Cluster,
 * interpolated between markers by scroll position so the camera glides instead of snapping.
 *
 * The render loop reads `getStory()` every frame (no React). Components that only need
 * the whole-number layer use `useStoryLayer()`.
 */
export type StoryState = {
  /** Continuous position in layers, -1 (above the stack) to layers.length - 1 */
  depth: number;
  /** Nearest whole layer index, -1 in the prologue */
  layer: number;
  /** Whole page scroll, 0 to 1 */
  progress: number;
  /** Signed scroll velocity in px per frame, smoothed. Used for motion blur and particle speed. */
  velocity: number;
};

/** The line on screen a marker must cross to count as "reached" (fraction of viewport height). */
export const READING_LINE = 0.45;

const PROLOGUE = -1;
let state: StoryState = { depth: PROLOGUE, layer: PROLOGUE, progress: 0, velocity: 0 };
const listeners = new Set<() => void>();

function layerIdx(id: string | undefined) {
  return layers.findIndex((l) => l.id === (id as Layer["id"]));
}

function measure(prevScroll: number): StoryState {
  const scrollY = window.scrollY;
  const line = scrollY + window.innerHeight * READING_LINE;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  // Stops along the page: [document y, layer index]. The prologue starts at y=0.
  const stops: [number, number][] = [[0, PROLOGUE]];
  for (const el of document.querySelectorAll<HTMLElement>("[data-scene-layer]")) {
    const i = layerIdx(el.dataset.sceneLayer);
    if (i < 0) continue;
    const at = el.dataset.sceneAt ? Number(el.dataset.sceneAt) : NaN;
    stops.push([Number.isFinite(at) ? at : el.getBoundingClientRect().top + scrollY, i]);
  }
  stops.sort((a, b) => a[0] - b[0]);

  let depth = stops[stops.length - 1][1];
  for (let k = 0; k < stops.length - 1; k++) {
    const [y0, d0] = stops[k];
    const [y1, d1] = stops[k + 1];
    if (line < y1) {
      const t = line <= y0 ? 0 : (line - y0) / Math.max(1, y1 - y0);
      // Ease each leg so the camera dwells on a layer, then moves: smoothstep
      const s = t * t * (3 - 2 * t);
      depth = d0 + (d1 - d0) * s;
      break;
    }
  }

  const rawVelocity = scrollY - prevScroll;
  return {
    depth,
    layer: Math.round(depth),
    progress: Math.min(1, Math.max(0, scrollY / max)),
    velocity: state.velocity * 0.8 + rawVelocity * 0.2,
  };
}

let lastScroll = 0;
let frame = 0;
let started = false;

function tick() {
  frame = 0;
  const next = measure(lastScroll);
  lastScroll = window.scrollY;
  const layerChanged = next.layer !== state.layer;
  state = next;
  if (layerChanged) listeners.forEach((l) => l());
}

function schedule() {
  if (!frame) frame = window.requestAnimationFrame(tick);
}

/** Starts listening once, on the first subscriber. Safe to call repeatedly. */
export function startStoryTracking() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastScroll = window.scrollY;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  // Layout shifts (fonts, images, pinned spacers) move the markers without a scroll
  new ResizeObserver(schedule).observe(document.body);
  tick();
}

/** For render loops: the latest state, no subscription. */
export function getStory(): StoryState {
  return state;
}

/** Re-measure now, e.g. after a pinned section is created and the page grows. */
export function refreshStory() {
  if (typeof window !== "undefined") schedule();
}

function subscribe(cb: () => void) {
  startStoryTracking();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** The whole-number layer index under the reading line (-1 in the prologue). Re-renders only when it changes. */
export function useStoryLayer() {
  return useSyncExternalStore(
    subscribe,
    () => state.layer,
    () => PROLOGUE
  );
}
