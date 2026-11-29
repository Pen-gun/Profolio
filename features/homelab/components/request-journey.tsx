"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";

import { cn } from "@/lib/utils";
import { privateServices, requestPath } from "../data/request-path";

const hops = requestPath.filter((s) => s.node);
const lastHop = hops.length - 1;

/**
 * The peak of the page. Desktop: the section pins and scrolling walks one request
 * through the homelab. Phones and reduced motion: the same steps as a plain list.
 * Screen readers always get the list; the pinned scene is decoration over it.
 */
export function RequestJourney() {
  const reduce = useReducedMotion();
  const pinned = !reduce;

  return (
    <>
      {pinned && <PinnedScene />}
      <ol aria-label="How a request reaches my homelab" className={cn("space-y-6", pinned && "lg:sr-only")}>
        {requestPath.map((step, i) => (
          <li key={step.caption} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
            <span className="kicker pt-0.5">{String(i + 1).padStart(2, "0")}</span>
            <div>
              {step.node && (
                <p className={cn("font-mono text-sm font-medium", step.kind === "wall" && "text-accent")}>{step.node}</p>
              )}
              <p className="mt-1 text-muted-foreground">{step.caption}</p>
            </div>
          </li>
        ))}
      </ol>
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

function PinnedScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setPhase(Math.min(requestPath.length - 1, Math.max(0, Math.floor(p * requestPath.length))));
  });

  const step = requestPath[phase];
  const at = Math.min(phase, lastHop);
  const aside = step.kind === "aside";

  return (
    <div ref={ref} aria-hidden className="relative hidden lg:block" style={{ height: `${requestPath.length * 48}vh` }}>
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center">
        <div className="grid w-full grid-cols-[1fr_minmax(0,23rem)_12rem] items-center gap-12">
          {/* Caption: one hop at a time, in the narrator's voice */}
          <div className="max-w-md">
            <p className="kicker">
              hop {String(phase + 1).padStart(2, "0")} / {String(requestPath.length).padStart(2, "0")}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={phase}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="narrator mt-4 text-[1.7rem] leading-snug"
              >
                {step.caption}
              </motion.p>
            </AnimatePresence>
            <div className="mt-8 flex gap-1.5">
              {requestPath.map((s, i) => (
                <span key={s.caption} className={cn("h-0.5 w-6 transition-colors duration-300", i <= phase ? "bg-accent" : "bg-border")} />
              ))}
            </div>
          </div>

          {/* The path, drawn like a metro line */}
          <div className="relative h-[27rem]">
            <span className="kicker absolute -top-8 right-0">internet</span>
            <span className="absolute top-0 bottom-0 left-[0.6875rem] w-px bg-border" />
            <motion.span
              className="absolute left-[0.6875rem] w-px origin-top bg-accent"
              style={{ top: 0 }}
              animate={{ height: `${(at / lastHop) * 100}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
            />
            {hops.map((hop, i) => {
              const top = `${(i / lastHop) * 100}%`;
              const reached = i <= at;
              const current = i === at && !aside;
              if (hop.kind === "wall") {
                return (
                  <div key={hop.node} className="absolute inset-x-0 -translate-y-1/2" style={{ top }}>
                    <div className={cn("border-t-2 border-dashed transition-colors duration-300", current ? "border-accent" : "border-border")} />
                    <p className={cn("mt-1.5 pl-9 font-mono text-xs transition-colors", current ? "text-accent" : "text-muted-foreground")}>{hop.node}</p>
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
            {/* The request itself */}
            <motion.span
              className="absolute left-[0.6875rem] z-20 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_5px_var(--accent-soft)]"
              animate={{ top: `${(at / lastHop) * 100}%`, opacity: aside ? 0.35 : 1 }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
            />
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
