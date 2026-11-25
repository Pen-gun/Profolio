import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/status-dot";
import type { Project } from "../types";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="group relative grid gap-3 py-7 sm:grid-cols-[1fr_auto] sm:gap-8">
      <div className="max-w-2xl">
        <h3 className="text-xl font-semibold sm:text-2xl">
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 group-hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-muted-foreground">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.slice(0, 6).map((tool) => (
            <li key={tool}>
              <Badge>{tool}</Badge>
            </li>
          ))}
        </ul>
      </div>
      {project.runningAt && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground sm:pt-2">
          <StatusDot status="running" />
          {project.runningAt}
        </p>
      )}
    </li>
  );
}
