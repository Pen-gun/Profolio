"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/status-dot";
import { containers, exposureLabel } from "../data/containers";
import { ContainerPath } from "./container-path";

const BOOT_STEP_MS = 170;

/**
 * The page's one orchestrated moment: containers come up one by one, like
 * `docker compose up`. After that, things move only when you click.
 */
export function HomelabConsole() {
  const reduceMotion = useReducedMotion();
  const [booted, setBooted] = useState(0);
  const [selected, setSelected] = useState("project-management");

  useEffect(() => {
    const id = window.setInterval(
      () => {
        setBooted((n) => {
          if (n >= containers.length) {
            window.clearInterval(id);
            return n;
          }
          return reduceMotion ? containers.length : n + 1;
        });
      },
      reduceMotion ? 0 : BOOT_STEP_MS
    );
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const current = containers.find((c) => c.name === selected) ?? containers[0];
  const allUp = booted >= containers.length;

  return (
    <div className="overflow-hidden max-lg:short:grid max-lg:short:grid-cols-2 rounded-xl border border-border bg-surface shadow-[0_24px_60px_-36px_rgb(22_32_58/0.5)]">
      <div className="bg-terminal px-4 py-3 max-lg:short:col-span-2">
        <p className="font-mono text-xs text-terminal-foreground/75" aria-live="polite">
          {allUp ? `$ docker ps   # ${containers.length} containers up` : "$ docker compose up -d"}
        </p>
      </div>

      <ul aria-label="Containers on my homelab server" className="divide-y divide-border font-mono text-sm">
        {containers.map((c, i) => {
          const up = i < booted;
          const isSelected = c.name === selected;
          return (
            <li key={c.name}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(c.name)}
                className={cn(
                  "flex w-full items-center gap-3 max-lg:min-h-11 px-4 py-2.5 text-left transition-colors focus-visible:outline-offset-[-2px]",
                  isSelected ? "bg-accent-soft" : "hover:bg-surface-2"
                )}
              >
                <StatusDot status={up ? "running" : "queued"} />
                <span className={cn("min-w-0 flex-1 truncate", isSelected && "font-medium text-accent")}>{c.name}</span>
                <span className="hidden max-w-[15rem] truncate text-xs text-muted-foreground xl:inline">{c.image}</span>
                <span className={cn("w-16 shrink-0 text-right text-xs", up ? "text-running" : "text-muted-foreground")}>
                  {up ? "Up" : "Starting"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-border p-4 sm:p-5 max-lg:short:border-t-0 max-lg:short:border-l">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.name}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-3"
            data-testid="container-detail"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="font-sans text-base font-semibold tracking-normal">{current.name}</h3>
              <span className="text-xs text-muted-foreground">{exposureLabel[current.exposure]}</span>
            </div>
            <p className="text-sm">{current.role}</p>
            <ContainerPath hops={current.path} />
            <p className="border-l-2 border-accent pl-3 text-sm text-muted-foreground">{current.decision}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
