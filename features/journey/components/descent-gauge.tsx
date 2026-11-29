"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

import { Strata } from "@/features/story/components/strata";
import { layerIndex, layers, type Layer } from "@/features/story/data/layers";

/** Smooths notched mouse wheels (~100px jumps) into continuous motion. */
const SPRING = { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.001 };

/**
 * Sticky strata beside the descent steps. Scroll position through the steps maps to a
 * continuous depth, so the highlight glides between layers instead of snapping.
 * Only `transform` animates, which the browser can do off the main thread.
 */
export function DescentTrack({ stepLayers, children }: { stepLayers: Layer["id"][]; children: React.ReactNode }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const targets = stepLayers.map(layerIndex);
  const [active, setActive] = useState(targets[0]);

  // 0 when the first step's top reaches mid-screen, 1 when the last step's bottom does
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ["start center", "end center"] });
  // Each step owns an equal slice; its centre maps to its layer
  const centres = targets.map((_, i) => (2 * i + 1) / (2 * targets.length));
  const depth = useTransform(scrollYProgress, centres, targets);
  const smooth = useSpring(depth, SPRING);
  const shown = reduce ? depth : smooth;
  const y = useTransform(shown, (v) => `${v * 100}%`);

  useMotionValueEvent(shown, "change", (v) => setActive(Math.round(v)));

  return (
    <div className="grid gap-16 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-16">
      <div className="hidden lg:block">
        <figure className="sticky top-28">
          <figcaption className="kicker mb-3 flex justify-between">
            <span>Depth</span>
            <span>
              layer {active + 1} of {layers.length}
            </span>
          </figcaption>
          <div className="relative isolate">
            <motion.div
              aria-hidden
              className="absolute inset-x-0 top-0 -z-10 border-l-[3px] border-accent bg-accent-soft will-change-transform"
              style={{ height: `${100 / layers.length}%`, y }}
            />
            <Strata active={active} marker className="border-b border-border" />
          </div>
        </figure>
      </div>
      <div ref={stepsRef}>{children}</div>
    </div>
  );
}
