import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  /** Mono line above the title: chapter, dates, place. The machine's voice. */
  kicker?: string;
  intro?: React.ReactNode;
  className?: string;
};

export function SectionHeading({ id, title, kicker, intro, className }: SectionHeadingProps) {
  return (
    <header data-reveal className={cn("mb-12 max-w-3xl", className)}>
      {kicker && <p className="kicker mb-4">{kicker}</p>}
      <h2 id={`${id}-title`} className="text-4xl leading-[1.08] font-bold sm:text-5xl">
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
    </header>
  );
}
