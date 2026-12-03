import { LeadText } from "@/components/lead-text";
import { layerLabel } from "@/features/story/data/layers";
import type { PipelineStage } from "../types";

/** One job, one layer. The nav and the strata read `data-story` to know where you are. */
export function DescentStep({ stage, index }: { stage: PipelineStage; index: number }) {
  return (
    <article data-story={layerLabel(stage.layer)} data-layer={stage.layer} data-scene-layer={stage.layer} className="lg:flex lg:min-h-[62vh] lg:items-center">
      <div className="max-w-2xl">
        <p className="kicker">
          <span className="text-foreground">{String(index + 1).padStart(2, "0")}</span> {stage.job}
          <span aria-hidden> · </span>
          {stage.dates}
        </p>
        {/* Phones don't get the sticky strata, so each step says how deep it is */}
        <p className="mt-2 inline-block border-l-[3px] border-accent bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent lg:hidden">
          {layerLabel(stage.layer)}
        </p>
        <h3 className="mt-4 text-3xl leading-tight font-semibold">{stage.title}</h3>
        <p className="mt-1 text-muted-foreground">
          {stage.org}
          {stage.place && `, ${stage.place}`}
        </p>
        <ul className="mt-5 space-y-2">
          {stage.did.map((item) => (
            <li key={item} className="text-muted-foreground">
              <LeadText text={item} />
            </li>
          ))}
        </ul>
        <blockquote className="narrator mt-6 border-l-2 border-foreground pl-4 text-xl leading-snug sm:text-2xl">
          {stage.lesson}
        </blockquote>
      </div>
    </article>
  );
}
