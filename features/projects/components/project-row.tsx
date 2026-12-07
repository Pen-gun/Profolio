import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/status-dot";
import type { Project } from "../types";

/** F-pattern row: title, then the outcome in strong type, then method and stack in quieter type. */
export function ProjectRow({ project }: { project: Project }) {
  return (
    <li data-rise className="group relative grid gap-3 py-8 sm:grid-cols-[1fr_auto] sm:gap-8">
      <div className="max-w-2xl">
        {project.featured && <p className="kicker mb-2 text-accent">Main project</p>}
        <h3 className="text-xl font-semibold sm:text-2xl">
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-lg">{project.outcome}</p>
        <p className="mt-1 text-muted-foreground">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.slice(0, 6).map((tool) => (
            <li key={tool}>
              <Badge>{tool}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3 sm:items-end sm:pt-2">
        {project.runningAt && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <StatusDot status="running" />
            {project.runningAt}
          </p>
        )}
        <span aria-hidden className="text-sm font-medium group-hover:underline group-hover:underline-offset-4">
          Read the case study
        </span>
      </div>
    </li>
  );
}
