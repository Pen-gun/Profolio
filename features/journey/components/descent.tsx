import { ArrowDownIcon } from "lucide-react";

import { HashLink } from "@/components/hash-link";
import { SectionHeading } from "@/components/section-heading";
import { descent } from "../data/descent";
import { descentStages } from "../data/stages";
import { DescentGauge } from "./descent-gauge";
import { DescentStep } from "./descent-step";

/**
 * Chapters 1 to 3, scrollytelling style: sticky strata on the left, one job per
 * step on the right. On phones the strata drop out and each step tags its own depth.
 */
export function Descent() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading id="pipeline" kicker={descent.kicker} title={descent.title} intro={descent.intro} />

        <div className="grid gap-16 lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-20">
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <DescentGauge sectionId="pipeline" initial={descentStages[0].layer} />
            </div>
          </div>
          <ol aria-label="Three jobs, three layers" className="space-y-20 lg:space-y-0">
            {descentStages.map((stage, i) => (
              <li key={stage.job}>
                <DescentStep stage={stage} index={i} />
              </li>
            ))}
          </ol>
        </div>

        <div data-reveal className="mt-20 max-w-2xl border-t border-border pt-10">
          <p className="narrator text-2xl leading-snug">{descent.handoff}</p>
          <HashLink
            href="/#homelab"
            className="mt-5 inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4"
          >
            {descent.handoffLink}
            <ArrowDownIcon aria-hidden className="size-4" />
          </HashLink>
        </div>
      </div>
    </section>
  );
}
