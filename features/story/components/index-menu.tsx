"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { Dialog } from "radix-ui";
import { MenuIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { gsap } from "@/features/motion/gsap";
import { getLenis } from "@/features/motion/smooth-scroll";
import { duration, ease, stagger } from "@/features/motion/tokens";
import { useReducedMotionPref } from "@/features/motion/use-media";
import { chapterHref, chapters } from "../data/chapters";
import { READING_LINE } from "../lib/story-store";

/*
 * One menu, two doors: "Index" in the desktop nav, "Open menu" on phones.
 * The open state lives outside React so both triggers (rendered in different
 * places of the server-rendered navbar) and the dialog share it.
 */
type MenuState = { open: boolean; opener: HTMLElement | null; active: string | null };
let menu: MenuState = { open: false, opener: null, active: null };
const listeners = new Set<() => void>();

function setMenu(next: Partial<MenuState>) {
  menu = { ...menu, ...next };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const useMenuOpen = () => useSyncExternalStore(subscribe, () => menu.open, () => false);
const useActiveChapter = () => useSyncExternalStore(subscribe, () => menu.active, () => null);

/** The last chapter whose section has crossed the reading line. Null off the home page. */
function chapterInView() {
  const line = window.innerHeight * READING_LINE;
  let active: string | null = null;
  for (const c of chapters) {
    const el = document.getElementById(c.id);
    if (el && el.getBoundingClientRect().top <= line) active = c.id;
  }
  return active;
}

function openIndex(opener: HTMLElement) {
  setMenu({ open: true, opener, active: chapterInView() });
}

export function IndexMenuTrigger({ variant }: { variant: "desktop" | "phone" }) {
  const open = useMenuOpen();

  if (variant === "phone") {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => openIndex(e.currentTarget)}
      >
        <MenuIcon />
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => openIndex(e.currentTarget)}
      className="group hidden h-10 items-center gap-2 rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground md:inline-flex lg:px-3"
    >
      <span aria-hidden className="flex w-3.5 flex-col gap-[3px]">
        <span className="h-px w-full bg-current" />
        <span className="h-px w-2/3 bg-current transition-[width] group-hover:w-full" />
      </span>
      Index
    </button>
  );
}

/**
 * The full-screen table of contents (docs/IMMERSIVE_PLAN.md, stage 7).
 * Radix Dialog does the hard parts: focus trap, Escape, aria-modal, scroll lock.
 * GSAP only plays the wipe; closing waits for the reverse before unmounting.
 */
export function IndexMenu() {
  const open = useMenuOpen();
  const reduced = useReducedMotionPref();
  const timeline = useRef<gsap.core.Timeline | null>(null);
  /** True when the menu closes because a chapter link was followed: focus goes to the chapter, not back to the trigger. */
  const navigating = useRef(false);

  const close = useCallback(() => {
    const tl = timeline.current;
    if (reduced || !tl || tl.progress() === 0) {
      setMenu({ open: false });
      return;
    }
    tl.eventCallback("onReverseComplete", () => setMenu({ open: false }));
    tl.timeScale(2.6).reverse();
  }, [reduced]);

  // Lenis would keep smoothing wheel input under the panel; park it while the menu is up
  useEffect(() => {
    if (!open) return;
    navigating.current = false;
    getLenis()?.stop();
    return () => getLenis()?.start();
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        {/* Transparent: it exists for Radix's scroll lock and to catch stray clicks during the wipe */}
        <Dialog.Overlay className="fixed inset-0 z-50" />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (!navigating.current) menu.opener?.focus({ preventScroll: true });
          }}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-background text-foreground outline-none"
        >
          <IndexPanel
            reduced={reduced}
            timeline={timeline}
            onFollow={() => {
              navigating.current = true;
              // Lenis ignores scrollTo while stopped, and SmoothScroll handles this same click next
              getLenis()?.start();
            }}
            onClose={close}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const socials = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
];

function IndexPanel({
  reduced,
  timeline,
  onFollow,
  onClose,
}: {
  reduced: boolean;
  timeline: React.RefObject<gsap.core.Timeline | null>;
  onFollow: () => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const active = useActiveChapter();

  // Before first paint, so the rows never flash in their final place
  useLayoutEffect(() => {
    const el = root.current;
    const panel = el?.parentElement;
    if (reduced || !el || !panel) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        panel,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: duration.base, ease: ease.inOut }
      )
        .fromTo(
          "[data-rise]",
          { yPercent: 115 },
          { yPercent: 0, duration: duration.base, ease: ease.out, stagger: stagger.items },
          "-=0.3"
        )
        .fromTo(
          "[data-fade]",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: duration.fast, ease: ease.soft, stagger: stagger.items / 2 },
          "<0.15"
        );
      timeline.current = tl;
    }, el);
    return () => {
      timeline.current = null;
      ctx.revert();
    };
  }, [reduced, timeline]);

  return (
    <div ref={root} className="mx-auto flex min-h-full max-w-6xl flex-col px-4 sm:px-6">
      <div className="flex h-16 shrink-0 items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <Dialog.Title className="font-display text-lg font-semibold tracking-tight">Index</Dialog.Title>
          <p data-fade className="hidden font-mono text-xs text-muted-foreground sm:block">
            {chapters.length} stops, top to bottom
          </p>
        </div>
        <Dialog.Close asChild>
          <Button variant="ghost" className="-mr-2 h-10 gap-2 px-3 font-mono text-xs">
            Close
            <XIcon aria-hidden />
          </Button>
        </Dialog.Close>
      </div>

      <nav aria-label="Chapters" className="py-2">
        <ol className="border-b border-border">
          {chapters.map((c) => {
            const here = c.id === active;
            return (
              <li
                key={c.id}
                className="group relative grid grid-cols-[2.75rem_minmax(0,1fr)] items-baseline gap-x-3 border-t border-border py-[clamp(0.5rem,1.2vh,0.9rem)] sm:grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,25rem)] lg:gap-x-6"
              >
                <span
                  aria-hidden
                  data-fade
                  className={cn(
                    "font-mono text-xs tabular-nums transition-colors sm:text-sm",
                    here ? "text-accent" : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {c.number ?? <span className="inline-block h-px w-3 translate-y-[-0.3em] bg-current align-middle" />}
                </span>

                <a
                  href={chapterHref(c)}
                  data-cursor="enter"
                  aria-current={here ? "location" : undefined}
                  onClickCapture={onFollow}
                  onClick={onClose}
                  className="block min-w-0 rounded-sm after:absolute after:inset-0 after:content-['']"
                >
                  <span className="block overflow-hidden pb-[0.08em]">
                    <span
                      data-rise
                      className={cn(
                        "block font-display text-[clamp(1.6rem,min(4.4vw,4.9vh),3rem)] leading-[1.02] font-semibold tracking-[-0.025em] transition-[translate,color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-3",
                        here && "text-accent"
                      )}
                    >
                      {c.title}
                    </span>
                  </span>
                </a>

                <p
                  data-fade
                  className="narrator col-start-2 mt-1 text-[0.98rem] leading-snug text-muted-foreground lg:col-start-3 lg:mt-0 lg:text-right lg:text-lg"
                >
                  {here && <span className="mr-2 font-mono text-xs not-italic text-accent">you are here</span>}
                  {c.line}
                </p>
                {here && (
                  <span
                    aria-hidden
                    data-fade
                    className="absolute top-0 left-0 h-0.5 w-[2.75rem] -translate-y-px bg-accent sm:w-[4.5rem] lg:w-[5.5rem]"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div
        data-fade
        className="mt-auto flex flex-col gap-4 pt-5 pb-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="kicker">Write to me</p>
          <a
            href={`mailto:${site.email}`}
            data-cursor="write"
            className="mt-1 inline-block font-display text-xl font-semibold tracking-tight underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent sm:text-2xl"
          >
            {site.email}
          </a>
        </div>
        <ul aria-label="Elsewhere" className="flex gap-6 font-mono text-sm">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                data-cursor="open"
                className="inline-flex min-h-10 items-center text-muted-foreground transition-colors hover:text-accent"
              >
                {s.label}
                <span aria-hidden className="ml-1">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
