import { cn } from "@/lib/utils";
import { layers } from "../data/layers";

type StrataProps = {
  /** Index of the layer the story is on. -1 shows the whole map with nothing selected. */
  active?: number;
  /** Compact bands for the prologue map */
  size?: "sm" | "md";
  /**
   * A parent draws the highlight as one band that slides behind the layers
   * (see DescentGauge), so the layers themselves only change text colour.
   */
  marker?: boolean;
  /**
   * Each band becomes a button that scrolls to where the story reaches that layer.
   * Plain markup with `data-jump-layer`; StrataScene handles the click (features/scene).
   */
  jump?: boolean;
  className?: string;
};

/**
 * The stack as a cross-section, like rock layers. Layers already passed are solid,
 * the current one carries the accent, the unreached one is dashed.
 * Pure markup, so it renders on the server and the descent drives it from the client.
 */
export function Strata({ active = -1, size = "md", marker = false, jump = false, className }: StrataProps) {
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
              "relative grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-t px-3 transition-colors duration-300",
              // Fixed height so a sliding marker can line up with any band
              size === "sm" ? "py-2" : "h-[3.25rem]",
              !layer.reached && "border-dashed",
              !marker && isActive && "bg-accent-soft",
              !marker && passed && "bg-surface-2/70",
              ahead && "text-muted-foreground",
              !layer.reached && !isActive && "text-muted-foreground",
              jump && "has-[[data-jump-layer]:hover]:bg-surface-2 has-[[data-jump-layer]:hover]:text-accent has-[[data-jump-layer]:focus-visible]:bg-surface-2 has-[[data-jump-layer]:focus-visible]:text-accent"
            )}
          >
            {jump && (
              <button
                type="button"
                data-jump-layer={i}
                aria-label={`Go to layer ${i + 1}: ${layer.name}`}
                className="absolute inset-0 z-10 cursor-pointer outline-none"
              />
            )}
            {!marker && isActive && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-accent" />}
            <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <span className={cn("truncate font-display font-semibold", size === "sm" ? "text-base" : "text-lg", isActive && "text-accent")}>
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
