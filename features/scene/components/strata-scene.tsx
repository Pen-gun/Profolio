"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useStoryLayer } from "@/features/story/lib/story-store";
import type { StrataSceneHandle } from "../lib/engine";

/**
 * The shaft behind the home page: the seven-layer stack in WebGL, with the camera
 * following the story down through it (docs/IMMERSIVE_PLAN.md, stage 3).
 *
 * Purely visual, so it's aria-hidden and never takes pointer events. three.js is
 * loaded on the client only, after hydration, so it stays out of the server bundle and
 * the first JS chunk. No WebGL means no scene and nothing else changes.
 *
 * Seen through: the hero (`#top`) and any `.scene-window` section. Every other section
 * paints a solid surface over it (see globals.css), so body text never sits on motion.
 */
export function StrataScene() {
  const home = usePathname() === "/";
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<StrataSceneHandle | null>(null);
  const layer = useStoryLayer();

  useEffect(() => {
    const container = containerRef.current;
    if (!home || !container) return;
    let cancelled = false;
    const root = document.documentElement;

    const themeObserver = new MutationObserver(() => engineRef.current?.setTheme());

    import("../lib/engine")
      .then(({ createStrataScene }) => {
        if (cancelled) return;
        const engine = createStrataScene(container, {
          // Lets the hero hand its 2D map over to the 3D one (globals.css)
          onReady: () => root.setAttribute("data-scene", "live"),
        });
        if (!engine) return;
        engineRef.current = engine;
        themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
      })
      .catch(() => {
        // A failed chunk load just means no scene
      });

    return () => {
      cancelled = true;
      themeObserver.disconnect();
      engineRef.current?.dispose();
      engineRef.current = null;
      root.removeAttribute("data-scene");
    };
  }, [home]);

  // A still (reduced-motion) scene redraws only when the whole layer changes
  useEffect(() => {
    engineRef.current?.setLayer(layer);
  }, [layer]);

  if (!home) return null;
  return <div ref={containerRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" />;
}
