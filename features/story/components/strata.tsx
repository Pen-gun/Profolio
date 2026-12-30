import { cn } from "@/lib/utils";
import { layers } from "../data/layers";

/**
 * The stack as a cross-section. The layer I haven't worked on yet is dashed. Each band is a
 * button that scrolls to the matching section: plain markup with `data-jump-layer`, and
 * StrataScene handles the click (features/scene).
 */
export function Strata({ className }: { className?: string }) {
  return (
    <ol aria-label="Layers of the stack, top to bottom" className={cn("relative", className)}>
      {layers.map((layer, i) => (
        <li
          key={layer.id}
          className={cn(
            "relative flex items-baseline justify-between gap-4 border-t px-3 py-2 transition-colors max-lg:min-h-[2.8125rem]",
            !layer.reached && "border-dashed text-muted-foreground",
            "has-[[data-jump-layer]:hover]:bg-surface-2 has-[[data-jump-layer]:hover]:text-accent has-[[data-jump-layer]:focus-visible]:bg-surface-2 has-[[data-jump-layer]:focus-visible]:text-accent"
          )}
        >
          <button
            type="button"
            data-jump-layer={i}
            aria-label={`Go to ${layer.name}`}
            className="absolute inset-0 z-10 cursor-pointer outline-none"
          />
          <span className="font-display font-semibold">{layer.name}</span>
          <span className="truncate text-right text-sm text-muted-foreground">{layer.tools}</span>
        </li>
      ))}
    </ol>
  );
}
