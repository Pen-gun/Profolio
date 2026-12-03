import { containers } from "@/features/homelab/data/containers";
import { layers } from "@/features/story/data/layers";

export type BootLine = {
  /** "ok" passed, "--" not there yet (the layer I haven't reached) */
  status: "ok" | "--";
  text: string;
  /** Quieter second column, hidden on phones */
  note?: string;
};

/**
 * The boot log. Every line is true of this site or the server it talks about:
 * the seven layers of the story mount in order (the last one isn't built yet),
 * then the homelab's own services come up.
 */
export const bootLines: BootLine[] = [
  ...layers.map<BootLine>((l) => ({
    status: l.reached ? "ok" : "--",
    text: `mount /${l.id}`,
    note: l.reached ? l.tools.toLowerCase().replaceAll(" · ", ", ") : "not reached yet",
  })),
  { status: "ok", text: "starting nginx", note: "routing by host" },
  { status: "ok", text: "cloudflared: tunnel up, 0 inbound ports" },
  { status: "ok", text: `${containers.length} containers healthy` },
  { status: "ok", text: "reached target: prologue" },
];
