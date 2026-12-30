import { SectionHeading } from "@/components/section-heading";
import { jobs } from "../data/jobs";

export function Experience() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 max-lg:short:py-12 sm:px-6 lg:py-20">
        <SectionHeading id="pipeline" title="Experience" />
        <ol className="border-b border-border">
          {jobs.map((job) => (
            <li
              key={job.org}
              data-scene-layer={job.layer}
              className="grid gap-x-10 gap-y-4 border-t border-border py-8 md:grid-cols-[1fr_1.5fr]"
            >
              <div>
                <h3 className="text-xl font-semibold sm:text-2xl">{job.title}</h3>
                <p className="mt-1">
                  {job.org}
                  {job.place && `, ${job.place}`}
                </p>
                <p className="mt-1 text-muted-foreground">{job.dates}</p>
              </div>
              <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
                {job.did.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
