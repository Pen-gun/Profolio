import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { getStage } from "@/features/journey/data/stages";
import { layerLabel } from "@/features/story/data/layers";
import { audit, findings } from "../data/audit";

/**
 * Chapter 5, the turn. Admitting flaws inside a story of competence builds trust
 * (the pratfall effect), so the holes get the same weight as the fixes.
 * Each finding rises in as it scrolls into view (CSS only).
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
            className="mt-8 inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4"
          >
            {audit.caseStudy.label}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
        </div>

        <figure className="self-start overflow-hidden rounded-xl bg-terminal text-terminal-foreground shadow-[0_24px_60px_-36px_rgb(22_32_58/0.55)]">
          <figcaption className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 font-mono text-xs text-terminal-foreground/70">
            <span className="truncate">{audit.panelTitle}</span>
            <span className="shrink-0">
              <span className="text-diff-removed">-{findings.length}</span> <span className="text-diff-added">+{findings.length}</span>
            </span>
          </figcaption>
          <ol aria-label="Findings and fixes" className="divide-y divide-white/10 font-mono text-sm">
            {findings.map((f, i) => (
              <li key={f.area} data-reveal className="px-5 py-5">
                <p className="text-xs text-terminal-foreground/60">
                  finding {i + 1} · {f.area}
                </p>
                <p className="mt-2 flex gap-3 text-diff-removed">
                  <span aria-hidden>-</span>
                  <span>
                    <span className="sr-only">Before: </span>
                    {f.before}
                  </span>
                </p>
                <p className="mt-1 flex gap-3 text-diff-added">
                  <span aria-hidden>+</span>
                  <span>
                    <span className="sr-only">After: </span>
                    {f.after}
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </figure>
      </div>
    </section>
  );
}
