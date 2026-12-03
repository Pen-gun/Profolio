"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { gsap } from "../gsap";
import { ease } from "../tokens";
import { useFinePointer, useReducedMotionPref } from "../use-media";

/**
 * Pulls one element toward the pointer while it hovers, then lets it spring back.
 * The wrapper stays put and is what gets measured; only the child moves, so the
 * pull never feeds back into its own hit area. Works with `asChild` buttons and
 * links, keeps their focus outline, and does nothing on touch or reduced motion.
 */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: React.ReactNode;
  /** Fraction of the pointer's distance from the centre the child travels (0 to 1). */
  strength?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const el = wrap.current;
    const child = el?.firstElementChild as HTMLElement | null;
    if (!fine || reduced || !el || !child) return;

    type QuickTo = ReturnType<typeof gsap.quickTo>;
    let xTo: QuickTo | null = null;
    let yTo: QuickTo | null = null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!xTo || !yTo) {
        // Fresh tweens per hover: the spring-back below may have replaced the last ones
        gsap.killTweensOf(child);
        xTo = gsap.quickTo(child, "x", { duration: 0.5, ease: ease.soft });
        yTo = gsap.quickTo(child, "y", { duration: 0.5, ease: ease.soft });
      }
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const onLeave = () => {
      xTo = yTo = null;
      gsap.to(child, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: true });
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(child);
      gsap.set(child, { clearProps: "transform" });
    };
  }, [fine, reduced, strength]);

  return (
    <span ref={wrap} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
