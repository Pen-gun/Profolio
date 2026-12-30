import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
};

export function SectionHeading({ id, title, intro, className }: SectionHeadingProps) {
  return (
    <header className={cn("mb-8 max-w-3xl lg:mb-12", className)}>
      <h2 id={`${id}-title`} className="text-4xl leading-[1.08] font-bold sm:text-5xl max-lg:short:text-4xl lg:text-[2.5rem]">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl lg:mt-5 text-lg text-muted-foreground">{intro}</p>}
    </header>
  );
}
