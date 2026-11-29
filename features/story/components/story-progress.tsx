"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/**
 * A hairline under the nav that fills as you read. Knowing how much is left
 * makes people more willing to finish (the goal-gradient effect).
 */
export function StoryProgressLine() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-[-1px] h-0.5 origin-left bg-accent"
      style={{ scaleX: reduce ? scrollYProgress : smooth }}
    />
  );
}

/** Where a section's top must cross for it to count as "on screen". */
const READING_LINE = 0.4;

/**
 * "You are here": shows the label of the story section under the reading line.
 * Sections opt in with `data-story="Layer 3 · Container"`.
 */
export function LayerIndicator() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      let current: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("[data-story]")) {
        if (el.getBoundingClientRect().top <= line) current = el.dataset.story ?? null;
        else break;
      }
      setLabel(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <p
      aria-hidden
      className="hidden min-w-0 truncate border-l border-border pl-3 font-mono text-xs text-muted-foreground transition-opacity duration-300 lg:block"
      style={{ opacity: label ? 1 : 0 }}
    >
      {label ?? " "}
    </p>
  );
}
