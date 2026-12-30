import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
};

export function SectionHeading({ id, title, intro, className }: SectionHeadingProps) {
  return (
    <header className={cn("mb-12 max-w-3xl", className)}>
      <h2 id={`${id}-title`} className="text-4xl leading-[1.08] font-bold sm:text-5xl lg:text-[2.5rem]">
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
    </header>
  );
}
