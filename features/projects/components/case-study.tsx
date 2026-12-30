import Link from "next/link";
import { FaGithub } from "react-icons/fa6";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/code-block";
import { HashLink } from "@/components/hash-link";
import { categoryLabel, getNextProject } from "../data/projects";
import type { Project } from "../types";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-3 border-t border-border py-8 md:py-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="min-w-0 max-w-2xl">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const next = getNextProject(project.slug);

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-16 max-lg:short:py-8">
      <HashLink href="/#work" className="tap-target inline-flex items-center gap-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
        All work
      </HashLink>

      <header className="mt-6 mb-10 max-w-3xl md:mt-8 md:mb-12">
        <p className="text-sm text-muted-foreground">{categoryLabel[project.category]}</p>
        <h1 className="mt-2 text-4xl leading-tight font-bold sm:text-5xl">{project.title}</h1>
        {/* Outcome before method: the eye lands on the result first */}
        <p className="mt-6 text-xl leading-snug">
          <span className="sr-only">Outcome: </span>
          {project.outcome}
        </p>
        <p className="mt-4 text-lg text-muted-foreground">{project.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.live && (
            <Button asChild className="max-lg:h-11">
              <a href={project.live} target="_blank" rel="noreferrer">
                Open the live app
              </a>
            </Button>
          )}
          {project.repo && (
            <Button asChild variant="outline" className="max-lg:h-11">
              <a href={project.repo} target="_blank" rel="noreferrer">
                <FaGithub aria-hidden />
                View the repo
              </a>
            </Button>
          )}
          {project.seeAlso && (
            <Button asChild variant="outline" className="max-lg:h-11">
              <HashLink href={project.seeAlso.href}>{project.seeAlso.label}</HashLink>
            </Button>
          )}
          {project.runningAt && (
            <span className="text-sm text-muted-foreground">Running on: {project.runningAt}</span>
          )}
        </div>
      </header>

      <Block title="The problem">
        <p>{project.problem}</p>
      </Block>
      <Block title="What I built">
        <List items={project.built} />
      </Block>
      {project.security.length > 0 && (
        <Block title="Security decisions">
          <List items={project.security} />
        </Block>
      )}
      {project.evidence.length > 0 && (
        <Block title="From the repo">
          <div className="space-y-6">
            {project.evidence.map((e) => (
              <CodeBlock key={e.filename} filename={e.filename} code={e.code} />
            ))}
          </div>
        </Block>
      )}
      {project.improveNext.length > 0 && (
        <Block title="What I'd fix next">
          <List items={project.improveNext} />
        </Block>
      )}
      <Block title="Stack">
        <ul className="flex flex-wrap gap-1.5">
          {project.stack.map((tool) => (
            <li key={tool}>
              <Badge>{tool}</Badge>
            </li>
          ))}
        </ul>
      </Block>

      <nav aria-label="Next case study" className="mt-4 border-t border-border pt-8 md:mt-10 md:pt-10">
        <p className="text-sm text-muted-foreground">Next case study</p>
        <Link href={`/projects/${next.slug}`} className="tap-target mt-1 inline-block font-display text-2xl font-semibold hover:text-accent sm:text-3xl">
          {next.title}
        </Link>
      </nav>
    </article>
  );
}
