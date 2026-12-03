import type { Layer } from "@/features/story/data/layers";

/** Label canvas size. The plane that carries it keeps the same aspect. */
export const LABEL_W = 2048;
export const LABEL_H = 176;

/**
 * One slab's label, white on transparent, laid out like a band of the 2D strata:
 * `01  Screen ........ React · Tailwind`. White so the material can tint it per state
 * and per theme without redrawing.
 */
export function drawLabel(layer: Layer, index: number, family: string): HTMLCanvasElement {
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

  ctx.globalAlpha = 0.6;
  ctx.font = `400 52px ${family}`;
  ctx.fillText(String(index + 1).padStart(2, "0"), pad, baseline);

  ctx.globalAlpha = 1;
  ctx.font = `500 100px ${family}`;
  const nameX = pad + 130;
  ctx.fillText(layer.name, nameX, baseline);
  let afterName = nameX + ctx.measureText(layer.name).width;

  if (!layer.reached) {
    ctx.globalAlpha = 0.65;
    ctx.font = `400 50px ${family}`;
    ctx.fillText("not yet", afterName + 32, baseline);
    afterName += 32 + ctx.measureText("not yet").width;
  }

  ctx.globalAlpha = 0.75;
  ctx.font = `400 62px ${family}`;
  ctx.textAlign = "right";
  // A long tool list gives way to the name rather than overlap it
  const room = LABEL_W - pad - afterName - 80;
  ctx.fillText(layer.tools, LABEL_W - pad, baseline, Math.max(240, room));

  return canvas;
}
