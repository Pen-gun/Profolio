/**
 * One request to JL Autoparts, told hop by hop. The pinned scene shows one step per
 * stretch of scroll. Facts match data/containers.ts: no inbound ports, outbound tunnel,
 * Nginx routing, static site, private services off the public path.
 */
export type PathStep = {
  /** Shown on the diagram. Absent for the closing step, which isn't a hop. */
  node?: string;
  kind: "node" | "wall" | "aside";
  caption: string;
};

export const requestPath: PathStep[] = [
  {
    node: "Visitor",
    kind: "node",
    caption: "Someone opens the JL Autoparts site, for a parts shop in Satdobato.",
  },
  {
    node: "Cloudflare edge",
    kind: "node",
    caption: "The request lands at Cloudflare, not at my house. My home IP isn't published anywhere.",
  },
  {
    node: "Router · 0 ports forwarded",
    kind: "wall",
    caption: "Then it hits my router, which forwards nothing. There's no open port to find, so this should be a dead end.",
  },
  {
    node: "cloudflared",
    kind: "node",
    caption: "It gets through anyway. cloudflared opened a connection out to Cloudflare first and keeps it open, so the traffic comes back in over that.",
  },
  {
    node: "nginx",
    kind: "node",
    caption: "Nginx reads the domain and hands the request to the right container. No app listens on the host directly.",
  },
  {
    node: "jl-autopart :5000",
    kind: "node",
    caption: "The shop's site answers. It's static files in an Nginx container: no server code, no database, very little to attack.",
  },
  {
    kind: "aside",
    caption: "Some things never go this way at all. The password vault and the log viewer only answer my own devices over Tailscale. The database only talks to the containers next to it.",
  },
];

/** Services that are deliberately off the public path, shown beside it. */
export const privateServices = [
  { name: "vaultwarden", via: "tailnet" },
  { name: "dozzle", via: "tailnet" },
  { name: "postgres", via: "internal" },
  { name: "pihole", via: "LAN" },
];
