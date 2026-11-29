import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { ProjectList } from "./project-list";

export function WorkSection() {
  return (
    <section id="work" data-story="Receipts" aria-labelledby="work-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeading
          id="work"
          kicker="Receipts · the work behind the story"
          title="Systems I built, shipped, then audited myself."
          intro="Each case study opens with what changed, then the security calls I made, excerpts from the actual repo, and what I'd flag if it landed in your review queue."
        />
        <ProjectList />
        <p className="mt-16 max-w-2xl text-lg">
          None of it needs an exotic stack. It&apos;s a short list of tools, plus a few I&apos;m still getting to
          know.{" "}
          <Link href="#stack" className="text-accent underline underline-offset-4">
            See the stack
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
