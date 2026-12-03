import { HashLink } from "@/components/hash-link";

import { navItems, site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/features/motion/components/magnetic";
import { IndexMenu, IndexMenuTrigger } from "@/features/story/components/index-menu";
import { LayerIndicator, StoryProgressLine } from "@/features/story/components/story-progress";

export function Navbar() {
  return (
    <>
      {/*
        Fixed, not sticky: with the page's scroll-padding-top, Chrome treats a sticky header's
        controls as hidden under that padding and scrolls the page ~half a screen every time one
        takes keyboard focus. Fixed elements never scroll the page into view. The spacer keeps
        the header's place in the flow.
      */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border/70 bg-background">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <HashLink href="/" className="tap-target shrink-0 font-display text-lg font-semibold tracking-tight">
              {site.name}
            </HashLink>
            <LayerIndicator />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ul className="hidden items-center md:flex">
              {navItems.map((item) => (
                <li key={item.href}>
                  <HashLink
                    href={item.href}
                    className="tap-target rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground lg:px-3"
                  >
                    {item.label}
                  </HashLink>
                </li>
              ))}
            </ul>
            {/* The whole table of contents, one click away */}
            <IndexMenuTrigger variant="desktop" />
            <ThemeToggle />
            {/* The one action, on every page and every width */}
            <Magnetic className="ml-1">
              <Button asChild variant="accent" size="sm" className="h-10 px-4">
                <HashLink href="/#contact">Hire me</HashLink>
              </Button>
            </Magnetic>
            <IndexMenuTrigger variant="phone" />
          </div>
        </nav>
        <StoryProgressLine />
        <IndexMenu />
      </header>
      <div aria-hidden className="h-[calc(4rem+1px)]" />
    </>
  );
}
