import { SectionHeading } from "@/components/section-heading";
import { homelab } from "../data/homelab";
import { HomelabConsole } from "./homelab-console";
import { RequestJourney } from "./request-journey";

/** One request followed through the server, then the container list to click around in. */
export function HomelabSection() {
  return (
    <section id="homelab" data-scene-layer="network" aria-labelledby="homelab-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20 max-lg:short:pt-12 lg:pt-20">
        <SectionHeading id="homelab" title={homelab.title} intro={homelab.intro} />
        <RequestJourney />
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-16 sm:py-20 max-lg:short:py-12 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-20">
        <div className="max-w-xl lg:sticky lg:top-28">
          <h3 className="text-3xl leading-tight font-semibold">{homelab.consoleTitle}</h3>
          <p className="mt-4 text-lg lg:mt-5">{homelab.consoleIntro}</p>
          <ul className="mt-6 list-disc space-y-2 pl-5 text-muted-foreground">
            {homelab.upkeep.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <HomelabConsole />
      </div>
    </section>
  );
}
