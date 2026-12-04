import { LeadText } from "@/components/lead-text";
import { SectionHeading } from "@/components/section-heading";
import { layerLabel } from "@/features/story/data/layers";
import { getStage } from "@/features/journey/data/stages";
import { homelab } from "../data/homelab";
import { HomelabConsole } from "./homelab-console";
import { RequestJourney } from "./request-journey";

/**
 * Chapter 5, the peak. First the story of one request (scroll drives it),
 * then the real container list to explore (clicks drive it).
 */
export function HomelabSection() {
  const stage = getStage("deploy");

  return (
    <section id="homelab" data-story={layerLabel(stage.layer)} data-scene-layer={stage.layer} aria-labelledby="homelab-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <SectionHeading id="homelab" kicker={homelab.kicker} title={homelab.title} intro={homelab.intro} />
        <RequestJourney />
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div data-reveal className="max-w-xl lg:sticky lg:top-28">
          <h3 className="text-3xl leading-tight font-semibold">{homelab.consoleTitle}</h3>
          <p className="mt-5 text-lg">{homelab.consoleIntro}</p>
          <ul className="mt-6 space-y-2 text-muted-foreground">
            {stage.did.slice(1).map((item) => (
              <li key={item} className="border-l border-border pl-4">
                <LeadText text={item} />
              </li>
            ))}
          </ul>
          <blockquote className="narrator mt-8 border-l-2 border-foreground pl-4 text-xl leading-snug sm:text-2xl">{stage.lesson}</blockquote>
        </div>
        <HomelabConsole />
      </div>
    </section>
  );
}
