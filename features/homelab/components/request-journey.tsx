"use client";

import { useEffect, useRef, useState } from "react";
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
      <ul aria-label="Kept off the public path" className={cn("mt-3 ml-9 max-w-xs divide-y divide-border border-y border-border", pinned && "lg:hidden")}>
        {privateServices.map((s) => (
          <li key={s.name} className="flex items-baseline justify-between gap-4 py-2 font-mono text-sm">
            {s.name} <span className="font-sans text-muted-foreground">{s.via} only</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * The steps as a list, on the same line of stops the desktop scene draws. Phones with motion:
 * the line fills down to the stop you have scrolled to. The text is never dimmed, only the
 * line changes. The closing step isn't a hop, so the line ends above it.
 * Desktop with motion keeps this list for screen readers only (the pinned scene is shown).
 */
function PathList({ moving }: { moving: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const list = ref.current;
    if (!moving || !list) return;
    const steps = Array.from(list.children);
    const above = new Set<number>();
    // A step counts once its top is above 60% of the screen, and stays counted after it scrolls off
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = steps.indexOf(e.target);
          if (e.isIntersecting) above.add(i);
          else above.delete(i);
        }
        setReached(Math.max(-1, ...above));
      },
      { rootMargin: "100000px 0px -40% 0px" }
    );
    steps.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [moving]);

  return (
    <ol ref={ref} aria-label="How a request reaches my homelab" className={cn("max-w-2xl", moving && "lg:sr-only")}>
      {requestPath.map((step, i) => {
        const at = moving ? Math.min(reached, lastHop) : -1;
        return (
          <li key={step.caption} className="relative pb-7 pl-9 last:pb-0">
            {step.node && i < lastHop && (
              <span aria-hidden className="absolute top-[0.8rem] -bottom-[0.8rem] left-[0.4375rem] w-0.5 bg-border">
                <span className={cn("block h-full origin-top bg-accent transition-transform duration-500", i < at ? "scale-y-100" : "scale-y-0")} />
              </span>
            )}
            {step.node && (
              <span
                aria-hidden
                className={cn(
                  "absolute z-10 transition-colors duration-300",
                  step.kind === "wall"
                    ? "top-[0.6875rem] -left-0.5 w-5 border-t-4 border-double bg-background"
                    : "top-[0.3rem] left-0 size-4 rounded-full border-2 bg-background",
                  i <= at ? "border-accent" : "border-muted-foreground",
                  i === at && step.kind !== "wall" && "bg-accent"
                )}
              />
            )}
            {step.node && <p className="font-mono text-[0.9375rem] font-medium">{step.node}</p>}
            <p className={cn("text-muted-foreground", step.node && "mt-1")}>{step.caption}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Smooths notched mouse wheels (~100px jumps) into continuous motion. */
const SPRING = { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.0005 };
const STEPS = requestPath.length;

/** Scroll given to each step while the scene is pinned: about two notches of a mouse wheel. */
const STEP_VH = 22;

/**
 * The scene is as tall as its diagram, not the screen, so it follows straight on from the text
 * above and pins in the middle of the screen. `ref` is a track reaching from the top of the screen
 * at the moment it pins to the bottom of the screen when it lets go.
 */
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
    <div
      aria-hidden
      className="relative hidden [--pin-top:max(4.5rem,calc(50svh-13.5rem))] lg:block"
      style={{ height: `calc(31rem + ${STEPS * STEP_VH}vh)` }}
    >
      <div ref={ref} className="pointer-events-none absolute inset-x-0 top-[calc(-1*var(--pin-top))] bottom-[calc(31rem+var(--pin-top)-100svh)]" />
      <div className="sticky top-(--pin-top) flex h-[31rem] items-center">
        <div className="grid w-full grid-cols-[1fr_minmax(0,23rem)_12rem] items-center gap-12">
          {/* Caption: one hop at a time */}
          <div className="max-w-md">
            {/* Keyed, enter-only: a fast scroll across several hops can never leave it blank */}
            <motion.p
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="min-h-[9rem] text-2xl leading-snug"
            >
              {step.caption}
            </motion.p>
            <div className="mt-8 h-0.5 w-48 bg-border">
              <motion.div className="h-full origin-left bg-accent will-change-transform" style={{ scaleX: progress }} />
            </div>
          </div>

          {/* The path, drawn like a metro line */}
          <div className="relative h-[27rem]">
            <span className="absolute text-sm text-muted-foreground -top-8 right-0">internet</span>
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
                    <span className="absolute text-sm text-muted-foreground top-6 right-0">home</span>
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
            <p className="text-sm text-muted-foreground">Not reachable this way</p>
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
