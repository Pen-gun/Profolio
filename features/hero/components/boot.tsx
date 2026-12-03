"use client";

import { useEffect, useRef, useState } from "react";

import { gsap } from "@/features/motion/gsap";
import { ease } from "@/features/motion/tokens";
import { getLenis, useLenis } from "@/features/motion/smooth-scroll";
import { bootLines } from "../data/boot";
import { BOOT_SEEN_KEY, bootActive, fontsReady, releaseArrival } from "../lib/arrival";
import styles from "./hero.module.css";

/** The counter never finishes sooner than this, so the log can be read as it goes by... */
const MIN_S = 1.6;
/** ...and never later than this, whatever the network is doing. The 3D scene is never waited for. */
const MAX_S = 3;

/** dmesg style: seconds since navigation, right-aligned in a fixed column. */
const stamp = (s: number) => `[${s.toFixed(3).padStart(9, " ")}]`;

/**
 * The server boots before the story starts. A full-screen log in the terminal palette
 * counts 000 to 100 against real readiness (web fonts, a minimum and a cap), then the
 * panel splits open from the middle and hands straight off to the hero intro.
 *
 * The overlay is in the server HTML but `display: none` unless the inline boot script
 * set `data-boot` on <html>: no JS, reduced motion, repeat visits and deep links never see it.
 */
export function Boot() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const lenis = useLenis();

  // Smooth scroll may start after the boot mounted (parent effects run last): hold it too
  useEffect(() => {
    if (!done && bootActive()) lenis?.stop();
  }, [lenis, done]);

  useEffect(() => {
    const el = root.current;
    if (!el || !bootActive()) {
      setDone(true);
      return;
    }
    const html = document.documentElement;
    try {
      sessionStorage.setItem(BOOT_SEEN_KEY, "1");
    } catch {}

    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);
    getLenis()?.stop();

    const q = <T extends Element>(sel: string) => [...el.querySelectorAll<T>(sel)];
    const counter = el.querySelector<HTMLElement>("[data-boot-count]")!;
    const bar = el.querySelector<HTMLElement>("[data-boot-bar]")!;
    const content = el.querySelector<HTMLElement>("[data-boot-content]")!;
    const seam = el.querySelector<HTMLElement>("[data-boot-seam]")!;
    const lines = q<HTMLElement>("[data-boot-line]");
    const stamps = lines.map((l) => l.querySelector<HTMLElement>("[data-boot-stamp]"));

    let fonts = false;
    fontsReady(MAX_S * 1000).then(() => (fonts = true));

    const t0 = performance.now();
    let p = 0;
    let shown = 0;
    let exiting = false;
    let exitTl: gsap.core.Timeline | null = null;

    const showLines = (upTo: number) => {
      while (shown < upTo) {
        const line = lines[shown];
        const s = stamps[shown];
        if (s) s.textContent = stamp(performance.now() / 1000);
        line.style.visibility = "visible";
        shown++;
      }
    };

    const render = () => {
      counter.textContent = String(Math.floor(p * 100)).padStart(3, "0");
      bar.style.transform = `scaleX(${p})`;
      // The last line ("reached target") waits for 100
      showLines(p >= 1 ? lines.length : Math.min(lines.length - 1, Math.floor(p * (lines.length - 1) + 0.6)));
    };

    const finish = () => {
      html.removeAttribute("data-boot");
      html.style.overflow = prevOverflow;
      getLenis()?.start();
      releaseArrival();
      setDone(true);
    };

    const exit = (fast = false) => {
      if (exiting) return;
      exiting = true;
      gsap.ticker.remove(tick);
      p = 1;
      render();

      const split = { v: 0 };
      const clip = () => {
        const a = 50 - 50 * split.v;
        const b = 50 + 50 * split.v;
        el.style.clipPath = `polygon(0% 0%,100% 0%,100% ${a}%,0% ${a}%,0% ${b}%,100% ${b}%,100% 100%,0% 100%)`;
      };

      // A beat on 100, the seam draws across, the log lifts away, the panel opens from the seam.
      // The hero starts rising while the panel is still opening: that overlap is the hand-off.
      const tl = gsap.timeline({ onComplete: finish });
      tl.addLabel("seam", fast ? 0 : 0.14)
        .to(content, { y: -14, autoAlpha: 0, duration: 0.32, ease: "power2.in" }, "seam")
        .fromTo(seam, { scaleX: 0 }, { scaleX: 1, duration: 0.34, ease: ease.inOut }, "seam")
        .add(clip, "seam+=0.3")
        .to(split, { v: 1, duration: 0.95, ease: ease.inOut, onUpdate: clip }, "seam+=0.3")
        .to(seam, { autoAlpha: 0, duration: 0.12 }, "seam+=0.34")
        .add(releaseArrival, "seam+=0.55");
      if (fast) tl.timeScale(1.4);
      exitTl = tl;
    };

    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      // Time alone can take the counter to 100 at MIN_S; until fonts are in it stalls near 90,
      // then the cap lets it finish at MAX_S no matter what
      const byTime = Math.min(1, t / MIN_S);
      const limit = fonts ? 1 : 0.9 + 0.1 * Math.max(0, Math.min(1, (t - MIN_S) / (MAX_S - MIN_S)));
      const target = Math.min(1 - Math.pow(1 - byTime, 1.7), limit);
      p += (target - p) * 0.22;
      if (target >= 1 && p > 0.995) p = 1;
      render();
      if (p >= 1) exit();
    };
    gsap.ticker.add(tick);

    const skip = () => exit(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", skip);

    return () => {
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", skip);
      gsap.ticker.remove(tick);
      exitTl?.kill();
      // Torn down mid-boot (dev remount, navigation): leave the page usable
      if (html.hasAttribute("data-boot")) {
        html.removeAttribute("data-boot");
        html.style.overflow = prevOverflow;
        getLenis()?.start();
        releaseArrival();
      }
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      aria-hidden
      className={`${styles.boot} fixed inset-0 z-[70] cursor-progress overflow-hidden bg-terminal text-terminal-foreground`}
    >
      <div data-boot-content className="mx-auto flex h-full max-w-6xl flex-col px-4 py-5 font-mono sm:px-6 sm:py-6">
        <div className="flex items-baseline justify-between gap-4 text-xs tracking-wide opacity-60">
          <span>/var/log/boot.log</span>
          <span className="pointer-coarse:hidden">esc to skip</span>
          <span className="hidden pointer-coarse:inline">tap to skip</span>
        </div>

        {/* Takes the height that is left; on short screens older lines scroll off the top, like a terminal */}
        <ol className="mt-4 flex min-h-0 flex-1 flex-col justify-end space-y-[0.2rem] overflow-hidden text-xs [mask-image:linear-gradient(to_bottom,transparent,#000_1.5rem)] leading-snug sm:text-[0.8125rem]">
          {bootLines.map((line) => (
            <li key={line.text} data-boot-line className="flex shrink-0 gap-3 overflow-hidden whitespace-nowrap sm:gap-4">
              <span data-boot-stamp className="hidden whitespace-pre tabular-nums opacity-45 sm:inline">
                {stamp(0)}
              </span>
              <span className={line.status === "ok" ? "text-[#7fe0b5]" : "opacity-45"}>[ {line.status} ]</span>
              <span className={line.status === "ok" ? "" : "opacity-45"}>{line.text}</span>
              {line.note && <span className="hidden opacity-45 md:inline">{line.note}</span>}
            </li>
          ))}
        </ol>

        <div className="mt-6 flex shrink-0 items-end justify-between gap-6 border-t border-terminal-foreground/15 pt-4 sm:mt-10 [@media(max-height:500px)]:mt-3 [@media(max-height:500px)]:pt-2">
          <p className="pb-2 text-xs leading-relaxed opacity-60">
            Paras Limbu
            <br />
            DevOps &amp; DevSecOps
          </p>
          <p className="flex items-start font-display leading-[0.8] font-bold tracking-[-0.04em] tabular-nums">
            <span data-boot-count className="text-[clamp(4rem,min(19vw,30svh),15rem)]">
              000
            </span>
            <span className="mt-[0.35em] ml-2 font-mono text-xs font-normal tracking-normal opacity-60">%</span>
          </p>
        </div>
      </div>

      {/* Progress along the very bottom edge */}
      <div data-boot-bar className={`${styles.bar} absolute inset-x-0 bottom-0 h-[3px] bg-accent`} />
      {/* Where the panel splits */}
      <div data-boot-seam className="absolute inset-x-0 top-1/2 h-px origin-center scale-x-0 bg-terminal-foreground/70" />
    </div>
  );
}
