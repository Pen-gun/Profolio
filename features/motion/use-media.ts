"use client";

import { useSyncExternalStore } from "react";

import { DESKTOP_QUERY, FINE_POINTER_QUERY, REDUCED_QUERY } from "./tokens";

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

/**
 * A media query as React state. The server snapshot is the *calm* answer
 * (`serverValue`), so the first paint never assumes motion it may not get.
 */
export function useMedia(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribe(query),
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

/** True when the visitor asked for less motion. Server render assumes reduced. */
export const useReducedMotionPref = () => useMedia(REDUCED_QUERY, true);
export const useIsDesktop = () => useMedia(DESKTOP_QUERY, false);
export const useFinePointer = () => useMedia(FINE_POINTER_QUERY, false);

/** Full choreography: desktop, motion allowed. Pinning and horizontal tracks check this. */
export function useFullMotion() {
  const reduced = useReducedMotionPref();
  const desktop = useIsDesktop();
  return desktop && !reduced;
}
