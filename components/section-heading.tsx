import { cn } from "@/lib/utils";
import { HeadingReveal } from "@/features/motion/components/heading-reveal";

type SectionHeadingProps = {
  id: string;
  title: string;
  /** Mono line above the title: chapter, dates, place. The machine's voice. */
  kicker?: string;
  intro?: React.ReactNode;
  className?: string;
};

/**
 * Every section's opener. The text is server-rendered as is; `HeadingReveal` adds the
 * masked line reveal on top (and replaces the CSS `data-reveal` rise for headings).
 */
export function SectionHeading({ id, title, kicker, intro, className }: SectionHeadingProps) {
  return (
    <HeadingReveal className={cn("mb-12 max-w-3xl", className)}>
      {kicker && (
        <p data-heading-kicker className="kicker mb-4">
          {kicker}
        </p>
      )}
      {/* Masks get a little room below so descenders are not cut while the lines rise */}
      <h2
        id={`${id}-title`}
        className="text-4xl leading-[1.08] font-bold sm:text-5xl [&_.heading-line-mask]:-mb-[0.12em] [&_.heading-line-mask]:pb-[0.12em]"
      >
        {title}
      </h2>
      {intro && (
        <p data-heading-intro className="mt-5 max-w-2xl text-lg text-muted-foreground">
          {intro}
        </p>
      )}
    </HeadingReveal>
  );
}
