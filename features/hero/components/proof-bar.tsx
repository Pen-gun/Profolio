import { cn } from "@/lib/utils";
import { HashLink } from "@/components/hash-link";
import { proofStats } from "../data/hero";

/** Numbers are what the eye lands on after the headline, so each one links to its evidence. */
export function ProofBar() {
  return (
    <dl aria-label="Proof" className="grid grid-cols-2 border-t border-border lg:grid-cols-4">
      {proofStats.map((stat, i) => (
        <div
          key={stat.label}
          className={cn(
            "relative border-border py-6 pr-4",
            i % 2 === 1 && "border-l pl-4",
            i > 1 && "border-t lg:border-t-0",
            i > 0 && "lg:border-l lg:pl-6"
          )}
        >
          <dt className="sr-only">{stat.label}</dt>
          <dd>
            <HashLink href={stat.href} className="group block after:absolute after:inset-0">
              <span className="block font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">
                {stat.value}
              </span>
              <span className="mt-2 block text-sm text-muted-foreground group-hover:text-foreground">
                {stat.label}
              </span>
            </HashLink>
          </dd>
        </div>
      ))}
    </dl>
  );
}
