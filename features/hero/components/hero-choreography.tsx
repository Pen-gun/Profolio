"use client";

import { useLayoutEffect } from "react";

import { gsap, ScrollTrigger, SplitText } from "@/features/motion/gsap";
import { DESKTOP_QUERY, ease, REDUCED_QUERY } from "@/features/motion/tokens";
import { arrivalGate, fontsReady } from "../lib/arrival";

/** Before the hero paints: React's layout effect on the client, nothing on the server. */
const useClientLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

const OPEN = "inset(0% 0% 0% 0%)";

/**
 * The prologue's entrance, and what scrolling does to it afterwards. Renders nothing:
 * it finds its parts in `section#top` by data attribute, so the hero stays a server
 * component and every word is in the HTML.
 *
 * Timeline (desktop, seconds from the hand-off; phones run it at 0.8x, with no tilt):
 *   0.00  kicker wipes in from the left
 *   0.04  "I used to build screens." rises word by word out of line masks
 *   0.20  "Now I run the server they live on." follows, overlapping
 *   0.35  the map on the right opens top to bottom
 *   0.50  the proof band is armed: it rises and counts up (65535 ports down to 0) when it enters
 *   0.55  lead lifts in; 0.68 the two actions; 0.80 availability
 *   1.10  scroll cue
 *   ~1.7  masks are removed (SplitText reverted), so the heading is plain text again
 * After that, desktop only: scrolling draws a strike through the "before" line, which
 * dims and drifts up while the "after" line holds.
 *
 * Reduced motion: nothing runs; everything is already in its final state.
 */
export function HeroChoreography() {
  useClientLayoutEffect(() => {
    const html = document.documentElement;
    const root = document.getElementById("top");
    if (!root || window.matchMedia(REDUCED_QUERY).matches) {
      html.classList.remove("hero-pending");
      return;
    }
    const desktop = window.matchMedia(DESKTOP_QUERY).matches;
    const k = desktop ? 1 : 0.8;

    const one = (sel: string) => root.querySelector<HTMLElement>(sel);
    const all = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
    const h1 = one("[data-hero-title]")!;
    const before = one('[data-line="before"]')!;
    const after = one('[data-line="after"]')!;
    const kicker = one('[data-intro="kicker"]');
    const map = one('[data-intro="map"]');
    const cue = one('[data-intro="cue"]');
    const ctas = all('[data-intro="cta"]');
    const rises = all('[data-intro="true"]:not([data-line])'); // lead, availability
    const band = one(".scene-solid");
    const proofs = all("[data-proof]");
    const outros = all("[data-outro]");
    const counts = all("[data-count]");

    let cancelled = false;
    let splits: SplitText[] = [];
    let intro: gsap.core.Timeline | null = null;

    const unsplit = () => {
      splits.forEach((s) => s.revert());
      splits = [];
      h1.removeAttribute("aria-label");
    };

    const ctx = gsap.context(() => {
      // Opacity, never autoAlpha: hidden-by-visibility links would stall anything that scrolls to them
      gsap.set([before, after], { opacity: 0 });
      if (kicker) gsap.set(kicker, { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(rises, { opacity: 0, y: 28, clipPath: "inset(0% 0% 40% 0%)" });
      gsap.set(ctas, { opacity: 0, y: 22 });
      if (map) gsap.set(map, { clipPath: "inset(0% 0% 100% 0%)" });
      if (cue) gsap.set(cue, { opacity: 0 });
      gsap.set([...outros, ...proofs], { opacity: 0, y: 24 });
      counts.forEach((c) => (c.textContent = c.dataset.countFrom ?? "0"));
    }, root);
    // From here on GSAP owns the hidden states; the CSS pre-paint ones (and their failsafe) step aside
    html.classList.remove("hero-pending");

    const playBand = () => {
      const tl = gsap.timeline({ defaults: { ease: ease.out } });
      tl.to(outros[0] ?? [], { opacity: 1, y: 0, duration: 0.8 }, 0)
        .to(proofs, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.08)
        .to(outros.slice(1), { opacity: 1, y: 0, duration: 0.8 }, 0.4);
      counts.forEach((c, i) => {
        const to = Number(c.dataset.count);
        const from = Number(c.dataset.countFrom ?? 0);
        const v = { n: from };
        tl.to(
          v,
          {
            n: to,
            duration: Math.abs(to - from) > 100 ? 1.6 : 1.1,
            ease: ease.out,
            onUpdate: () => (c.textContent = String(Math.round(v.n))),
            onComplete: () => (c.textContent = c.dataset.count ?? ""),
          },
          0.15 + i * 0.07
        );
      });
    };

    // The proof band plays once on entry; armed during the intro so it follows the headline
    const armBand = () => {
      if (band) ScrollTrigger.create({ trigger: band, start: "top 90%", once: true, onEnter: () => ctx.add(playBand) });
    };

    const armScroll = () => {
      if (!desktop) return;
      // The past gets struck out as you leave it; the present holds.
      // Queried now: reverting the split rebuilt the heading's inner nodes
      const strike = before.querySelector<HTMLElement>("[data-strike]");
      const past = gsap.timeline({
        scrollTrigger: { trigger: h1, start: 0, end: "+=380", scrub: 0.6 },
      });
      past
        .fromTo(strike, { backgroundSize: "0% 0.075em" }, { backgroundSize: "100% 0.075em", duration: 0.45, ease: "none" }, 0)
        .fromTo(before, { opacity: 1, y: 0 }, { opacity: 0.3, y: -40, duration: 0.65, ease: "power1.in" }, 0.35);
      if (cue) {
        gsap.fromTo(cue, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { start: 0, end: 160, scrub: true } });
      }
    };

    const settle = () => {
      // Masks off: the heading is one plain sentence pair again, for resizes and the scroll scrub
      unsplit();
      gsap.set([kicker, map, ...rises, ...ctas, before, after].filter(Boolean), { clearProps: "all" });
      ctx.add(armScroll);
    };

    (async () => {
      // Line breaks depend on the web fonts, so split only once they're in (or soon enough)
      await fontsReady(1500);
      if (cancelled) return;
      ctx.add(() => {
        const opts = { type: "lines,words", mask: "lines", aria: "hidden" } as const;
        splits = [SplitText.create(before, opts), SplitText.create(after, opts)];
        // The heading's name stays the sentence pair while its words are in pieces
        h1.setAttribute("aria-label", `${before.textContent?.trim()} ${after.textContent?.trim()}`);
        const masks = splits.flatMap((s) => s.masks);
        // Room for descenders (the y in "they"), so the masks never clip a glyph
        gsap.set(masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
        gsap.set(splits.flatMap((s) => s.words), {
          yPercent: 118,
          rotate: desktop ? 5 : 0,
          transformOrigin: "0% 100%",
        });
        gsap.set([before, after], { opacity: 1 });
      });

      // With a boot, this resolves as its panel starts to open: the headline rises through the gap
      await arrivalGate();
      if (cancelled) return;

      ctx.add(() => {
        const [sb, sa] = splits;
        const tl = gsap.timeline({ defaults: { ease: ease.out }, onComplete: settle });
        if (kicker) tl.to(kicker, { clipPath: OPEN, duration: 0.9 * k }, 0);
        tl.to(sb.words, { yPercent: 0, rotate: 0, duration: 1.15 * k, stagger: 0.045 * k }, 0.04 * k)
          .to(sa.words, { yPercent: 0, rotate: 0, duration: 1.15 * k, stagger: 0.04 * k }, 0.2 * k)
          .to(rises[0] ?? [], { opacity: 1, y: 0, clipPath: OPEN, duration: 1 * k }, 0.55 * k)
          .to(ctas, { opacity: 1, y: 0, duration: 0.9 * k, stagger: 0.08 * k }, 0.68 * k)
          .to(rises.slice(1), { opacity: 1, y: 0, clipPath: OPEN, duration: 0.9 * k }, 0.8 * k);
        if (map) tl.to(map, { clipPath: OPEN, duration: 1.3, ease: ease.inOut }, 0.35);
        if (cue) tl.to(cue, { opacity: 1, duration: 0.6 }, 1.1 * k);
        tl.add(() => ctx.add(armBand), 0.5 * k);
        intro = tl;
      });
    })();

    return () => {
      cancelled = true;
      intro?.kill();
      unsplit();
      ctx.revert();
    };
  }, []);

  return null;
}
