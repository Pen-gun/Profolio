"use client";

import { useEffect, useRef, useState } from "react";

import { gsap } from "@/features/motion/gsap";
import { cn } from "@/lib/utils";
import { scheduleScrollRefresh, whenLoaded } from "@/features/motion/refresh";
import { useFullMotion } from "@/features/motion/use-media";
import { layerIndex, layerLabel, layers } from "@/features/story/data/layers";
import { READING_LINE, refreshStory } from "@/features/story/lib/story-store";
import type { PipelineStage } from "../types";
import { ListGauge, TrackGauge } from "./descent-gauge";
import { DescentStep } from "./descent-step";

/** Ease each leg between two jobs so the gauge dwells on a layer, then moves (same curve as the scene). */
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * Continuous depth (in layers) for a progress through the track. Job i is in front at
 * progress i / (n - 1); between two jobs the depth eases from one layer to the next.
 */
function depthAt(progress: number, targets: number[]) {
  const legs = targets.length - 1;
  if (legs <= 0) return targets[0] ?? 0;
  const x = Math.min(legs, Math.max(0, progress * legs));
  const k = Math.min(legs - 1, Math.floor(x));
  return targets[k] + (targets[k + 1] - targets[k]) * smoothstep(x - k);
}

/**
 * The scroll the track needs, in CSS, so the page has its final height from the first paint
 * (desktop with motion only, the same test as useFullMotion). Mirrors the track's layout:
 * page gutter (--pad), rail plus gap (--rail), the window the panels slide through (--win),
 * one panel (--panel, 78% of the window up to 46rem) and the 10rem gap between panels.
 * Travel = (panel + gap) per leg. If it is a few px off, the pin is a few px longer or
 * shorter than the slide; nothing else depends on it.
 */
const STAGE =
  "[--pad:max(1.5rem,calc((100vw-72rem)/2+1.5rem))] [--rail:17.5rem] xl:[--rail:20rem] [--win:calc(100vw-var(--pad)-var(--rail))] [--panel:min(46rem,calc(var(--win)*0.78))] [--travel:calc((var(--panel)+10rem)*var(--legs))]";

/**
 * Chapters 1 to 4, the jobs. One list, two layouts:
 *
 * - **Track** (desktop with motion): the section pins and vertical scroll slides the jobs
 *   sideways, each panel a step lower than the last, so the track drifts down as it moves.
 *   A strata rail beside it glides Screen to Container to Server with the same progress.
 * - **List** (phones, tablets, reduced motion): the three jobs stacked, as before, with the
 *   sticky strata on desktop and a layer tag on each step on phones.
 *
 * Three side-by-side panels share one vertical position, so position-based readers can't
 * tell them apart. The track steers them directly:
 * - Nav label (`LayerIndicator` reads `[data-story]` by position): only jobs already reached
 *   keep their `data-story`, so the last one reached is the label.
 * - 3D scene (story-store reads `[data-scene-layer]`): each panel gets `data-scene-at`, the
 *   document y at which the reading line meets that job's moment in the pin.
 * - Gauge: React state from the same progress.
 */
export function DescentTrack({ stages }: { stages: PipelineStage[] }) {
  const track = useFullMotion();
  const targets = stages.map((s) => layerIndex(s.layer));

  const stageRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [job, setJob] = useState(0);
  const [layer, setLayer] = useState(targets[0]);

  useEffect(() => {
    if (!track) return;
    const stage = stageRef.current;
    const pin = pinRef.current;
    const view = windowRef.current;
    const list = listRef.current;
    if (!stage || !pin || !view || !list) return;

    // After load: see whenLoaded (a trigger created before load can crash ScrollTrigger)
    return whenLoaded(() => {
      const items = [...list.children] as HTMLElement[];
      const articles = items.map((li) => li.querySelector<HTMLElement>("[data-descent-panel]")!);
      const labels = stages.map((s) => layerLabel(s.layer));
      const n = items.length;
      let shownJob = -1;
      let shownLayer = -1;
      let nudge = 0;

      const apply = (p: number) => {
        const depth = depthAt(p, targets);
        gsap.set(bandRef.current, { yPercent: depth * 100 });
        gsap.set(progressRef.current, { scaleX: p });

        const nextJob = Math.round(p * (n - 1));
        if (nextJob !== shownJob) {
          shownJob = nextJob;
          setJob(nextJob);
          // The nav shows the last [data-story] above its reading line: keep only jobs reached
          articles.forEach((a, i) => {
            if (i <= nextJob) a.dataset.story = labels[i];
            else delete a.dataset.story;
          });
          // The scrub can settle after the last real scroll event; nudge position readers
          // (the nav label) to look again. Scroll handlers are idempotent, the page doesn't move.
          // On the next frame, never synchronously: this can run while ScrollTrigger is
          // creating or refreshing triggers, and scroll handlers must not run inside that.
          if (!nudge) nudge = requestAnimationFrame(() => {
            nudge = 0;
            window.dispatchEvent(new Event("scroll"));
          });
        }
        const nextLayer = Math.round(depth);
        if (nextLayer !== shownLayer) {
          shownLayer = nextLayer;
          setLayer(nextLayer);
        }
      };

      const ctx = gsap.context(() => {
        const distance = () => Math.max(0, list.scrollWidth - view.clientWidth);
        // Each panel sits lower than the one before; lifting the track by the same amount keeps the one in front level
        const drop = () => items[n - 1].offsetTop - items[0].offsetTop;

        // Callbacks fire while the tween is still being created, so read it through a binding set afterwards
        let slide: gsap.core.Tween | null = null;
        slide = gsap.to(list, {
          x: () => -distance(),
          y: () => -drop(),
          ease: "none",
          onUpdate: () => {
            if (slide) apply(slide.progress());
          },
          scrollTrigger: {
            trigger: stage,
            pin,
            // The stage already reserves the travel in CSS (see STAGE), so pinning adds no spacing
            // and nothing below jumps when the track takes over after hydration
            pinSpacing: false,
            start: "top top",
            end: () => `+=${Math.max(0, stage.offsetHeight - pin.offsetHeight)}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              // Where the reading line meets each job's moment in the pin, in document y
              articles.forEach((a, i) => {
                const at = self.start + (n > 1 ? i / (n - 1) : 0) * (self.end - self.start) + window.innerHeight * READING_LINE;
                a.dataset.sceneAt = String(Math.round(at));
              });
              refreshStory();
            },
          },
        });

        items.forEach((li) => {
          const along = { trigger: li, containerAnimation: slide, scrub: true } as const;
          // Parallax: the number lags behind the panel, the lesson runs ahead of it
          gsap.fromTo(
            li.querySelector("[data-parallax=number]"),
            { xPercent: 28 },
            { xPercent: -28, ease: "none", scrollTrigger: { ...along, start: "left right", end: "right left" } }
          );
          gsap.fromTo(
            li.querySelector("[data-parallax=lesson]"),
            { x: 90 },
            { x: -90, ease: "none", scrollTrigger: { ...along, start: "left right", end: "right left" } }
          );
          // Focus: a panel comes up to full strength as it reaches the front, and fades as it leaves
          const article = li.querySelector("[data-descent-panel]");
          gsap.fromTo(article, { opacity: 0.28 }, { opacity: 1, ease: "none", scrollTrigger: { ...along, start: "left 92%", end: "left 45%" } });
          gsap.fromTo(article, { opacity: 1 }, { opacity: 0.28, ease: "none", immediateRender: false, scrollTrigger: { ...along, start: "left 22%", end: "left -15%" } });
        });

        apply(0);
      }, pin);
      // One shared refresh: orders every pin, resizes Lenis, keeps a /#hash deep link on target
      scheduleScrollRefresh();

      return () => {
        cancelAnimationFrame(nudge);
        ctx.revert();
        scheduleScrollRefresh();
        // Hand the markers back to their real positions
        articles.forEach((a, i) => {
          a.dataset.story = labels[i];
          delete a.dataset.sceneAt;
        });
        refreshStory();
      };
    });
    // `targets` and `stages` come from static data; re-run only when the layout mode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const legs = { "--legs": stages.length - 1 } as React.CSSProperties;

  if (!track) {
    return (
      <div className={cn(STAGE, "lg:motion-safe:min-h-[calc(100svh+var(--travel))]")} style={legs}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ListGauge stepLayers={stages.map((s) => s.layer)}>
            <ol aria-label="Three jobs, three layers" className="space-y-20 lg:space-y-0">
              {stages.map((stage, i) => (
                <li key={stage.job}>
                  <DescentStep stage={stage} index={i} />
                </li>
              ))}
            </ol>
          </ListGauge>
        </div>
      </div>
    );
  }

  return (
    <div ref={stageRef} data-descent-stage className={cn(STAGE, "h-[calc(100svh+var(--travel))]")} style={legs}>
      <div ref={pinRef} data-descent-track className="relative h-svh overflow-hidden">
        <div className="grid h-full grid-cols-[15rem_minmax(0,1fr)] gap-10 pt-16 pb-10 pl-(--pad) xl:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-14">
          <div className="py-10">
            <TrackGauge active={layer} job={job} jobs={stages.length} bandRef={bandRef} progressRef={progressRef} />
          </div>
          {/* Panels slide behind the rule: a short soft edge instead of a hard cut through a word */}
          <div
            ref={windowRef}
            className="@container relative h-full overflow-hidden border-l border-border [mask-image:linear-gradient(to_right,transparent,#000_3.5rem)]"
          >
            <ol
              ref={listRef}
              aria-label="Three jobs, three layers"
              className="flex h-full w-max items-start gap-40 pr-[calc(100cqw-min(46rem,78cqw)-3.5rem)] pl-14 will-change-transform"
            >
              {stages.map((stage, i) => (
                <li
                  key={stage.job}
                  className="relative h-full w-[min(46rem,78cqw)] shrink-0"
                  // The staircase: each job one step lower, the track drifts down as it moves
                  style={{ marginTop: `calc(${i} * 11svh)` }}
                >
                  <DescentStep stage={stage} index={i} layout="panel" />
                  {i < stages.length - 1 && <DropMarker from={targets[i]} to={targets[i + 1]} />}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * In the gap between two jobs: a dashed stair that steps down from one job's kicker line to
 * the next one's, naming the layers it passes ("api", "container"). The machine voice, so mono.
 */
function DropMarker({ from, to }: { from: number; to: number }) {
  const passed = layers.slice(from + 1, to + 1).map((l) => l.id);
  const line = "absolute border-dashed border-foreground/35";
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-[calc(5svh+clamp(5.5rem,9.5vw,9rem)+0.6rem)] left-full h-[11svh] w-40"
    >
      <span className={`${line} top-0 left-5 w-[calc(50%-1.25rem)] border-t`} />
      <span className={`${line} top-0 left-1/2 h-full border-l`} />
      <span className={`${line} right-5 bottom-0 left-1/2 border-t`} />
      <span className="absolute right-5 -bottom-[3px] size-[7px] rotate-45 border-t border-r border-foreground/50" />
      <p className="absolute top-1/2 right-[calc(50%+0.75rem)] -translate-y-1/2 text-right font-mono text-[0.68rem] leading-relaxed text-muted-foreground">
        <span className="text-foreground">-{passed.length}</span> {passed.length === 1 ? "layer" : "layers"}
        {passed.map((id) => (
          <span key={id} className="block">
            {id}
          </span>
        ))}
      </p>
    </div>
  );
}
