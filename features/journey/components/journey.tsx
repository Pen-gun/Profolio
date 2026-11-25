import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { stages } from "../data/stages";
import { PipelineStage } from "./pipeline-stage";

export function Journey() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading
          id="pipeline"
          title="How a frontend intern ended up running production at home"
          intro="I didn't start in infrastructure. I started by building screens, and every job pushed me one layer further down the stack. I think of it as a pipeline: each stage had to pass before the next one could run."
        />
        <ol aria-label="Career pipeline">
          {stages.map((stage, i) => (
            <PipelineStage key={stage.job} stage={stage} index={i} isLast={i === stages.length - 1} />
          ))}
        </ol>
        <p className="mt-16 max-w-2xl text-lg">
          Every stage left something behind you can inspect: a Dockerfile, a workflow, a commit.{" "}
          <Link href="#work" className="text-accent underline underline-offset-4">
            See the work
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
