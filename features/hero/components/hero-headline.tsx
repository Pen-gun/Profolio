"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Before and after, in one heading. As the prologue scrolls away the "before"
 * line fades back, so the present is what you carry into the story.
 */
export function HeroHeadline({ before, after }: { before: string; after: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 1], [1, 0.28]);

  return (
    <h1 ref={ref} id="hero-title" className="text-[2.6rem] leading-[1.02] font-bold sm:text-6xl lg:text-[4.75rem]">
      <motion.span className="block text-muted-foreground" style={reduce ? undefined : { opacity: fade }}>
        {before}
      </motion.span>
      <span className="block">{after}</span>
    </h1>
  );
}
