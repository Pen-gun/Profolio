import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
};

export function SectionHeading({ id, title, intro, className }: SectionHeadingProps) {
  return (
    <header className={cn("mb-10 max-w-2xl", className)}>
      <h2 id={`${id}-title`} className="text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-3 text-muted-foreground">{intro}</p>}
    </header>
  );
}
