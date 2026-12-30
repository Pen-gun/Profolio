"use client";

import { useEffect, useRef } from "react";

import { gsap, SplitText } from "@/features/motion/gsap";
import { scheduleScrollRefresh, whenLoaded } from "@/features/motion/refresh";
import { useIsDesktop, useReducedMotionPref } from "@/features/motion/use-media";
import { cn } from "@/lib/utils";
import type { Finding } from "../data/audit";

/**
 * The caret rides on the last typed character. Written out in full here so Tailwind
 * generates it; SplitText puts it on every character it creates.
 */
const CHAR_CLASS =
  "relative data-caret:after:absolute data-caret:after:top-[0.15em] data-caret:after:left-[calc(100%+1px)] data-caret:after:h-[1.1em] data-caret:after:w-[0.6ch] data-caret:after:bg-diff-added data-caret:after:content-['']";

/** Timeline units per finding: strike the old line, then type the new one. */
const STRIKE = 1;
const PER_CHAR = 0.045;
const BREATH = 0.5;

/**
 * The four holes and their fixes as a diff.
 *
 * Desktop with motion: the terminal pins and scroll plays the audit through. Each old line
 * is struck out and turns the removed colour, then the fix is typed in behind a caret, and
 * the counter in the title bar ticks from 0/4 to 4/4. Every step is scrubbed, so scrolling
 * back un-types it.
 *
 * Phones and tablets scrub the same timeline as the terminal scrolls past, unpinned.
 * Reduced motion: the finished diff, nothing hidden. The DOM is the
 * finished diff in every mode; the timeline only sets a starting state and plays toward it.
 */
export function AuditDiff({ title, findings }: { title: string; findings: Finding[] }) {
  // Motion allowed: the audit plays through. Desktop pins the terminal for it; phones and
  // tablets scrub it as the terminal scrolls past, unpinned.
  const full = !useReducedMotionPref();
  const pin = useIsDesktop() && full;
  const stageRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const total = findings.length;

  useEffect(() => {
    if (!full) return;
    const stage = stageRef.current;
    const figure = figureRef.current;
    const counter = counterRef.current;
    if (!stage || !figure || !counter) return;

    // After load: see whenLoaded (a trigger created before load can crash ScrollTrigger)
    return whenLoaded(() => {
      const root = getComputedStyle(document.documentElement);
      const neutral = root.getPropertyValue("--terminal-foreground").trim() || "#dfe6f0";
      const removed = root.getPropertyValue("--diff-removed").trim() || "#ff9fb3";

      const splits: SplitText[] = [];
      const ctx = gsap.context(() => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-finding]", figure);
        const typed = rows.map(() => 0);
        let caretOn: HTMLElement | null = null;

        const setCounter = () => {
          const fixed = rows.reduce((n, _, i) => n + (typed[i] >= 1 ? 1 : 0), 0);
          counter.textContent = `${fixed}/${total} fixed`;
          counter.toggleAttribute("data-done", fixed === total);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: figure,
            pin,
            // The terminal is a grid item; spell out the spacing so its column grows by the pin distance
            // The stage's bottom padding (80svh, in CSS from the first paint) is the room the
            // terminal plays through, so pinning adds no spacing and nothing below it jumps
            pinSpacing: false,
            start: () => (pin ? `top ${Math.max(112, (window.innerHeight - figure.offsetHeight) / 2)}px` : "top 78%"),
            // Unpinned (phones, tablets): done while the whole terminal, counter included, is
            // still on screen, not as its title bar slides under the nav
            end: () => (pin ? `+=${parseFloat(getComputedStyle(stage).paddingBottom) || 0}` : "bottom 88%"),
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        rows.forEach((row, i) => {
          const before = row.querySelector<HTMLElement>("[data-before]")!;
          const strike = row.querySelector<HTMLElement>("[data-strike]")!;
          const plus = row.querySelector<HTMLElement>("[data-plus]")!;
          const text = row.querySelector<HTMLElement>("[data-after-text]")!;
          const meta = row.querySelector<HTMLElement>("[data-meta]")!;

          const split = SplitText.create(text, { type: "words,chars", charsClass: CHAR_CLASS });
          splits.push(split);
          const chars = split.chars as HTMLElement[];
          let shown = 0;

          gsap.set(chars, { opacity: 0 });
          gsap.set(before, { color: neutral });
          gsap.set(strike, { backgroundSize: "0% 1px" });
          gsap.set(plus, { opacity: 0 });
          gsap.set(meta, { opacity: 0.35 });

          const at = tl.duration();
          tl.to(meta, { opacity: 1, duration: 0.3 }, at)
            .to(strike, { backgroundSize: "100% 1px", duration: STRIKE }, at + 0.1)
            .to(before, { color: removed, opacity: 0.62, duration: STRIKE }, at + 0.1)
            .to(plus, { opacity: 1, duration: 0.15 }, at + 0.1 + STRIKE);

          // Typing: a proxy counts characters, and each frame shows exactly that many
          const proxy = { n: 0 };
          tl.to(
            proxy,
            {
              n: chars.length,
              duration: chars.length * PER_CHAR,
              onUpdate: () => {
                const next = Math.round(proxy.n);
                if (next === shown) return;
                for (let c = Math.min(shown, next); c < Math.max(shown, next); c++) chars[c].style.opacity = c < next ? "1" : "0";
                shown = next;
                typed[i] = next / chars.length;

                // One caret on the page: on the newest character typed, wherever that is
                caretOn?.removeAttribute("data-caret");
                caretOn = null;
                let latest = -1;
                typed.forEach((t, k) => {
                  if (t > 0) latest = k;
                });
                if (latest >= 0) {
                  const latestChars = splits[latest].chars as HTMLElement[];
                  caretOn = latestChars[Math.round(typed[latest] * latestChars.length) - 1] ?? null;
                  caretOn?.setAttribute("data-caret", "");
                }
                setCounter();
              },
            },
            at + 0.25 + STRIKE
          );
          tl.to({}, { duration: BREATH });
        });

        setCounter();
      }, figure);
      // One shared refresh: orders every pin, resizes Lenis, keeps a /#hash deep link on target
      scheduleScrollRefresh();

      return () => {
        ctx.revert();
        scheduleScrollRefresh();
        splits.forEach((s) => s.revert());
        counter.textContent = `${total}/${total} fixed`;
        counter.setAttribute("data-done", "");
      };
    });
  }, [full, pin, total]);

  return (
    <div ref={stageRef} data-audit-stage className="min-w-0 self-start lg:motion-safe:pb-[80svh]">
      <figure
        ref={figureRef}
        className="overflow-hidden rounded-xl bg-terminal text-terminal-foreground shadow-[0_24px_60px_-36px_rgb(22_32_58/0.55)]"
      >
        <figcaption className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 font-mono text-xs text-terminal-foreground/70">
          <span className="truncate">{title}</span>
          <span className="flex shrink-0 items-center gap-3">
            <span
              data-audit-counter
              data-done=""
              ref={counterRef}
              aria-hidden
              className="text-terminal-foreground tabular-nums transition-colors duration-300 data-done:text-diff-added"
            >
              {total}/{total} fixed
            </span>
            <span>
              <span className="text-diff-removed">-{total}</span> <span className="text-diff-added">+{total}</span>
            </span>
          </span>
        </figcaption>
        <ol aria-label="Findings and fixes" className="divide-y divide-white/10 font-mono text-sm">
          {findings.map((f) => (
            <li key={f.area} data-finding className="px-5 py-5">
              <p data-meta className="text-xs text-terminal-foreground/60">
                {f.area}
              </p>
              <p data-before className="mt-2 flex gap-3 text-diff-removed">
                <span aria-hidden>-</span>
                <span className="relative">
                  <span className="sr-only">Before: </span>
                  {/* The strike is a background, so it follows the text onto a second line on phones */}
                  <span
                    data-strike
                    className={cn(
                      full
                        ? "bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-[position:0_55%] bg-no-repeat"
                        : "line-through decoration-diff-removed/70"
                    )}
                  >
                    {f.before}
                  </span>
                </span>
              </p>
              <p className="mt-1 flex gap-3 text-diff-added">
                <span aria-hidden data-plus>
                  +
                </span>
                <span>
                  <span className="sr-only">After: </span>
                  <span data-after-text>{f.after}</span>
                </span>
              </p>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}
