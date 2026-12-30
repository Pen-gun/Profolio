import { ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function ContainerPath({ hops }: { hops: string[] }) {
  return (
    <ol aria-label="Request path" className="flex flex-wrap items-center gap-y-2">
      {hops.map((hop, i) => {
        const last = i === hops.length - 1;
        return (
          <li key={hop} className="flex items-center">
            <span
              className={cn(
                "rounded-md border px-2.5 py-1 text-sm max-sm:px-2 max-sm:text-[0.8125rem]",
                last ? "border-accent bg-accent-soft font-medium text-accent" : "border-border bg-surface"
              )}
            >
              {hop}
            </span>
            {!last && <ChevronRightIcon aria-hidden className="mx-1 size-4 max-sm:mx-0.5 text-muted-foreground" />}
          </li>
        );
      })}
    </ol>
  );
}
