"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

const noop = () => () => {};

/** False during SSR and the hydration pass, true after: the server can't know the theme. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const next = resolvedTheme === "dark" ? "light" : "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      className="max-lg:size-11"
      onClick={() => setTheme(next)}
      // Same label on server and first client render, then the real one
      aria-label={hydrated ? `Switch to ${next} theme` : "Toggle theme"}
    >
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  );
}
