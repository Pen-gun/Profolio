import { ChevronDownIcon } from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { objections } from "../data/pitch";

/** Native <details>: keyboard and screen-reader friendly with no JavaScript. */
export function Objections() {
  return (
    <section id="questions" data-story="Fair questions" data-scene-layer="security" aria-labelledby="questions-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading id="questions" kicker="Fair questions" title="The questions you're probably asking." />
        <div className="max-w-3xl border-t border-border">
          {objections.map((o, i) => (
            <details key={o.question} open={i === 0} data-rise className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {o.question}
                <ChevronDownIcon aria-hidden className="mt-1 size-5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="-mt-2 pb-6 text-lg text-muted-foreground">{o.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
