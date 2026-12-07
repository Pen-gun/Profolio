import Link from "next/link";

import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/section-heading";
import { StatusDot } from "@/components/status-dot";
import { skills } from "../data/skills";

export function StackSection() {
  return (
    <section id="stack" data-story="Toolbelt" aria-labelledby="stack-title" className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading
          id="stack"
          kicker="Toolbelt"
          title="What I reach for, and what I'm still learning."
          intro="Green: I run it in production today. Amber: I'm learning it now. That line is more useful to you than a skill bar."
        />

        <dl className="mb-10 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Legend">
          <div className="flex items-center gap-2">
            <dt><StatusDot status="running" /></dt>
            <dd>In production</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt><StatusDot status="learning" /></dt>
            <dd>Learning now</dd>
          </div>
        </dl>

        {/* Two columns from 360px: a single column of thirty tools was two screens of bullets */}
        <div className="grid gap-x-6 gap-y-9 min-[360px]:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-4">
          {skills.map((group) => (
            <div key={group.area} data-rise>
              <h3 className="border-b border-border pb-2 font-sans text-base font-semibold tracking-normal max-sm:flex max-sm:min-h-[3.7rem] max-sm:items-end">{group.area}</h3>
              <ul className="mt-3 space-y-1.5">
                {group.tools.map((tool) => (
                  <li key={tool.name} className="flex items-center gap-2.5">
                    <StatusDot status={tool.status === "production" ? "running" : "learning"} />
                    <span className={cn(tool.status === "learning" && "text-muted-foreground")}>
                      {tool.name}
                      <span className="sr-only">{tool.status === "production" ? " (in production)" : " (learning)"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-16 max-w-2xl text-lg">
          The amber ones are where I&apos;m heading. Before you decide anything,{" "}
          <Link href="#questions" className="text-accent underline underline-offset-4">
            here are the questions you&apos;re probably asking
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
