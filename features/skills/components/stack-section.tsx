import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/section-heading";
import { StatusDot } from "@/components/status-dot";
import { skills } from "../data/skills";

export function StackSection() {
  return (
    <section id="stack" data-scene-layer="cluster" aria-labelledby="stack-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 max-lg:short:py-12 lg:py-24 sm:px-6">
        <SectionHeading
          id="stack"
          title="Tools"
          className="mb-6 lg:mb-8"
        />

        <dl className="mb-8 flex lg:mb-10 flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Legend">
          <div className="flex items-center gap-2">
            <dt><StatusDot status="running" /></dt>
            <dd>Used at work or on my server</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt><StatusDot status="learning" /></dt>
            <dd>Still learning</dd>
          </div>
        </dl>

        {/* Two columns from 360px: a single column of thirty tools was two screens of bullets */}
        <div className="grid gap-x-6 gap-y-6 min-[360px]:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-4">
          {skills.map((group) => (
            <div key={group.area}>
              <h3 className="border-b border-border pb-2 font-sans text-base font-semibold tracking-normal max-sm:flex max-sm:min-h-[3.7rem] max-sm:items-end">{group.area}</h3>
              <ul className="mt-3 space-y-1.5">
                {group.tools.map((tool) => (
                  <li key={tool.name} className="flex items-center gap-2.5 max-sm:items-start max-sm:[&>span:first-child]:mt-[0.55em]">
                    <StatusDot status={tool.status === "production" ? "running" : "learning"} />
                    <span className={cn(tool.status === "learning" && "text-muted-foreground")}>
                      {tool.name}
                      <span className="sr-only">{tool.status === "production" ? " (used)" : " (learning)"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
