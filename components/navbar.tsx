import { HashLink } from "@/components/hash-link";

import { navItems, site } from "@/lib/site";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <HashLink href="/" className="font-display text-lg font-semibold tracking-tight">
          {site.name}
        </HashLink>
        <div className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <li key={item.href}>
                <HashLink
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
                >
                  {item.label}
                </HashLink>
              </li>
            ))}
          </ul>
          <ThemeToggle />
          <MobileNav />
        </div>
      </nav>
    </header>
  );
}
