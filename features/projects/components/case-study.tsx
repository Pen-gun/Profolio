import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react";
import { FaGithub } from "react-icons/fa6";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/code-block";
import { HashLink } from "@/components/hash-link";
import { LeadText } from "@/components/lead-text";
import { StatusDot } from "@/components/status-dot";
import { categoryLabel, getNextProject } from "../data/projects";
import type { Project } from "../types";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-3 border-t border-border py-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="min-w-0 max-w-2xl">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
      {items.map((item) => (
        <li key={item}>
          <LeadText text={item} />
        </li>
      ))}
    </ul>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const next = getNextProject(project.slug);

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <HashLink href="/#work" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        All work
      </HashLink>

      <header className="mt-8 mb-12 max-w-3xl">
        <p className="text-sm text-muted-foreground">{categoryLabel[project.category]}</p>
        <h1 className="mt-2 text-4xl leading-tight font-bold sm:text-5xl">{project.title}</h1>
        {/* Outcome before method: the eye lands on the result first */}
        <p className="mt-8 border-l-4 border-foreground pl-5 font-display text-2xl leading-snug font-semibold sm:text-3xl">
          <span className="sr-only">Outcome: </span>
          {project.outcome}
        </p>
        <p className="mt-6 text-lg text-muted-foreground">{project.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.live && (
            <Button asChild>
              <a href={project.live} target="_blank" rel="noreferrer">
                Open the live app
                <ArrowUpRightIcon aria-hidden />
              </a>
            </Button>
          )}
          {project.repo && (
            <Button asChild variant="outline">
              <a href={project.repo} target="_blank" rel="noreferrer">
                <FaGithub aria-hidden />
                View the repo
              </a>
            </Button>
          )}
          {project.seeAlso && (
            <Button asChild variant="outline">
              <HashLink href={project.seeAlso.href}>{project.seeAlso.label}</HashLink>
            </Button>
          )}
          {project.runningAt && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <StatusDot status="running" pulse />
              Running: {project.runningAt}
            </span>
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
          <p className="mb-3 text-muted-foreground">If I were reviewing this as someone else&apos;s pull request, I&apos;d flag these.</p>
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

      {/* Ask at the moment of highest interest: right after the proof */}
      <aside aria-label="Hire me" className="mt-6 flex flex-col gap-5 rounded-xl bg-terminal p-8 text-terminal-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <p className="max-w-xl font-display text-2xl leading-snug font-semibold sm:text-3xl">
          Want this kind of pipeline on your team?
        </p>
        <Button asChild size="lg" variant="accent" className="h-14 shrink-0 px-8 text-base">
          <HashLink href="/#contact">Hire me</HashLink>
        </Button>
      </aside>

      <nav aria-label="Next case study" className="mt-10 border-t border-border pt-10">
        <p className="text-sm text-muted-foreground">Next case study</p>
        <Link href={`/projects/${next.slug}`} className="mt-1 inline-block font-display text-2xl font-semibold hover:text-accent sm:text-3xl">
          {next.title}
        </Link>
      </nav>
    </article>
  );
}
