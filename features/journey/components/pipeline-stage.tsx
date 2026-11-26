import { CircleCheckIcon, CircleDashedIcon, LoaderCircleIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { LeadText } from "@/components/lead-text";
import type { PipelineStage as Stage, StageStatus } from "../types";

const statusMeta: Record<StageStatus, { label: string; icon: React.ElementType; tone: string }> = {
  passed: { label: "Passed", icon: CircleCheckIcon, tone: "text-running" },
  running: { label: "Running", icon: LoaderCircleIcon, tone: "text-running" },
  queued: { label: "Queued", icon: CircleDashedIcon, tone: "text-learning" },
};

type PipelineStageProps = {
  stage: Stage;
  index: number;
  isLast: boolean;
};

export function PipelineStage({ stage, index, isLast }: PipelineStageProps) {
  const meta = statusMeta[stage.status];
  const Icon = meta.icon;

  return (
    <li className="relative grid grid-cols-[2.5rem_1fr] gap-x-4 sm:grid-cols-[9rem_2.5rem_1fr] sm:gap-x-6">
      {/* Job name + dates, left column on wide screens */}
      <div className="col-start-2 row-start-1 pb-1 sm:col-start-1 sm:pt-1.5 sm:text-right">
        <p className="font-mono text-sm font-medium">
          <span className="text-muted-foreground">{String(index + 1).padStart(2, "0")} </span>
          {stage.job}
        </p>
        <p className="text-sm text-muted-foreground">{stage.dates}</p>
      </div>

      {/* Rail */}
      <div className="col-start-1 row-span-2 row-start-1 flex flex-col items-center sm:col-start-2">
        <span className={cn("grid size-10 place-items-center rounded-full border border-border bg-surface", meta.tone)}>
          <Icon aria-hidden className={cn("size-5", stage.status === "running" && "motion-safe:animate-spin [animation-duration:3s]")} />
          <span className="sr-only">{meta.label}</span>
        </span>
        {!isLast && (
          <span
            aria-hidden
            className={cn("w-px flex-1", stage.status === "queued" ? "border-l border-dashed border-queued" : "bg-border")}
          />
        )}
      </div>

      <article className={cn("col-start-2 pb-14 sm:col-start-3 sm:row-start-1", isLast && "pb-0")}>
        <h3 className="text-2xl font-semibold">{stage.title}</h3>
        <p className="mt-1 text-muted-foreground">
          {stage.org}
          {stage.place && `, ${stage.place}`}
        </p>
        <ul className="mt-4 max-w-2xl list-disc space-y-1.5 pl-5 marker:text-muted-foreground">
          {stage.did.map((item) => (
            <li key={item} className="text-muted-foreground">
              <LeadText text={item} />
            </li>
          ))}
        </ul>
        <blockquote className="mt-5 max-w-2xl border-l-2 border-foreground pl-4 font-display text-lg leading-snug">
          {stage.lesson}
        </blockquote>
      </article>
    </li>
  );
}
