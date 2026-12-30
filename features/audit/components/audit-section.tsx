import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { audit, findings } from "../data/audit";
import { AuditDiff } from "./audit-diff";

/** On desktop the diff plays out as you scroll (AuditDiff); elsewhere it is the finished diff. */
export function AuditSection() {
  return (
    <section id="audit" data-scene-layer="security" aria-labelledby="audit-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:py-20 max-lg:short:py-12 lg:py-24 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="audit" title={audit.title} intro={audit.intro} className="mb-0 lg:mb-0" />
          <Link
            href={audit.caseStudy.href}
            className="tap-target mt-4 lg:mt-8 inline-flex items-center font-medium text-accent underline underline-offset-4"
          >
            {audit.caseStudy.label}
          </Link>
        </div>

        <AuditDiff title={audit.panelTitle} findings={findings} />
      </div>
    </section>
  );
}
