"use client";

import { useEffect, useRef } from "react";

import { gsap } from "../gsap";
import { duration, ease } from "../tokens";
import { useFinePointer, useReducedMotionPref } from "../use-media";

/** What the ring reacts to. `data-cursor="enter"` also shows that word inside the ring. */
const TARGETS = "a[href], button:not(:disabled), [role='button'], [role='tab'], summary, label[for], select, [data-cursor]";

/**
 * A dot on the pointer and a ring that trails it. An addition to the native cursor,
 * never a replacement: the system cursor stays, so text selection and inputs behave.
 * Fine pointers with motion allowed only; nothing renders on touch, reduced motion or the server.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  if (!fine || reduced) return null;
  return <CursorFollower />;
}

function CursorFollower() {
  const root = useRef<HTMLDivElement>(null);
  const dotWrap = useRef<HTMLDivElement>(null);
  const ringWrap = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const els = [root.current, dotWrap.current, ringWrap.current, ring.current, dot.current, label.current];
    if (els.some((el) => !el)) return;
    const [rootEl, dotWrapEl, ringWrapEl, ringEl, dotEl, labelEl] = els as HTMLElement[];

    const dotX = gsap.quickSetter(dotWrapEl, "x", "px") as (v: number) => void;
    const dotY = gsap.quickSetter(dotWrapEl, "y", "px") as (v: number) => void;
    const ringX = gsap.quickTo(ringWrapEl, "x", { duration: 0.45, ease: ease.soft });
    const ringY = gsap.quickTo(ringWrapEl, "y", { duration: 0.45, ease: ease.soft });

    let shown = false;
    let target: Element | null = null;
    let text = "";
    let pressed = false;

    const render = () => {
      const base = target ? (text ? 2.6 : 1.7) : 1;
      gsap.to(ringEl, { scale: base * (pressed ? 0.78 : 1), duration: duration.fast, ease: ease.soft, overwrite: "auto" });
      gsap.to(dotEl, { scale: target ? 0 : pressed ? 0.6 : 1, duration: duration.fast, ease: ease.soft, overwrite: "auto" });
      if (text) labelEl.textContent = text;
      gsap.to(labelEl, { autoAlpha: text ? 1 : 0, duration: duration.fast * 0.7, ease: ease.soft, overwrite: "auto" });
    };

    const show = (visible: boolean) => {
      if (shown === visible) return;
      shown = visible;
      gsap.to(rootEl, { autoAlpha: visible ? 1 : 0, duration: duration.fast * 0.6, overwrite: "auto" });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return show(false);
      dotX(e.clientX);
      dotY(e.clientY);
      if (shown) {
        ringX(e.clientX);
        ringY(e.clientY);
      } else {
        // Appear where the pointer is, not glide in from the corner
        ringX(e.clientX, e.clientX);
        ringY(e.clientY, e.clientY);
      }
      show(true);
    };

    const onOver = (e: PointerEvent) => {
      const next = (e.target as Element | null)?.closest?.(TARGETS) ?? null;
      if (next === target) return;
      target = next;
      const value = next?.getAttribute("data-cursor")?.trim() ?? "";
      text = value.length > 0 && value.length <= 8 ? value : "";
      render();
    };

    const onDown = () => {
      pressed = true;
      render();
    };
    const onUp = () => {
      pressed = false;
      render();
    };
    const onLeave = () => show(false);

    gsap.set(rootEl, { autoAlpha: 0 });
    gsap.set(labelEl, { autoAlpha: 0 });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      gsap.killTweensOf([rootEl, ringEl, dotEl, labelEl, ringWrapEl, dotWrapEl]);
    };
  }, []);

  // White under `difference` inverts whatever is beneath: dark on the light page, light on
  // the dark theme and the terminal panels. Fixed and out of flow, so no layout shift.
  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[60] mix-blend-difference"
      style={{ visibility: "hidden" }}
    >
      <div ref={ringWrap} className="absolute top-0 left-0">
        <div ref={ring} className="absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white" />
        <span
          ref={label}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] leading-none tracking-wide whitespace-nowrap text-white"
        />
      </div>
      <div ref={dotWrap} className="absolute top-0 left-0">
        <div ref={dot} className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      </div>
    </div>
  );
}
