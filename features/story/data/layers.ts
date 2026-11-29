/**
 * The spine of the story: the stack, top to bottom. Every job took me one layer
 * further down. The strata diagram, the nav indicator and the chapters all read
 * from this list, so the order here is the order of the story.
 */
export type Layer = {
  id: "screen" | "api" | "container" | "server" | "network" | "security" | "cluster";
  name: string;
  /** Shown in mono inside the band */
  tools: string;
  /** False for the layer I haven't reached yet */
  reached: boolean;
};

export const layers: Layer[] = [
  { id: "screen", name: "Screen", tools: "React · Tailwind", reached: true },
  { id: "api", name: "API", tools: "Express · MongoDB", reached: true },
  { id: "container", name: "Container", tools: "Dockerfile · Compose", reached: true },
  { id: "server", name: "Server", tools: "Linux · CI/CD", reached: true },
  { id: "network", name: "Network", tools: "Cloudflare Tunnel · Tailscale", reached: true },
  { id: "security", name: "Security", tools: "Audit · scrypt · rate limits", reached: true },
  { id: "cluster", name: "Cluster", tools: "Kubernetes · Terraform", reached: false },
];

export function layerIndex(id: Layer["id"]) {
  return layers.findIndex((l) => l.id === id);
}

/** The text the nav shows while a story section is on screen, e.g. "Layer 4 · Server". */
export function layerLabel(id: Layer["id"]) {
  const i = layerIndex(id);
  return `Layer ${i + 1} · ${layers[i].name}`;
}
