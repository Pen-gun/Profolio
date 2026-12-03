/**
 * The scene draws with the page's own colour tokens (app/globals.css), so the shaft
 * changes with the theme toggle instead of keeping a palette of its own.
 */
export type ScenePalette = {
  background: string;
  foreground: string;
  accent: string;
  border: string;
  muted: string;
  dark: boolean;
};

const FALLBACK: ScenePalette = {
  background: "#eef2f5",
  foreground: "#16203a",
  accent: "#b01f47",
  border: "#c9d2dc",
  muted: "#4f5b73",
  dark: false,
};

/** Only hex and rgb() reach three.js, which warns on anything it can't parse. */
const SAFE = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|rgba?\([\d.,\s%]+\))$/i;

function token(style: CSSStyleDeclaration, name: string, fallback: string) {
  const value = style.getPropertyValue(name).trim();
  return SAFE.test(value) ? value : fallback;
}

export function readPalette(): ScenePalette {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  return {
    background: token(style, "--background", FALLBACK.background),
    foreground: token(style, "--foreground", FALLBACK.foreground),
    accent: token(style, "--accent", FALLBACK.accent),
    border: token(style, "--border", FALLBACK.border),
    muted: token(style, "--muted-foreground", FALLBACK.muted),
    dark: root.classList.contains("dark"),
  };
}

/** The page's mono family (next/font sets `--font-plex-mono` on <html>), or plain monospace. */
export function monoFamily() {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--font-plex-mono").trim();
  return value ? `${value}, monospace` : "monospace";
}
