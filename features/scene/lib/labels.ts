import type { Layer } from "@/features/story/data/layers";

/** Label canvas size. The plane that carries it keeps the same aspect. */
export const LABEL_W = 2048;
export const LABEL_H = 216;

/**
 * One slab's label, white on transparent, laid out like a band of the 2D strata:
 * `Screen ........ React, Tailwind`. White so the material can tint it per state
 * and per theme without redrawing. `compact` drops the tool list for when the stack is
 * small on screen, where it could never be read.
 */
export function drawLabel(layer: Layer, family: string, compact = false): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_W;
  canvas.height = LABEL_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Text sits high, just under the slab's edge, so it reads as that slab's label
  const baseline = LABEL_H * 0.5;
  const pad = 36;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";

  // Compact: the whole stack is small on screen, so the name takes the room the tools had
  ctx.font = `500 ${compact ? 168 : 126}px ${family}`;
  ctx.fillText(layer.name, pad, baseline);
  let afterName = pad + ctx.measureText(layer.name).width;

  if (!layer.reached) {
    ctx.globalAlpha = 0.65;
    ctx.font = `400 62px ${family}`;
    ctx.fillText("not yet", afterName + 32, baseline);
    afterName += 32 + ctx.measureText("not yet").width;
  }

  if (compact) return canvas;

  ctx.globalAlpha = 0.85;
  ctx.font = `400 78px ${family}`;
  ctx.textAlign = "right";
  // A long tool list gives way to the name rather than overlap it
  const room = LABEL_W - pad - afterName - 80;
  ctx.fillText(layer.tools, LABEL_W - pad, baseline, Math.max(240, room));

  return canvas;
}
