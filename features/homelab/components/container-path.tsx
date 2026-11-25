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
                "rounded-md border px-2.5 py-1 text-sm",
                last ? "border-accent bg-accent-soft font-medium text-accent" : "border-border bg-surface"
              )}
            >
              {hop}
            </span>
            {!last && <ChevronRightIcon aria-hidden className="mx-1 size-4 text-muted-foreground" />}
          </li>
        );
      })}
    </ol>
  );
}
