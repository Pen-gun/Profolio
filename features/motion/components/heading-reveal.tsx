"use client";

import { useEffect, useRef } from "react";

import { gsap, SplitText } from "../gsap";
import { duration, ease, stagger } from "../tokens";

const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * The opener of every section: the h2's lines rise out of masks one after another,
 * the mono kicker types itself out, the intro settles in last. Once, as it enters.
 *
 * Server HTML and reduced motion show the heading as is; hidden states only exist
 * once this runs. SplitText keeps the h2's accessible name (`aria: "auto"`) and
 * re-splits on resize and font load so the lines are always the real lines.
 * If the trigger is skipped (a deep link that lands past it), the heading still
 * plays as soon as it is on screen.
 */
export function HeadingReveal({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    const h2 = header?.querySelector("h2");
    if (!header || !h2) return;
    const kicker = header.querySelector<HTMLElement>("[data-heading-kicker]");
    const intro = header.querySelector<HTMLElement>("[data-heading-intro]");
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      let current: gsap.core.Timeline | null = null;

      const split = SplitText.create(h2, {
        type: "lines",
        mask: "lines",
        linesClass: "heading-line",
        aria: "auto",
        autoSplit: true,
        onSplit(self) {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: header, start: "top 80%", once: true },
          });
          tl.from(self.lines, { yPercent: 115, duration: duration.slow, ease: ease.out, stagger: stagger.lines * 1.5 }, 0);
          if (kicker) {
            const steps = Math.max(8, Math.min(48, kicker.textContent?.length ?? 24));
            tl.fromTo(
              kicker,
              { clipPath: "inset(-10% 100% -10% 0%)" },
              { clipPath: "inset(-10% 0% -10% 0%)", duration: steps * 0.022, ease: `steps(${steps})` },
              0
            );
          }
          if (intro) tl.from(intro, { autoAlpha: 0, y: 16, duration: duration.base, ease: ease.out }, 0.35);
          current = tl;
          return tl;
        },
      });

      // Safety net: on screen but never triggered (e.g. the page jumped past the start line)
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        window.setTimeout(() => {
          if (current && current.progress() === 0 && !current.isActive()) current.play();
        }, 400);
      });
      io.observe(header);

      return () => {
        io.disconnect();
        split.revert();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <header ref={ref} className={className}>
      {children}
    </header>
  );
}
