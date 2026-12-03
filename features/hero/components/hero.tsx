import { ArrowDownIcon } from "lucide-react";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { HashLink } from "@/components/hash-link";
import { StatusDot } from "@/components/status-dot";
import { Strata } from "@/features/story/components/strata";
import { employers, hero } from "../data/hero";
import { HeroHeadline } from "./hero-headline";
import { ProofBar } from "./proof-bar";

/**
 * Prologue. Eye path: kicker, before/after headline, the lead that names the gap,
 * then two doors: hire now, or read the story. The map on the right shows the
 * shape of what's coming, the way a novel opens with a map.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="pt-12 sm:pt-20">
        <p className="kicker">{hero.kicker}</p>
        <div className="mt-6 max-w-5xl">
          <HeroHeadline before={hero.headline[0]} after={hero.headline[1]} />
        </div>
      </div>
      <div className="grid gap-12 pt-8 pb-16 lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-16 lg:pt-12 lg:pb-24">
        <div>
          <p className="max-w-xl text-lg leading-relaxed sm:text-xl">{hero.lead}</p>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base">
              <HashLink href={hero.primaryCta.href}>{hero.primaryCta.label}</HashLink>
            </Button>
            <HashLink
              href={hero.secondaryCta.href}
              className="group inline-flex items-center gap-2 font-medium underline decoration-border decoration-2 underline-offset-8 hover:decoration-foreground"
            >
              {hero.secondaryCta.label}
              <ArrowDownIcon aria-hidden className="size-4 transition-transform motion-safe:group-hover:translate-y-0.5" />
            </HashLink>
          </div>
          <p className="mt-6 flex items-start gap-2.5 text-sm text-muted-foreground">
            <StatusDot status="running" pulse className="mt-1.5" />
            <span>{site.availability}</span>
          </p>
        </div>

        {/* Stands in for the 3D stack until it loads, then hands over (data-scene-standin in globals.css) */}
        <figure data-scene-standin className="hidden lg:block">
          <figcaption className="kicker mb-3 flex items-center justify-between">
            <span>{hero.mapCaption}</span>
            <span aria-hidden>↓</span>
          </figcaption>
          <Strata size="sm" className="border-b border-border" />
        </figure>
      </div>

      {/* For the skimmer: everything above, in four numbers. Solid, so the shaft never runs behind it. */}
      <div className="scene-solid">
        <div className="border-t border-border pt-5">
          <p className="narrator text-lg text-muted-foreground">Short on time? Here&apos;s the 20-second version.</p>
        </div>
        <ProofBar />

        <div className="flex flex-col gap-2 border-t border-border py-6 text-sm sm:flex-row sm:items-center sm:gap-6">
          <p className="text-muted-foreground">Shipped production code at</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 font-display text-lg font-semibold">
            {employers.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
