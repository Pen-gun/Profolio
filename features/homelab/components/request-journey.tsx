"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";

import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/features/motion/use-media";
import { privateServices, requestPath } from "../data/request-path";

const hops = requestPath.filter((s) => s.node);
const lastHop = hops.length - 1;

/**
 * The peak of the page. Desktop: the section pins and scrolling walks one request
 * through the homelab. Phones and reduced motion: the same steps as a plain list.
 * Screen readers always get the list; the pinned scene is decoration over it.
 */
export function RequestJourney() {
  // Through useSyncExternalStore: the server and the hydrating client both start "reduced"
  // (the list), then motion-allowed visitors switch to the pinned scene. No hydration mismatch.
  const reduce = useReducedMotionPref();
  const pinned = !reduce;

  return (
    <>
      {pinned && <PinnedScene />}
      <PathList moving={pinned} />
      <ul aria-label="Kept off the public path" className={cn("mt-8 flex flex-wrap gap-2", pinned && "lg:hidden")}>
        {privateServices.map((s) => (
          <li key={s.name} className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs">
            {s.name} <span className="text-muted-foreground">· {s.via}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * The steps as a list. Phones with motion: a rail runs down the step numbers and a packet
 * travels it as you scroll, lighting each step it reaches; the one it is at turns the accent.
 * Desktop with motion keeps this list for screen readers only (the pinned scene is shown).
 */
function PathList({ moving }: { moving: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 72%", "end 52%"] });
  const progress = useSpring(scrollYProgress, SPRING);
  const railScale = useTransform(progress, [0, 1], [0, 1]);
  const dotTop = useTransform(progress, (v) => `${v * 100}%`);
  useMotionValueEvent(progress, "change", (v) => setReached(Math.min(STEPS - 1, Math.floor(v * STEPS + 0.15))));
  const lit = (i: number) => !moving || i <= reached;

  return (
    <ol
      ref={ref}
      aria-label="How a request reaches my homelab"
      className={cn("relative space-y-6", moving && "lg:sr-only")}
    >
      {moving && (
        <li aria-hidden className="pointer-events-none absolute top-1 bottom-1 left-[0.55rem] w-px bg-border lg:hidden">
          <motion.span style={{ scaleY: railScale }} className="absolute inset-0 origin-top bg-accent" />
          <motion.span
            style={{ top: dotTop }}
            className="absolute -left-[3px] size-[7px] -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
          />
        </li>
      )}
      {requestPath.map((step, i) => (
        <li
          key={step.caption}
          className={cn(
            "grid grid-cols-[2.25rem_1fr] gap-x-3 transition-[opacity,translate] duration-500",
            moving && "max-lg:pl-4",
            !lit(i) && "max-lg:translate-x-1 max-lg:opacity-35"
          )}
        >
          <span className={cn("kicker pt-0.5 transition-colors", moving && i === reached && "max-lg:text-accent")}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            {step.node && (
              <p className={cn("font-mono text-sm font-medium", step.kind === "wall" && "text-accent")}>{step.node}</p>
            )}
            <p className="mt-1 text-muted-foreground">{step.caption}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Smooths notched mouse wheels (~100px jumps) into continuous motion. */
const SPRING = { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.0005 };
const STEPS = requestPath.length;

function PinnedScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const [at, setAt] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, SPRING);

  // Continuous position along the line, in hops: reaches hop i in the middle of step i
  const pos = useTransform(progress, [0.5 / STEPS, (lastHop + 0.5) / STEPS], [0, lastHop]);
  const fill = useTransform(pos, (v) => v / lastHop);
  const dotY = useTransform(pos, (v) => `${(v / lastHop) * 100}%`);
  const dotOpacity = useTransform(progress, [(STEPS - 1) / STEPS, (STEPS - 0.5) / STEPS], [1, 0.35]);

  useMotionValueEvent(progress, "change", (p) => setPhase(Math.min(STEPS - 1, Math.max(0, Math.floor(p * STEPS)))));
  useMotionValueEvent(pos, "change", (v) => setAt(Math.min(lastHop, Math.round(v))));

  const step = requestPath[phase];
  const aside = step.kind === "aside";

  return (
    <div ref={ref} aria-hidden className="relative hidden lg:block" style={{ height: `${STEPS * 48}vh` }}>
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center">
        <div className="grid w-full grid-cols-[1fr_minmax(0,23rem)_12rem] items-center gap-12">
          {/* Caption: one hop at a time, in the narrator's voice */}
          <div className="max-w-md">
            <p className="kicker">
              hop {String(phase + 1).padStart(2, "0")} / {String(STEPS).padStart(2, "0")}
            </p>
            {/* Keyed, enter-only: a fast scroll across several hops can never leave it blank */}
            <motion.p
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="narrator mt-4 min-h-[9rem] text-[1.7rem] leading-snug"
            >
              {step.caption}
            </motion.p>
            <div className="mt-8 h-0.5 w-48 bg-border">
              <motion.div className="h-full origin-left bg-accent will-change-transform" style={{ scaleX: progress }} />
            </div>
          </div>

          {/* The path, drawn like a metro line */}
          <div className="relative h-[27rem]">
            <span className="kicker absolute -top-8 right-0">internet</span>
            <span className="absolute top-0 bottom-0 left-[0.6875rem] w-px bg-border" />
            <motion.span
              className="absolute top-0 bottom-0 left-[0.625rem] w-0.5 origin-top bg-accent will-change-transform"
              style={{ scaleY: fill }}
            />
            {hops.map((hop, i) => {
              const top = `${(i / lastHop) * 100}%`;
              const reached = i <= at;
              const current = i === at && !aside;
              if (hop.kind === "wall") {
                return (
                  <div key={hop.node} className="absolute inset-x-0" style={{ top }}>
                    <div className={cn("border-t-2 border-dashed transition-colors duration-300", current ? "border-accent" : "border-border")} />
                    <p className={cn("mt-1.5 pl-9 font-mono text-xs transition-colors duration-300", current ? "text-accent" : "text-muted-foreground")}>{hop.node}</p>
                    <span className="kicker absolute top-6 right-0">home</span>
                  </div>
                );
              }
              return (
                <div key={hop.node} className="absolute left-0 flex -translate-y-1/2 items-center gap-4" style={{ top }}>
                  <span
                    className={cn(
                      "relative z-10 size-[1.375rem] rounded-full border-2 bg-background transition-colors duration-300",
                      reached ? "border-accent" : "border-border"
                    )}
                  />
                  <span
                    className={cn(
                      "rounded-md border px-3 py-1.5 font-mono text-sm transition-colors duration-300",
                      current ? "border-accent bg-accent-soft text-accent" : reached ? "border-foreground/30 bg-surface" : "border-border text-muted-foreground"
                    )}
                  >
                    {hop.node}
                  </span>
                </div>
              );
            })}
            {/* The request itself: a full-height track moved by its own height, dot pinned to its top */}
            <motion.div className="pointer-events-none absolute inset-y-0 left-[0.6875rem] z-20 will-change-transform" style={{ y: dotY }}>
              <motion.span
                className="absolute top-0 left-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_5px_var(--accent-soft)]"
                style={{ opacity: dotOpacity }}
              />
            </motion.div>
          </div>

          {/* What stays off the path */}
          <div className={cn("border-l pl-5 transition-[opacity,border-color] duration-500", aside ? "border-accent opacity-100" : "border-border opacity-45")}>
            <p className="kicker">never on this path</p>
            <ul className="mt-3 space-y-2 font-mono text-sm">
              {privateServices.map((s) => (
                <li key={s.name}>
                  {s.name}
                  <span className="block text-xs text-muted-foreground">{s.via} only</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
