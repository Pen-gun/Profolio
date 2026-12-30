/**
 * The stack, top to bottom. The hero's list and the 3D scene both read this. Sections mark
 * the layer they cover with `data-scene-layer`, which is where a click on that layer goes.
 */
export type Layer = {
  id: "screen" | "api" | "container" | "server" | "network" | "security" | "cluster";
  name: string;
  tools: string;
  /** False for the layer I haven't worked on yet */
  reached: boolean;
};

export const layers: Layer[] = [
  { id: "screen", name: "Screen", tools: "React, Tailwind", reached: true },
  { id: "api", name: "API", tools: "Express, MongoDB", reached: true },
  { id: "container", name: "Container", tools: "Docker, Compose", reached: true },
  { id: "server", name: "Server", tools: "Linux, CI/CD", reached: true },
  { id: "network", name: "Network", tools: "Cloudflare Tunnel, Tailscale", reached: true },
  { id: "security", name: "Security", tools: "scrypt, rate limits", reached: true },
  { id: "cluster", name: "Cluster", tools: "Kubernetes, Terraform", reached: false },
];
