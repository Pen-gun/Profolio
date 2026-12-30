import { SectionHeading } from "@/components/section-heading";
import { ProjectList } from "./project-list";

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 max-lg:short:py-12 sm:px-6 lg:py-20">
        <SectionHeading
          id="work"
          title="Projects"
          intro="Each one has a write-up: the problem, what I built, the security decisions, and what I still want to fix."
        />
        <ProjectList />
      </div>
    </section>
  );
}
