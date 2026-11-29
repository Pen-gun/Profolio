/**
 * One request to my project management app, told hop by hop. The pinned scene shows one step per
 * stretch of scroll. Facts match data/containers.ts: no inbound ports, outbound tunnel,
 * Nginx routing, images built in CI, private services off the public path.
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
    caption: "Someone opens my project management app: a Jira-style tool with workspaces, projects and tasks.",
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
    node: "project-management :3000",
    kind: "node",
    caption: "The app answers: Next.js and Prisma, in an image my GitHub Actions pipeline built and pushed to GHCR. The server never builds code. It only runs the version it's handed.",
  },
  {
    kind: "aside",
    caption: "The database behind it never sees this path. Postgres only talks to containers on the same internal network, and the password vault and log viewer only answer my own devices over Tailscale.",
  },
];

/** Services that are deliberately off the public path, shown beside it. */
export const privateServices = [
  { name: "vaultwarden", via: "tailnet" },
  { name: "dozzle", via: "tailnet" },
  { name: "postgres", via: "internal" },
  { name: "pihole", via: "LAN" },
];
