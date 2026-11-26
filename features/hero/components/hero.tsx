import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { HashLink } from "@/components/hash-link";
import { StatusDot } from "@/components/status-dot";
import { employers, hero } from "../data/hero";
import { ProofBar } from "./proof-bar";

/**
 * Eye path (Z-pattern): availability -> headline -> promise -> Hire me,
 * then down into the proof bar. Accent colour is used only on the primary action.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-20">
      <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <StatusDot status="running" pulse className="mt-1.5" />
        <span>{site.availability}</span>
      </p>

      <h1 id="hero-title" className="mt-6 max-w-5xl text-[2.75rem] leading-[1.02] font-bold sm:text-7xl lg:text-[5.5rem]">
        <span className="block">{hero.headline[0]}</span>
        <span className="block">{hero.headline[1]}</span>
      </h1>

      <div className="mt-8 grid gap-8 pb-14 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
        <div className="max-w-xl">
          <p className="text-xl leading-relaxed sm:text-2xl">{hero.lead}</p>
          <p className="mt-3 text-muted-foreground">
            {site.name}, DevOps and DevSecOps engineer in {site.location}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild size="lg" variant="accent" className="h-14 px-8 text-base">
            <HashLink href={hero.primaryCta.href}>{hero.primaryCta.label}</HashLink>
          </Button>
          <HashLink href={hero.secondaryCta.href} className="font-medium underline decoration-border decoration-2 underline-offset-8 hover:decoration-foreground">
            {hero.secondaryCta.label}
          </HashLink>
        </div>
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
    </section>
  );
}
