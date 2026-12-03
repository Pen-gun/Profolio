import styles from "./hero.module.css";

/**
 * Before and after, in one heading. The intro raises both lines out of masks; as the
 * prologue scrolls away a strike runs through the "before" line and it drifts off,
 * while the present holds (features/hero/components/hero-choreography.tsx).
 * The plain space between the lines keeps the heading's text a single sentence pair.
 */
export function HeroHeadline({ before, after }: { before: string; after: string }) {
  return (
    <h1
      id="hero-title"
      data-hero-title
      className="text-[2.6rem] leading-[1.02] font-bold sm:text-[clamp(2.6rem,min(7.5vw,11svh),3.75rem)] lg:text-[clamp(3.25rem,4.7vw,4.5rem)] lg:leading-[0.98]"
    >
      <span data-line="before" data-intro className="block text-muted-foreground">
        <span data-strike className={styles.strike}>
          {before}
        </span>
      </span>{" "}
      <span data-line="after" data-intro className="block">
        {after}
      </span>
    </h1>
  );
}
