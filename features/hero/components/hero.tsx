import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { HashLink } from "@/components/hash-link";
import { Strata } from "@/features/story/components/strata";
import { hero } from "../data/hero";

/**
 * Text on the left, the 3D stack on the right. The 2D list stands in for the stack until
 * WebGL is live, or for good without it (`data-scene-standin` in globals.css). The section
 * is transparent so the scene shows through, except on phones held sideways: there is no room for
 * the stack there, and only loose fragments of it would show.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-6xl px-4 sm:px-6 max-lg:short:bg-background">
      <div className="relative grid content-start gap-x-8 pt-10 pb-12 sm:pt-16 short:pt-6 lg:min-h-[calc(100svh-4rem-1px)] lg:grid-cols-12 lg:pt-[clamp(2rem,7vh,5rem)] lg:pb-24">
        {/* Landscape phones: headline left, lead and actions right, so the actions fit the first screen */}
        <div className="short:grid short:grid-cols-2 short:items-start short:gap-x-8 lg:col-span-8">
          <h1
            id="hero-title"
            className="text-[2.6rem] leading-[1.02] font-bold short:col-start-1 short:row-span-3 short:row-start-1 sm:text-[clamp(2.6rem,min(7.5vw,11svh),3.75rem)] lg:max-w-[13ch] lg:text-[clamp(3.25rem,4.7vw,4.5rem)] lg:leading-[0.98]"
          >
            {hero.headline}
          </h1>

          <p className="mt-6 max-w-xl lg:mt-8 text-lg leading-relaxed sm:text-xl short:col-start-2 short:row-start-1 short:mt-0 short:text-base">
            {hero.lead}
          </p>

          <div className="mt-8 flex lg:mt-9 flex-wrap items-center gap-x-8 gap-y-4 short:col-start-2 short:row-start-2 short:mt-5">
            <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base short:h-12">
              <HashLink href={hero.primaryCta.href}>{hero.primaryCta.label}</HashLink>
            </Button>
            <HashLink href={hero.secondaryCta.href} className="tap-target font-medium underline underline-offset-4 hover:text-accent">
              {hero.secondaryCta.label}
            </HashLink>
          </div>
          <p className="mt-5 text-sm lg:mt-6 text-muted-foreground short:col-start-2 short:row-start-3 short:mt-3">{site.availability}</p>
        </div>

        {/* Phones: the same box under the text, given room so the 3D stack stands in it at a readable size */}
        <figure
          data-scene-standin
          className="mt-14 flex sm:mt-20 h-[min(64svh,34rem)] flex-col short:hidden lg:col-span-4 lg:col-start-9 lg:mt-0 lg:block lg:h-auto lg:self-start"
        >
          <figcaption className="sr-only">The parts of the stack I&apos;ve worked on. Pick one to jump to it.</figcaption>
          <Strata className="border-b border-border" />
        </figure>
      </div>
    </section>
  );
}
