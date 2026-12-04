import { ArrowDownIcon } from "lucide-react";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { HashLink } from "@/components/hash-link";
import { StatusDot } from "@/components/status-dot";
import { Magnetic } from "@/features/motion/components/magnetic";
import { Strata } from "@/features/story/components/strata";
import { employers, hero } from "../data/hero";
import { BOOT_SCRIPT } from "../lib/arrival";
import { Boot } from "./boot";
import { HeroChoreography } from "./hero-choreography";
import { HeroHeadline } from "./hero-headline";
import { ProofBar } from "./proof-bar";
import styles from "./hero.module.css";

/**
 * Prologue. Eye path: kicker, before/after headline, the lead that names the gap,
 * then two doors: hire now, or read the story. The right half is left to the 3D stack
 * (the shaft), with the 2D map standing in for it until WebGL is live, or for good
 * without it. Transparent, so the shaft shows through.
 *
 * Every word is in this server HTML. The boot overlay and the intro states are applied
 * only by JS (see ../lib/arrival.ts), so without it the page is simply all here.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className={`${styles.hero} mx-auto max-w-6xl px-4 sm:px-6`}>
      {/* Decides before first paint whether this visit boots; see BOOT_SCRIPT */}
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      <Boot />
      <HeroChoreography />

      <div className="relative grid content-start gap-x-8 pt-10 pb-16 sm:pt-16 short:pt-6 lg:min-h-[calc(100svh-4rem-1px)] lg:grid-cols-12 lg:pt-[clamp(2rem,7vh,5rem)] lg:pb-24">
        {/* Landscape phones: headline left, lead and actions right, so the actions fit the first screen */}
        <div className="short:grid short:grid-cols-2 short:items-start short:gap-x-8 lg:col-span-8">
          <p data-intro="kicker" className="kicker short:col-span-2">
            {hero.kicker}
          </p>
          <div className="mt-6 short:col-start-1 short:row-span-3 short:row-start-2 short:mt-3 lg:mt-8">
            <HeroHeadline before={hero.headline[0]} after={hero.headline[1]} />
          </div>

          <p data-intro className="mt-8 max-w-xl text-lg leading-relaxed sm:text-xl short:col-start-2 short:row-start-2 short:mt-3 short:text-base">
            {hero.lead}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 short:col-start-2 short:row-start-3 short:mt-5">
            {/* The intro moves this wrapper; Magnetic moves the button inside it, so they never fight */}
            <span data-intro="cta" className="inline-block">
              <Magnetic>
                <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base short:h-12">
                  <HashLink href={hero.primaryCta.href}>{hero.primaryCta.label}</HashLink>
                </Button>
              </Magnetic>
            </span>
            <HashLink
              href={hero.secondaryCta.href}
              data-intro="cta"
              data-cursor="read"
              className="group tap-target inline-flex items-center gap-2 font-medium"
            >
              <span className={styles.draw}>{hero.secondaryCta.label}</span>
              <ArrowDownIcon aria-hidden className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-y-1" />
            </HashLink>
          </div>
          <p data-intro className="mt-6 flex items-start gap-2.5 text-sm text-muted-foreground short:col-start-2 short:row-start-4 short:mt-3">
            <StatusDot status="running" pulse className="mt-1.5" />
            <span>{site.availability}</span>
          </p>
        </div>

        {/*
          Stands in for the 3D stack: the scene frames the stack in this box and fades the
          2D map out once WebGL is live (data-scene-standin in globals.css). Without WebGL it stays.
        */}
        {/* Phones: the same box under the text, given room so the 3D stack stands in it at a readable size */}
        <figure
          data-scene-standin
          className="mt-14 flex h-[min(64svh,34rem)] flex-col short:hidden lg:col-span-4 lg:col-start-9 lg:mt-[3.25rem] lg:block lg:h-auto lg:self-start"
        >
          <div data-intro="map">
            <figcaption className="kicker mb-3 flex items-center justify-between">
              <span>{hero.mapCaption}</span>
              <span className="sr-only">. Pick a layer to jump to it.</span>
              <span aria-hidden>↓</span>
            </figcaption>
            <Strata size="sm" jump className="border-b border-border" />
          </div>
        </figure>

        {/* Scroll cue: the bottom edge of the first screen, desktop only */}
        <div
          aria-hidden
          data-intro="cue"
          className={`pointer-events-none absolute bottom-8 left-0 hidden items-center gap-3 font-mono text-[0.6875rem] tracking-[0.18em] text-muted-foreground uppercase lg:flex ${styles.cue}`}
        >
          <span className={`${styles.cueLine} block h-10 w-px bg-border text-foreground`} />
          {hero.scrollCue}
        </div>
      </div>

      {/* For the skimmer: everything above, in four numbers. Solid, so the shaft never runs behind it. */}
      <div className="scene-solid">
        <div data-outro className="border-t border-border pt-5">
          <p className="narrator text-lg text-muted-foreground">Short on time? Here&apos;s the 20-second version.</p>
        </div>
        <ProofBar />

        <div data-outro className="flex flex-col gap-2 border-t border-border py-6 text-sm sm:flex-row sm:items-center sm:gap-6">
          <p className="text-muted-foreground">Shipped production code at</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 font-display text-lg font-semibold">
            {employers.map((e) => (
              <li key={e} data-employer>
                {e}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
