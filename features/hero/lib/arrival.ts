/**
 * Arrival: the boot log and the hero intro share one hand-off.
 *
 * A tiny inline script (BOOT_SCRIPT, rendered at the top of the hero) decides before
 * first paint whether this visit gets the boot, and marks <html>:
 *   - `hero-pending` class: JS will animate the hero in, so its parts may start hidden.
 *   - `data-boot` attribute: show the boot overlay.
 * Without JS neither is ever set, so the page is complete and nothing is hidden.
 */

/** sessionStorage key: the boot plays once per session. */
export const BOOT_SEEN_KEY = "pl:boot:v1";

/**
 * Runs during HTML parsing, before the hero paints. Kept small and defensive:
 * any failure leaves the page exactly as the server sent it.
 *
 * Skips the boot for: reduced motion, repeat visits this session, deep links (/#homelab),
 * arrivals from another page of this site, `?noboot`, and automated browsers
 * (`navigator.webdriver`) unless `?boot=1` asks for it. Reduced motion also skips the intro.
 */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement,l=location,s=l.search;if(l.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("hero-pending");var seen=null;try{seen=sessionStorage.getItem("${BOOT_SEEN_KEY}")}catch(e){}var inside=false;try{inside=!!document.referrer&&new URL(document.referrer).origin===l.origin&&new URL(document.referrer).pathname!=="/"}catch(e){}var force=/[?&]boot=1(&|$)/.test(s);if(seen||l.hash||inside||/[?&]noboot/.test(s)||(navigator.webdriver&&!force))return;d.setAttribute("data-boot","")}catch(e){}})();`;

/** True when this page load is showing the boot overlay. */
export function bootActive() {
  return typeof document !== "undefined" && document.documentElement.hasAttribute("data-boot");
}

let release: (() => void) | null = null;
let gate: Promise<void> | null = null;

/** Resolves when the hero may start its intro: right away without a boot, or as the boot panel opens. */
export function arrivalGate(): Promise<void> {
  if (!bootActive()) return Promise.resolve();
  if (!gate) gate = new Promise<void>((resolve) => (release = resolve));
  return gate;
}

/** Called by the boot when its panel starts to open (or when it is skipped or torn down). */
export function releaseArrival() {
  arrivalGate();
  release?.();
}

/** Resolves when the web fonts are in (line breaks depend on them), or after `cap` ms regardless. */
export function fontsReady(cap = 1200): Promise<void> {
  const fonts = typeof document !== "undefined" ? document.fonts : undefined;
  if (!fonts) return Promise.resolve();
  return Promise.race([fonts.ready.then(() => undefined), new Promise<void>((r) => setTimeout(r, cap))]);
}
