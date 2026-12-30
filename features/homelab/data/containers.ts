import type { Container, Exposure } from "../types";

export const exposureLabel: Record<Exposure, string> = {
  public: "Public, through the tunnel",
  internal: "Internal Docker network only",
  tailnet: "Tailnet only",
  lan: "Home network only",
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
    decision: "One entry point behind the tunnel. Apps never listen on the host directly, so adding an app means editing the Nginx config and opening nothing new.",
  },
  {
    name: "project-management",
    image: "ghcr.io/pen-gun/project-management-inspired-by-jira:version1.0",
    role: "A Jira-style project management app (Next.js + Prisma), deployed by my GitHub Actions pipeline.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx", "project-management :3000"],
    decision: "CI builds the image and the server pulls it from GHCR, so the server never builds code or holds the source.",
  },
  {
    name: "jl-autopart",
    image: "ghcr.io/pen-gun/jl-autopart:latest",
    role: "Website for JL Autoparts, a helmet and spare-parts shop in Satdobato, Lalitpur. A static Next.js export served by Nginx.",
    exposure: "public",
    path: ["Visitor", "Cloudflare edge", "cloudflared", "nginx", "jl-autopart :5000"],
    decision: "A static export has no server runtime and no database, so there is very little left to attack.",
  },
  {
    name: "postgres",
    image: "postgres",
    role: "PostgreSQL database for the project management app.",
    exposure: "internal",
    path: ["project-management", "postgres :5432"],
    decision: "Reachable only from containers on the same Docker network. Nothing outside the host can open a connection to it.",
  },
  {
    name: "pihole",
    image: "pihole/pihole",
    role: "DNS for the whole home network, blocking ads and trackers before they load.",
    exposure: "lan",
    path: ["Home devices", "pihole :53"],
    decision: "Answers DNS for the home network only. A cron watchdog I wrote restarts it automatically if its health check fails.",
  },
  {
    name: "vaultwarden",
    image: "vaultwarden/server",
    role: "Self-hosted password manager.",
    exposure: "tailnet",
    path: ["My devices", "Tailscale", "vaultwarden"],
    decision: "The most sensitive service on the box, so it isn't behind the public tunnel at all. Only devices on my tailnet can reach it.",
  },
  {
    name: "dozzle",
    image: "amir20/dozzle",
    role: "Live log viewer for every container.",
    exposure: "tailnet",
    path: ["My devices", "Tailscale", "dozzle"],
    decision: "Logs can leak internals, so the viewer is private to my tailnet.",
  },
];
