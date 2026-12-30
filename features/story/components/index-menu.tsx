"use client";

import { useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { MenuIcon, XIcon } from "lucide-react";

import { menuItems, site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { getLenis } from "@/features/motion/smooth-scroll";

/** The phone menu. Radix Dialog handles the focus trap, Escape and scroll lock. */
export function IndexMenu() {
  const [open, setOpen] = useState(false);
  /** True when a link was followed: focus goes to the section, not back to the trigger. */
  const navigating = useRef(false);

  function onOpenChange(next: boolean) {
    // Lenis would keep smoothing wheel input under the panel; park it while the menu is up.
    // It also ignores scrollTo while stopped, so it has to run again before a link's click reaches it.
    if (next) {
      navigating.current = false;
      getLenis()?.stop();
    } else {
      getLenis()?.start();
    }
    setOpen(next);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" className="size-11 md:hidden" aria-label="Open menu">
          <MenuIcon />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        {/* Hidden behind the full-screen panel, but Radix only locks the page's scroll when there is an overlay */}
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background" />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          onCloseAutoFocus={(e) => navigating.current && e.preventDefault()}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-background px-4 pb-8 text-foreground outline-none sm:px-6"
        >
          <div className="flex h-16 shrink-0 items-center justify-between">
            <Dialog.Title className="font-display text-lg font-semibold tracking-tight">Menu</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Close menu">
                <XIcon />
              </Button>
            </Dialog.Close>
          </div>
          <nav aria-label="Sections">
            <ul className="border-b border-border">
              {menuItems.map((item) => (
                <li key={item.href} className="border-t border-border">
                  <a
                    href={item.href}
                    onClickCapture={() => {
                      navigating.current = true;
                      onOpenChange(false);
                    }}
                    className="block py-3.5 font-display text-2xl font-semibold hover:text-accent"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={`mailto:${site.email}`} className="tap-target mt-8 self-start underline underline-offset-4 hover:text-accent">
            {site.email}
          </a>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
