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
          title="I know what your developers need, because I was one."
          intro="I started by building screens. Every job pushed me one layer further down the stack, so I build pipelines developers actually want to use. Here's the path, as a pipeline: each stage had to pass before the next one ran."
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
