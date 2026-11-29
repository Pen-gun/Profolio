"use client";

import { useEffect, useState } from "react";

import { Strata } from "@/features/story/components/strata";
import { layerIndex, layers, type Layer } from "@/features/story/data/layers";

/**
 * The sticky strata beside the descent. Watches the steps in the same section and
 * moves the accent to the layer of whichever step crosses the middle of the screen.
 */
export function DescentGauge({ sectionId, initial }: { sectionId: string; initial: Layer["id"] }) {
  const [active, setActive] = useState(layerIndex(initial));

  useEffect(() => {
    const steps = document.querySelectorAll<HTMLElement>(`#${sectionId} [data-layer]`);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(layerIndex(entry.target.getAttribute("data-layer") as Layer["id"]));
        }
      },
      // A thin band across the middle of the viewport: one step at a time is "current"
      { rootMargin: "-45% 0px -50% 0px" }
    );
    steps.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [sectionId]);

  return (
    <figure>
      <figcaption className="kicker mb-3 flex justify-between">
        <span>Depth</span>
        <span>
          layer {active + 1} of {layers.length}
        </span>
      </figcaption>
      <Strata active={active} className="border-b border-border" />
    </figure>
  );
}
