"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { scrollToLayer } from "@/features/story/lib/scroll-to-layer";
import type { StrataSceneHandle } from "../lib/engine";

/**
 * The hero's stack in WebGL. It covers the hero from behind and scrolls away with it.
 *
 * Aria-hidden and never takes pointer events itself. Its slabs are still clickable: clicks in
 * the hero are hit-tested against the stack (see `pick`), and each slab scrolls the page to its
 * layer. Keyboard and screen-reader users get the same jumps from the hero's 2D strata buttons
 * (`[data-jump-layer]`), which light up the matching slab. three.js is loaded on the client only,
 * after hydration, so it stays out of the server bundle and the first JS chunk. No WebGL means
 * no scene, and the 2D list stays.
 */
export function StrataScene() {
  const home = usePathname() === "/";
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<StrataSceneHandle | null>(null);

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

  // Layer jumps: the 2D strata buttons and the 3D slabs
  useEffect(() => {
    if (!home) return;
    const root = document.documentElement;
    /** Clicks that belong to something else in the hero: its links, buttons and text */
    const IGNORE = "a, button, input, textarea, select, label, [role='button'], p, h1, h2";

    const slabAt = (e: MouseEvent) => {
      const engine = engineRef.current;
      if (!engine || root.dataset.scene !== "live") return -1;
      const target = e.target as Element | null;
      if (!target?.closest("#top") || target.closest(IGNORE)) return -1;
      return engine.pick(e.clientX, e.clientY);
    };

    const setHover = (i: number) => {
      engineRef.current?.setHover(i);
      if (i >= 0) root.setAttribute("data-slab-hover", "");
      else root.removeAttribute("data-slab-hover");
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const button = (e.target as Element | null)?.closest<HTMLElement>("[data-jump-layer]");
      const i = button ? Number(button.dataset.jumpLayer) : slabAt(e);
      if (!(i >= 0)) return;
      if (!button && window.getSelection()?.toString()) return;
      e.preventDefault();
      setHover(-1);
      scrollToLayer(i);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setHover(slabAt(e));
    };
    // Tabbing through the 2D buttons (invisible once the 3D stack is live) lights up the slab
    const onFocus = (e: FocusEvent) => {
      const button = (e.target as Element | null)?.closest<HTMLElement>("[data-jump-layer]");
      setHover(button ? Number(button.dataset.jumpLayer) : -1);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("focusin", onFocus);
      root.removeAttribute("data-slab-hover");
    };
  }, [home]);

  if (!home) return null;
  return <div ref={containerRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden" />;
}
