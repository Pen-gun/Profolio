import { cn } from "@/lib/utils";
import { layers } from "../data/layers";

type StrataProps = {
  /** Index of the layer the story is on. -1 shows the whole map with nothing selected. */
  active?: number;
  /** Compact bands for the prologue map */
  size?: "sm" | "md";
  className?: string;
};

/**
 * The stack as a cross-section, like rock layers. Layers already passed are solid,
 * the current one carries the accent, the unreached one is dashed.
 * Pure markup, so it renders on the server and the descent drives it from the client.
 */
export function Strata({ active = -1, size = "md", className }: StrataProps) {
  return (
    <ol aria-label="Layers of the stack, top to bottom" className={cn("relative", className)}>
      {layers.map((layer, i) => {
        const isActive = i === active;
        const passed = active >= 0 && i < active;
        const ahead = active >= 0 && i > active;
        return (
          <li
            key={layer.id}
            aria-current={isActive ? "step" : undefined}
            className={cn(
              "relative grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-t px-3 transition-[background-color,color,opacity] duration-500",
              size === "sm" ? "py-2" : "py-3.5",
              !layer.reached && "border-dashed",
              isActive && "bg-accent-soft",
              passed && "bg-surface-2/70",
              ahead && "text-muted-foreground",
              !layer.reached && !isActive && "text-muted-foreground"
            )}
          >
            {/* The accent edge travels down with the story */}
            <span
              aria-hidden
              className={cn("absolute inset-y-0 left-0 w-[3px] bg-accent transition-transform duration-500 origin-top", isActive ? "scale-y-100" : "scale-y-0")}
            />
            <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn("font-display font-semibold", size === "sm" ? "text-base" : "text-lg", isActive && "text-accent")}>
              {layer.name}
              {!layer.reached && <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">not yet</span>}
            </span>
            <span className="hidden truncate text-right font-mono text-xs text-muted-foreground sm:block">{layer.tools}</span>
          </li>
        );
      })}
    </ol>
  );
}
