import Link from "next/link";

import type { Project } from "../types";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="group relative grid gap-x-10 gap-y-2 py-6 lg:py-7 md:grid-cols-[1fr_1.5fr]">
      <h3 className="text-xl font-semibold sm:text-2xl">
        <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
          {project.title}
        </Link>
      </h3>
      <div>
        <p>{project.summary}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          <span className="sr-only">Built with </span>
          {project.stack.slice(0, 6).join(", ")}
        </p>
      </div>
    </li>
  );
}
