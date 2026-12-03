import { ArrowDownIcon } from "lucide-react";

import { HashLink } from "@/components/hash-link";
import { SectionHeading } from "@/components/section-heading";
import { reasons } from "../data/pitch";

/**
 * Interlude, right after the turn: interest peaks after the climax, so this is where
 * the story becomes the reader's gain. Pain on the left, gain on the right.
 */
export function WhatYouGet() {
  return (
    <section id="value" data-story="Interlude · your team" aria-labelledby="value-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading
          id="value"
          kicker="Interlude · what this means for you"
          title="What that looks like on your team."
          intro="Same habits, someone else's systems. These are the problems I'd go after first."
        />
        <ol className="border-t border-border">
          {reasons.map((r, i) => (
            <li key={r.pain} data-reveal className="grid gap-4 border-b border-border py-8 md:grid-cols-[3rem_1fr_1.3fr] md:gap-10">
              <span aria-hidden className="font-mono text-sm text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-lg text-muted-foreground line-through decoration-muted-foreground/40">
                <span className="sr-only">Instead of: </span>
                {r.pain}
              </p>
              <div>
                <p className="text-lg">
                  <span className="sr-only">You get: </span>
                  <strong className="font-semibold">{r.gain.split(". ")[0]}.</strong> {r.gain.split(". ").slice(1).join(". ")}
                </p>
                <HashLink href={r.proof.href} className="tap-target mt-3 inline-block font-medium underline decoration-border decoration-2 underline-offset-4 hover:decoration-foreground">
                  {r.proof.label}
                </HashLink>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-16 max-w-2xl text-lg">
          A story is easy to tell. Here&apos;s what I can actually show you.{" "}
          <HashLink href="/#work" className="inline-flex items-center gap-1 text-accent underline underline-offset-4">
            See the receipts
            <ArrowDownIcon aria-hidden className="size-4" />
          </HashLink>
        </p>
      </div>
    </section>
  );
}
