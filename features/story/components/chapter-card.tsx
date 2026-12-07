"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { gsap, SplitText } from "@/features/motion/gsap";
import { scheduleScrollRefresh } from "@/features/motion/refresh";
import { DESKTOP_QUERY, duration, ease, stagger } from "@/features/motion/tokens";
import { chapters, type Chapter } from "../data/chapters";
import { layerIndex, layerLabel, layers } from "../data/layers";

const FULL = `${DESKTOP_QUERY} and (prefers-reduced-motion: no-preference)`;
const LIGHT = "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)";
/**
 * Scroll the card stays pinned for, as a share of the viewport. Long enough that the zoom
 * through the number is a glide, not a lurch: at 0.5 it went 1x to 9x in ~250px of scroll.
 */
const PIN = 0.85;
/** How far the number grows as the camera passes through it. */
const ZOOM = 7;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A full-screen pause before a chapter of the stack: the chapter number set huge,
 * the layer it takes you to, and the card's title. It is a window onto the 3D shaft
 * (`scene-window`), so it is transparent and the camera reaches its layer here.
 *
 * The number is outlined and fills with ink from the top down as you scroll, the
 * way the descent fills the stack. The unreached layer (Cluster) never fills.
 * On exit the number grows past the camera and the title closes back into its masks,
 * handing off to the section heading below.
 *
 * Decorative: the section's own h2 is the real heading, so the card is aria-hidden
 * and holds nothing focusable. Phones and reduced motion get a shorter, static card.
 */
export function ChapterCard({ id }: { id: string }) {
  const chapter = chapters.find((c) => c.id === id);
  if (!chapter?.card || !chapter.layer || !chapter.number) throw new Error(`No chapter card for "${id}"`);
  return <Card chapter={chapter as CardChapter} />;
}

type CardChapter = Chapter & { card: NonNullable<Chapter["card"]>; layer: NonNullable<Chapter["layer"]>; number: string };

function Card({ chapter }: { chapter: CardChapter }) {
  const root = useRef<HTMLDivElement>(null);
  const cards = chapters.filter((c) => c.card);
  const order = cards.indexOf(chapter);
  const flip = order % 2 === 1;
  const li = layerIndex(chapter.layer);
  const layer = layers[li];
  const glyphs = chapter.number.split("");
  const wide = glyphs.length > 2;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    const stage = el.querySelector<HTMLElement>("[data-card-stage]")!;
    const number = el.querySelector<HTMLElement>("[data-card-number]")!;
    const digits = q("[data-digit]");
    const ink = q("[data-ink]");
    const title = el.querySelector<HTMLElement>("[data-card-title]")!;
    const meta = q("[data-card-meta]");
    const rules = q("[data-card-rule]");
    const bands = q("[data-band]");
    const reached = layer.reached;
    const origin = wide ? "11% 55%" : "25% 55%";

    /** Digits rise out of their masks from different depths, the title lines after them. */
    const entrance = (tl: gsap.core.Timeline, lines: Element[]) => {
      tl.fromTo(rules, { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: ease.inOut, duration: 1 }, 0)
        .fromTo(meta, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, ease: ease.out, duration: 0.8, stagger: 0.1 }, 0.15)
        .fromTo(
          digits,
          { yPercent: (i) => 105 + (i % 2) * 30 },
          { yPercent: 0, ease: ease.out, duration: 1.1, stagger: { each: 0.12, from: flip ? "end" : "start" } },
          0.1
        )
        .fromTo(lines, { yPercent: 110 }, { yPercent: 0, ease: ease.out, duration: 1, stagger: stagger.lines * 2 }, 0.4)
        .fromTo(bands, { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: ease.out, duration: 0.6, stagger: 0.05 }, 0.3);
      return tl;
    };

    /** Ink pours down through the outline. Cluster stays hollow: it isn't built yet. */
    const fill = (tl: gsap.core.Timeline, at: number, length: number) => {
      tl.fromTo(
        ink,
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: reached ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
          ease: "none",
          duration: length,
          stagger: { each: length * 0.15, from: flip ? "end" : "start" },
        },
        at
      );
      return tl;
    };

    mm.add(FULL, () => {
      const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "card-line" });

      // Arrival: plays out as the card scrolls up into the frame
      entrance(
        gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 85%", end: "top 15%", scrub: true },
        }),
        split.lines
      );

      // Pinned: ink fills, then the camera passes through the number and the title closes away
      const pinned = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${window.innerHeight * PIN}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      const INK = 0.3;
      fill(pinned, 0, INK);
      pinned
        .to(number, { scale: ZOOM, transformOrigin: origin, ease: "power2.in", duration: 0.75 }, 0.25)
        .to(number, { autoAlpha: 0, ease: "power1.in", duration: 0.35 }, 0.65)
        // The band keeps its words while it scrolls away: an emptied band read as dead space
        // between the card and the section. A small lift gives the exit some parallax instead.
        // Lift the title as a block: lifting the split lines would push them out of their masks
        .to([title, ...meta], { y: -24, ease: ease.inOut, duration: 0.6, stagger: stagger.items }, 0.35);

      // Where a jump to this chapter stops (features/story/lib/scroll-to-layer.ts): the moment
      // the last digit's ink is full and the number reads solid, in screen heights past the pin's start
      const inkDone = INK + INK * 0.15 * Math.max(0, ink.length - 1);
      el.dataset.cardSettle = String((inkDone / pinned.duration()) * PIN);

      scheduleScrollRefresh();
      return () => {
        delete el.dataset.cardSettle;
        split.revert();
      };
    });

    mm.add(LIGHT, () => {
      const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "card-line" });
      const tl = gsap.timeline({
        defaults: { duration: duration.base },
        scrollTrigger: { trigger: el, start: "top 75%", once: true },
      });
      entrance(tl, split.lines);
      // Not pinned on phones (pinning fights the browser's own touch scrolling), so the same
      // beats are spread over the card's pass: ink fills as it rises into view, then the
      // camera passes through the number as its horizon goes from mid-screen to the top.
      // Unpinned, the number is scrolling away while it grows: it grows up from its baseline,
      // away from the meta and title under it, and is gone before it reaches the nav, so it
      // never sits cropped over the shaft or the text (docs/MOBILE_PLAN.md, M6).
      fill(gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 60%", end: "bottom 75%", scrub: 0.4 } }), 0, 1);
      gsap
        .timeline({ scrollTrigger: { trigger: number, start: "top 58%", end: "top 16%", scrub: 0.4 } })
        .fromTo(
          number,
          { scale: 1, autoAlpha: 1 },
          { scale: ZOOM * 0.45, transformOrigin: wide ? "11% 92%" : "25% 92%", ease: "power2.in", duration: 1, immediateRender: false },
          0
        )
        .to(number, { autoAlpha: 0, ease: "power1.in", duration: 0.5 }, 0.45);
      return () => split.revert();
    });

    return () => {
      mm.revert();
      scheduleScrollRefresh();
    };
  }, [flip, wide, layer.reached]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-chapter-card={chapter.id}
      data-chapter-number={chapter.number}
      data-scene-layer={chapter.layer}
      data-story={layerLabel(chapter.layer)}
      className="scene-window relative overflow-x-clip bg-transparent"
    >
      <div
        data-card-stage
        className="mx-auto flex min-h-[92svh] max-w-6xl flex-col justify-end px-4 pt-24 short:min-h-svh sm:px-6 lg:h-svh lg:min-h-0 lg:motion-reduce:h-auto lg:motion-reduce:min-h-[80svh]"
      >
        {/*
          The horizon: above it the card is a window onto the shaft, below it a solid
          floor the text can be read on. The number stands across the line.
        */}
        <div className="scene-solid isolate pb-12 lg:pb-12">
          <div data-card-rule className="h-px bg-foreground" />
          <div className="grid gap-x-10 lg:grid-cols-12">
            <p
              data-card-number
              className={cn(
                "relative z-10 -mt-[0.32em] font-display leading-[0.8] font-extrabold tracking-[-0.025em] whitespace-nowrap tabular-nums select-none lg:row-start-1 lg:-mt-[0.3em] lg:self-start",
                wide ? "text-[clamp(3.5rem,min(14vw,22svh),12.5rem)] lg:col-span-7 lg:col-start-6" : "text-[clamp(5rem,min(30vw,42svh),24rem)] lg:col-span-6",
                flip ? "lg:col-start-1 lg:-ml-[0.05em]" : "lg:justify-self-end",
                !wide && !flip && "lg:col-start-7"
              )}
            >
              {glyphs.map((g, i) => (
                <span key={i} className="inline-block overflow-hidden pt-[0.06em] pb-[0.02em] align-bottom">
                  <span data-digit className="relative block">
                    {/* Before the ink: a faint ghost of the glyph, or an outline for the layer not built yet */}
                    <span
                      className={cn(
                        "block",
                        layer.reached
                          ? "text-foreground/[0.09]"
                          : "text-transparent [-webkit-text-stroke:max(1.5px,0.011em)_var(--foreground)]"
                      )}
                    >
                      {g === "-" ? "–" : g}
                    </span>
                    {/* Ink, clipped from the top down by the scroll */}
                    <span data-ink className="absolute inset-0 block text-foreground">
                      {g === "-" ? "–" : g}
                    </span>
                  </span>
                </span>
              ))}
            </p>

            <div
              className={cn(
                "pt-5 lg:row-start-1 lg:pt-6",
                wide ? "lg:col-span-5 lg:col-start-1" : "lg:col-span-6",
                flip ? "lg:col-start-7" : "lg:col-start-1"
              )}
            >
              {/* Machine voice: where on the stack this chapter sits */}
              <div className="flex flex-wrap items-start gap-x-10 gap-y-3 font-mono text-xs sm:text-[0.8125rem]">
                <p data-card-meta className="flex items-center gap-4">
                  <Bands index={li} />
                  <span>
                    layer {pad(li + 1)} / {pad(layers.length)}
                    <span className="block text-muted-foreground">{layer.tools}</span>
                  </span>
                </p>
                <p data-card-meta className="text-muted-foreground">{chapter.card.eyebrow}</p>
              </div>
              <p
                data-card-title
                className="mt-8 font-display text-[clamp(2.6rem,5.2vw,4.5rem)] leading-[0.96] font-bold tracking-[-0.035em] text-balance lg:mt-10 [&_.card-line-mask]:-mb-[0.1em] [&_.card-line-mask]:pb-[0.1em]"
              >
                {chapter.card.title}
              </p>
              <p data-card-meta className="narrator mt-4 text-xl leading-snug text-muted-foreground sm:text-2xl">
                {chapter.line}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The strata in miniature: reached layers in ink, this one in the accent, the unbuilt one dashed. */
function Bands({ index }: { index: number }) {
  return (
    <span className="flex w-9 flex-col gap-[3px]" aria-hidden>
      {layers.map((l, i) => (
        <span
          key={l.id}
          data-band
          className={cn(
            "block h-[3px]",
            i === index ? "bg-accent" : !l.reached ? "border-t border-dashed border-queued" : i < index ? "bg-foreground" : "bg-border"
          )}
        />
      ))}
    </span>
  );
}
