import { ArrowDownIcon } from "lucide-react";

import { HashLink } from "@/components/hash-link";
import { SectionHeading } from "@/components/section-heading";
import { descent } from "../data/descent";
import { descentStages } from "../data/stages";
import { DescentTrack } from "./descent-track";

/**
 * Chapters 1 to 4. On desktop the jobs slide past sideways on a pinned track while a
 * strata rail sinks from Screen to Server; everywhere else they stack vertically.
 * See DescentTrack for how the nav and the 3D scene keep up with a sideways scroll.
 */
export function Descent() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <SectionHeading id="pipeline" kicker={descent.kicker} title={descent.title} intro={descent.intro} />
      </div>

      <DescentTrack stages={descentStages} />

      <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div data-reveal className="mt-20 max-w-2xl border-t border-border pt-10">
          <p className="narrator text-2xl leading-snug">{descent.handoff}</p>
          <HashLink
            href="/#homelab"
            className="tap-target mt-5 inline-flex items-center gap-2 font-medium text-accent underline underline-offset-4"
          >
            {descent.handoffLink}
            <ArrowDownIcon aria-hidden className="size-4" />
          </HashLink>
        </div>
      </div>
    </section>
  );
}
