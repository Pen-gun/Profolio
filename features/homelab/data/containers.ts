import type { Container, Exposure } from "../types";

export const exposureLabel: Record<Exposure, string> = {
  public: "Public, through the tunnel",
  internal: "Internal Docker network only",
  lan: "Home network and tailnet only",
};

export const containers: Container[] = [
  {
    name: "cloudflared",
    image: "cloudflare/cloudflared",
    role: "Cloudflare Tunnel. It opens an outbound connection to Cloudflare, so public traffic arrives without any open inbound port.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared"],
    decision: "The server's IP is never published and the router forwards nothing. If the tunnel goes down, nothing is left exposed.",
  },
  {
    name: "nginx",
    image: "nginx",
    role: "Reverse proxy. Routes each request to the right container by domain and path.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx"],
    decision: "One entry point behind the tunnel, so adding an app means editing the Nginx config and opening nothing new on the router.",
  },
  {
    name: "project-management",
    image: "app, postgres:16-alpine",
    role: "A Jira-style project management app (Next.js + Prisma), deployed by my GitHub Actions pipeline.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx", "project-management-app :3000"],
    decision: "The database publishes no port, so only the app can reach it. CI builds the image, so the server never holds the source.",
  },
  {
    name: "audiobook",
    image: "web, api, postgres:15-alpine",
    role: "Eartone, my audiobook app: a Next.js web app, a Hono API and a PostgreSQL database.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx", "audiobook-web :3001"],
    decision: "The database publishes no port. The audio files sit in S3, and the app hands out links that expire.",
  },
  {
    name: "portfolio",
    image: "ghcr.io/pen-gun/profolio:latest",
    role: "This site.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx", "portfolio :3000"],
    decision: "It runs with a read-only filesystem, no Linux capabilities and a non-root user.",
  },
  {
    name: "pihole",
    image: "pihole/pihole",
    role: "DNS for the whole home network, blocking ads and trackers before they load.",
    exposure: "lan",
    path: ["Home devices", "pihole :53"],
    decision: "It has no route in the public tunnel, so it only answers my home network and my own devices.",
  },
  {
    name: "dozzle",
    image: "amir20/dozzle",
    role: "Live log viewer for every container.",
    exposure: "lan",
    path: ["My devices", "Home network or Tailscale", "dozzle"],
    decision: "Logs can leak internals, so the viewer has no route in the public tunnel.",
  },
];
