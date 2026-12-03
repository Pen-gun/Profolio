import { LeadText } from "@/components/lead-text";
import { layerLabel } from "@/features/story/data/layers";
import { cn } from "@/lib/utils";
import type { PipelineStage } from "../types";

type DescentStepProps = {
  stage: PipelineStage;
  index: number;
  /**
   * `step`: one block in a vertical sequence (phones, tablets, reduced motion).
   * `panel`: one wide panel on the pinned horizontal track (desktop with motion).
   * The words are the same in both; only the layout changes.
   */
  layout?: "step" | "panel";
};

/**
 * One job, one layer. The nav reads `data-story` and the 3D scene reads `data-scene-layer`
 * to know where you are. On the horizontal track `DescentTrack` steers both by hand,
 * because three panels side by side all share one vertical position.
 */
export function DescentStep({ stage, index, layout = "step" }: DescentStepProps) {
  const number = String(index + 1).padStart(2, "0");
  const panel = layout === "panel";

  return (
    <article
      data-story={layerLabel(stage.layer)}
      data-layer={stage.layer}
      data-scene-layer={stage.layer}
      data-descent-panel={panel ? "" : undefined}
      className={cn(panel ? "relative h-full pt-[5svh]" : "relative lg:flex lg:min-h-[62vh] lg:items-center")}
    >
      {panel && (
        // The job number as a landmark. Decorative: the kicker below says it in words.
        <span
          aria-hidden
          data-parallax="number"
          className="pointer-events-none absolute top-[calc(5svh-0.12em)] -left-[0.04em] font-display text-[clamp(8rem,14vw,13rem)] leading-none font-semibold tracking-[-0.06em] text-foreground/[0.07] select-none will-change-transform"
        >
          {number}
        </span>
      )}
      {!panel && (
        // The vertical sequence's landmark: the job number, faint and drifting against the page
        <span
          aria-hidden
          data-drift
          className="pointer-events-none absolute -top-6 right-0 font-display text-[clamp(7rem,34vw,11rem)] leading-none font-semibold tracking-[-0.06em] text-foreground/[0.06] select-none lg:hidden"
        >
          {number}
        </span>
      )}
      <div className={cn("relative", panel ? "pt-[clamp(5.5rem,9.5vw,9rem)]" : "max-w-2xl")}>
        <p className="kicker flex flex-wrap items-baseline gap-x-2">
          <span className="text-foreground">{number}</span>
          <span>{stage.job}</span>
          <span aria-hidden>·</span>
          <span>{stage.dates}</span>
        </p>
        {/* Phones and the vertical sequence have no gauge beside them, so each step says how deep it is */}
        <p
          className={cn(
            "mt-2 inline-block border-l-[3px] border-accent bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent",
            !panel && "lg:hidden"
          )}
        >
          {layerLabel(stage.layer)}
        </p>
        <h3 className={cn("mt-4 leading-[1.05] font-semibold", panel ? "max-w-[18ch] text-[clamp(2.25rem,3.6vw,3.5rem)]" : "text-3xl leading-tight")}>
          {stage.title}
        </h3>
        <p className={cn("mt-2 text-muted-foreground", panel && "text-lg")}>
          {stage.org}
          {stage.place && `, ${stage.place}`}
        </p>

        <div className={cn(panel && "mt-10 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-12 border-t border-border pt-8")}>
          <ul className={cn(panel ? "space-y-3 text-[0.98rem]" : "mt-5 space-y-2")}>
            {stage.did.map((item) => (
              <li key={item} data-reveal={panel ? undefined : ""} className="text-muted-foreground">
                <LeadText text={item} />
              </li>
            ))}
          </ul>
          <blockquote
            data-parallax={panel ? "lesson" : undefined}
            data-reveal={panel ? undefined : ""}
            className={cn(
              "narrator border-l-2 border-foreground pl-4 leading-snug",
              panel ? "self-start text-[clamp(1.35rem,1.9vw,1.75rem)] will-change-transform" : "mt-6 text-xl sm:text-2xl"
            )}
          >
            {stage.lesson}
          </blockquote>
        </div>
      </div>
    </article>
  );
}
