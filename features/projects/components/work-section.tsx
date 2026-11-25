import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { ProjectList } from "./project-list";

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading
          id="work"
          title="The evidence"
          intro="Each case study covers the problem, what I built, the security decisions behind it, real excerpts from the repo, and what I'd fix next."
        />
        <ProjectList />
        <p className="mt-16 max-w-2xl text-lg">
          All of this runs on a small set of tools, some I use in production every day and some I&apos;m still
          learning.{" "}
          <Link href="#stack" className="text-accent underline underline-offset-4">
            See the stack
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
