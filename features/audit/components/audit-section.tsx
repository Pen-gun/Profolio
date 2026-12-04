import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { getStage } from "@/features/journey/data/stages";
import { layerLabel } from "@/features/story/data/layers";
import { audit, findings } from "../data/audit";
import { AuditDiff } from "./audit-diff";

/**
 * Chapter 6, the turn. Admitting flaws inside a story of competence builds trust
 * (the pratfall effect), so the holes get the same weight as the fixes.
 * On desktop the diff plays itself out as you scroll (AuditDiff); elsewhere it is the finished diff.
 */
export function AuditSection() {
  const stage = getStage("harden");

  return (
    <section id="audit" data-story={layerLabel(stage.layer)} data-scene-layer={stage.layer} aria-labelledby="audit-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="audit" kicker={audit.kicker} title={audit.title} intro={audit.intro} className="mb-0" />
          <p className="mt-8 text-lg">
            I found <strong className="font-semibold">{findings.length} problems</strong>. None of them broke anything
            yet. All of them would have, eventually.
          </p>
          <blockquote className="narrator mt-8 border-l-2 border-foreground pl-4 text-xl leading-snug sm:text-2xl">{stage.lesson}</blockquote>
          <Link
            href={audit.caseStudy.href}
            className="tap-target mt-8 inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4"
          >
            {audit.caseStudy.label}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
        </div>

        <AuditDiff title={audit.panelTitle} findings={findings} />
      </div>
    </section>
  );
}
