"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

import { useReducedMotionPref } from "@/features/motion/use-media";
import { cn } from "@/lib/utils";

import { Strata } from "@/features/story/components/strata";
import { layerIndex, layers, type Layer } from "@/features/story/data/layers";

/** Smooths notched mouse wheels (~100px jumps) into continuous motion. */
const SPRING = { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.001 };

/**
 * The vertical sequence (tablets and desktop with reduced motion): sticky strata beside
 * the steps. Scroll position through the steps maps to a continuous depth, so the
 * highlight glides between layers instead of snapping. Phones hide the strata.
 */
export function ListGauge({ stepLayers, children }: { stepLayers: Layer["id"][]; children: React.ReactNode }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  // Not motion's useReducedMotion: its first client answer differs from the server's (hydration error)
  const reduce = useReducedMotionPref();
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
      <div ref={stepsRef}>
        <DepthStrip active={active} depth={shown} />
        {children}
      </div>
    </div>
  );
}

/**
 * Phones and tablets: the rail beside the steps doesn't fit, so the stack lies on its side
 * in a strip that sticks under the nav while the jobs scroll past. The accent block glides
 * from Screen to Server with the same depth the desktop rail uses, so going down the page
 * still reads as going down the stack. Decorative: each step names its layer in text.
 */
function DepthStrip({ active, depth }: { active: number; depth: MotionValue<number> }) {
  const layer = layers[active];
  return (
    <div
      aria-hidden
      data-depth-strip
      className="sticky top-16 z-20 -mx-4 mb-12 border-b border-border bg-background/90 px-4 pt-3 pb-3.5 backdrop-blur-md short:hidden sm:-mx-6 sm:px-6 lg:hidden"
    >
      <div className="flex items-baseline justify-between gap-4 font-mono text-xs">
        <span className="text-muted-foreground">depth</span>
        <span className="truncate">
          <span className="text-foreground tabular-nums">
            layer {pad(active + 1)} / {pad(layers.length)}
          </span>
          <span className="text-muted-foreground"> · </span>
          <span className="text-accent">{layer.name}</span>
        </span>
      </div>
      <div className="relative mt-2.5 grid grid-cols-7 gap-1">
        {layers.map((l, i) => (
          <span
            key={l.id}
            className={cn(
              "block h-1.5 transition-colors duration-500",
              !l.reached ? "border border-dashed border-queued" : i < active ? "bg-foreground/75" : "bg-border"
            )}
          />
        ))}
        {/* One segment wide; slides a segment plus a gap per layer */}
        <motion.span
          className="absolute inset-y-0 left-0 w-[calc((100%-1.5rem)/7)] translate-x-[calc(var(--depth)*(100%+0.25rem))] bg-accent will-change-transform"
          style={{ "--depth": depth } as unknown as React.CSSProperties}
        />
      </div>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

type TrackGaugeProps = {
  /** Whole layer index the track is on, for text and `aria-current` */
  active: number;
  /** Which job (0-based) is in front, and how many there are */
  job: number;
  jobs: number;
  /** The sliding highlight band. The track moves it every frame, outside React. */
  bandRef: React.Ref<HTMLDivElement>;
  /** A hairline that fills with the track's progress */
  progressRef: React.Ref<HTMLDivElement>;
};

/**
 * The strata rail pinned beside the horizontal track. The band glides from Screen to
 * Server as the jobs slide past, so moving sideways still reads as going down.
 * Tools are hidden: the rail is narrow and the panels carry the detail.
 */
export function TrackGauge({ active, job, jobs, bandRef, progressRef }: TrackGaugeProps) {
  return (
    <figure className="flex h-full flex-col justify-center">
      <figcaption className="kicker mb-3 flex justify-between gap-4">
        <span>Depth</span>
        <span>
          layer {active + 1} of {layers.length}
        </span>
      </figcaption>
      <div className="relative isolate [&_li>span:last-child]:hidden">
        <div
          ref={bandRef}
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 border-l-[3px] border-accent bg-accent-soft will-change-transform"
          style={{ height: `${100 / layers.length}%` }}
        />
        <Strata active={active} marker className="border-b border-border" />
      </div>
      <div aria-hidden className="mt-8 font-mono text-xs text-muted-foreground">
        <div className="flex items-baseline justify-between">
          <span>job</span>
          <span>
            <span className="text-2xl text-foreground tabular-nums">{String(job + 1).padStart(2, "0")}</span> / {String(jobs).padStart(2, "0")}
          </span>
        </div>
        <div className="mt-3 h-px bg-border">
          <div ref={progressRef} className="h-px origin-left scale-x-0 bg-foreground will-change-transform" />
        </div>
      </div>
    </figure>
  );
}
