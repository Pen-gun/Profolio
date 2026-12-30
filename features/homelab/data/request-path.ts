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
    node: "Router, no ports forwarded",
    kind: "wall",
    caption: "Then it hits my router, which forwards nothing. Nobody can connect to the server from outside.",
  },
  {
    node: "cloudflared",
    kind: "node",
    caption: "But cloudflared, running on the server, keeps a connection open out to Cloudflare. The request comes in over that.",
  },
  {
    node: "nginx",
    kind: "node",
    caption: "Nginx reads the domain and hands the request to the right container.",
  },
  {
    node: "project-management-app :3000",
    kind: "node",
    caption: "The app answers: Next.js and Prisma, in an image my GitHub Actions pipeline built and pushed to GHCR. The server only pulls and runs it.",
  },
  {
    kind: "aside",
    caption: "The database behind it never sees this path. It only talks to the app on their own Docker network, and DNS and the log viewer only answer my home network and my own devices.",
  },
];

/** Services that are deliberately off the public path, shown beside it. */
export const privateServices = [
  { name: "project-management-database", via: "Docker network" },
  { name: "dozzle", via: "Home network and tailnet" },
  { name: "pihole", via: "Home network and tailnet" },
];
