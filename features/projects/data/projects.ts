import type { Project, ProjectCategory } from "../types";

export const categoryLabel: Record<ProjectCategory, string> = {
  devops: "DevOps and security",
  fullstack: "Full-stack",
};

export const projects: Project[] = [
  {
    slug: "project-management",
    title: "Project management app: shipped and run like production",
    category: "devops",
    featured: true,
    summary:
      "A Jira-style tracker (workspaces, projects, tasks, Admin/Member roles) that I build, ship and run myself: multi-stage Docker image, GitHub Actions to GHCR, deploy over Tailscale, live on my homelab.",
    outcome: "A push to master reaches production with no manual steps, and the server never sees source code.",
    runningAt: "Homelab, port 3000",
    problem:
      "The app itself (Next.js 16, a Hono API, Prisma and PostgreSQL, 177 commits) was the easy part. The hard part was everything after: deploying by hand meant SSH in, pull, rebuild on the server. That's slow, easy to get wrong, and it leaves source code and build tools on a production box. I wanted every push to master to reach production with no manual steps, and a server I could check on without logging in.",
    built: [
      "A GitHub Actions workflow with two jobs: CI builds and pushes the image to GHCR, CD deploys it.",
      "A multi-stage Dockerfile (base, deps, builder, runner) so the final image carries only the standalone Next.js output and the generated Prisma client.",
      "Deployment over SSH through a Tailscale tunnel to a server running Docker Compose: pull the new image, restart, then print status and recent logs.",
      "Health, readiness and liveness endpoints (/api/health, /api/ready, /api/live) for monitoring.",
      "Public traffic comes in through Cloudflare Tunnel and Nginx, with no ports open on my router. PostgreSQL sits on an internal Docker network the internet can't reach.",
      "The API is documented in Swagger.",
    ],
    security: [
      "SSH is only reachable inside my tailnet. The runner joins it with an auth key for the length of the job, so port 22 is never open to the internet.",
      "Registry credentials, the SSH key and the Tailscale key live in GitHub Actions secrets, never in the repo.",
      "The server only pulls images. It never sees source code or build tools.",
      "Self-audit, Nov 2026: scrypt password hashing, rate-limited auth, upload keys scoped to the caller, and no email addresses in logs.",
    ],
    improveNext: [
      "Pin the server's SSH host key in a secret instead of StrictHostKeyChecking=no.",
      "Replace the fixed 30-second sleep with a loop that polls /api/ready and fails the job if it never comes up.",
      "Tag images with the commit SHA as well as version1.0, so a rollback is one command.",
      "Add an image scan (Trivy) to CI and fail the build on critical CVEs.",
    ],
    stack: ["GitHub Actions", "Docker", "GHCR", "Tailscale", "Cloudflare Tunnel", "Nginx", "Docker Compose", "Next.js", "Hono", "Prisma", "PostgreSQL"],
    live: "https://project-management.paraslimbu.com.np",
    repo: "https://github.com/Pen-gun/project-management-inspired-by-jira",
    evidence: [
      {
        filename: ".github/workflows/docker-image.yml (excerpt)",
        code: `  CD:
    runs-on: ubuntu-latest
    needs: CI
    steps:
      - name: Tailscale
        uses: tailscale/github-action@v4
        with:
          authkey: \${{ secrets.TAILSCALE_AUTHKEY }}

      - name: Deploy over SSH via tailnet
        run: |
          ssh -o "StrictHostKeyChecking=no" \${{ secrets.REMOTE_SERVER }} << 'EOF'
          cd docker/project-management
          docker compose down
          docker compose pull
          docker compose up -d
          EOF`,
      },
      {
        filename: "Dockerfile (excerpt)",
        code: `FROM node:22-alpine AS base
FROM base AS deps
RUN pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public`,
      },
    ],
  },
  {
    slug: "jl-autopart",
    title: "JL Autoparts: a real shop, served from my homelab",
    category: "devops",
    summary: "A static Next.js site for a parts shop in Satdobato, containerised with Nginx and published through Cloudflare Tunnel.",
    outcome: "A real shop got a fast website customers can find on Google, with no hosting bill and almost nothing to attack.",
    runningAt: "Homelab, port 5000",
    problem:
      "JL Autoparts, a helmet, glove and spare-parts shop in Satdobato, Lalitpur, needed a website customers could find on Google and contact through WhatsApp, with no hosting bill and nothing for the owner to maintain.",
    built: [
      "A fully static Next.js export: plain HTML, CSS and JS, with no server runtime or database.",
      "A two-stage Dockerfile: build with Node, then serve the output from nginx:alpine.",
      "A GitHub Actions workflow that builds the image and publishes it to GHCR.",
      "Public access through Cloudflare Tunnel, with Nginx routing the domain to the container.",
      "Local-business structured data, plus one config file for phone, hours and map so the owner's details change in one place.",
    ],
    security: [
      "Static output means no server-side code paths and no database to attack.",
      "Exposed through an outbound-only tunnel: no port forwarding, and the home IP is never published.",
      "The runtime image is Nginx and static files only. Node and the build toolchain stay in the builder stage.",
    ],
    improveNext: [
      "Pin the image to a version tag instead of :latest so deploys are reproducible.",
      "Add security headers (CSP, HSTS, nosniff) to the Nginx config.",
    ],
    stack: ["Next.js", "Docker", "Nginx", "GHCR", "GitHub Actions", "Cloudflare Tunnel"],
    repo: "https://github.com/Pen-gun/jl_autopart",
    evidence: [
      {
        filename: "Dockerfile",
        code: `FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@11.17.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
ENV CI=true
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM nginx:alpine AS runner
COPY --from=builder /app/out /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 5000
CMD ["nginx", "-g", "daemon off;"]`,
      },
    ],
  },
  {
    slug: "homelab",
    title: "Homelab: 8+ containers on one Linux server",
    category: "devops",
    summary: "Two production web apps, PostgreSQL, Nginx, Pi-hole, Vaultwarden, Dozzle and Cloudflare Tunnel, with no open inbound ports.",
    outcome: "Two public apps and four private services on one box, with zero inbound ports open to the internet.",
    runningAt: "Lalitpur, Nepal",
    problem:
      "I wanted to run real workloads the way a company would (public apps, a database, internal tools) on my own hardware, without exposing my home network to the internet.",
    built: [
      "A Debian/Ubuntu server running everything as Docker containers.",
      "Cloudflare Tunnel (cloudflared) for public traffic, so the server IP is hidden and no ports are forwarded.",
      "Nginx as the single reverse proxy, routing to containers by domain and path.",
      "Pi-hole for network-wide DNS ad-blocking, Vaultwarden for passwords and Dozzle for live logs.",
      "A Tailscale mesh VPN for my own SSH access and for GitHub Actions deployments.",
    ],
    security: [
      "Services are split by exposure: public through the tunnel, private on the tailnet, LAN-only, or internal to Docker.",
      "The password manager and log viewer are never behind the public tunnel.",
      "PostgreSQL is only reachable on the internal Docker network.",
    ],
    improveNext: [
      "Move from Docker Compose to Kubernetes (k3s) for rollouts and self-healing.",
      "Add Prometheus and Grafana for metrics and alerting.",
      "Describe the setup in Terraform and Ansible, so the whole server can be rebuilt from a repo.",
    ],
    stack: ["Linux", "Docker", "Docker Compose", "Cloudflare Tunnel", "Nginx", "Tailscale", "Pi-hole", "Vaultwarden", "Dozzle"],
    seeAlso: { label: "Explore the live container map", href: "/#homelab" },
    evidence: [],
  },
  {
    slug: "pihole-watchdog",
    title: "Self-healing watchdog for Docker containers",
    category: "devops",
    summary: "A Bash script on cron that checks container health every 5 minutes and restarts anything that failed.",
    outcome: "Failed containers come back on their own within 5 minutes, with a log of every restart.",
    runningAt: "Homelab, every 5 minutes",
    problem:
      "Pi-hole answers DNS for every device in the house. If its container fails, the whole network loses name resolution until someone restarts it.",
    built: [
      "A Bash watchdog that reads each container's Docker health status.",
      "Automatic restart of any container reported unhealthy or stopped.",
      "A cron schedule every 5 minutes, with timestamped logs of every check and restart.",
    ],
    security: ["Restarts are logged with timestamps, so there's an audit trail of every intervention."],
    improveNext: ["Send an alert (for example a Discord or ntfy webhook) when a restart happens, instead of only logging it."],
    stack: ["Bash", "Docker", "cron", "Linux"],
    repo: "https://github.com/Pen-gun/bashscripting",
    evidence: [],
  },
  {
    slug: "log-rotation",
    title: "Log rotation and backup script",
    category: "devops",
    summary: "Finds logs older than 7 days, compresses them into timestamped archives and purges the originals.",
    outcome: "Disk usage stays bounded, with a record of every cleanup.",
    problem: "Logs on a long-running server grow without limit. Left alone, they fill the disk and take the services down with them.",
    built: [
      "A Bash script that finds logs older than 7 days and packs them into timestamped tar.gz archives.",
      "Purges the originals only after the archive is written.",
      "Error handling, plus a deployment log recording every cleanup run.",
    ],
    security: ["Every cleanup is logged, so I can always answer what was deleted and when."],
    improveNext: ["Ship archives off the server (S3 or another disk) so a disk failure doesn't take the backups with it."],
    stack: ["Bash", "tar", "cron", "Linux"],
    repo: "https://github.com/Pen-gun/bashscripting",
    evidence: [],
  },
  {
    slug: "multi-container-apps",
    title: "Multi-container apps with health-gated startup",
    category: "devops",
    summary: "Docker Compose stacks where the API only starts after PostgreSQL reports healthy.",
    outcome: "Services start in the right order every time, with no manual restarts.",
    problem:
      "In a multi-service app the API can start before the database accepts connections, crash, and need a manual restart.",
    built: [
      "Docker Compose configs for Node.js + PostgreSQL (+ React) apps, with a private bridge network and persistent volumes.",
      "Health checks on every service: pg_isready for the database, an HTTP check on /api/health for the API.",
      "Ordered startup: depends_on with condition service_healthy, so startup order is enforced rather than hoped for.",
    ],
    security: [
      "Services talk over a private bridge network.",
      "Credentials come from an env file that stays out of git.",
    ],
    improveNext: ["Stop publishing PostgreSQL's port on the host. The API reaches it by service name, so nothing else needs to."],
    stack: ["Docker Compose", "PostgreSQL", "Node.js", "Hono", "Prisma"],
    repo: "https://github.com/Pen-gun/audiobook",
    evidence: [
      {
        filename: "docker-compose.yml (excerpt, audiobook)",
        code: `  backend:
    depends_on:
      database:
        condition: service_healthy
    healthcheck:
      # Alpine node image has no curl; use node.
      test: ["CMD", "node", "-e", "fetch('http://localhost:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
      interval: 30s
      retries: 3

  database:
    image: postgres:15.3-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER} -d \${POSTGRES_DB}"]
      interval: 5s
      retries: 10`,
      },
    ],
  },
  {
    slug: "himalayan-pharma-works",
    title: "Himalayan Pharma Works",
    category: "fullstack",
    summary: "A production e-commerce app with a hardened REST API and a code-split React 19 frontend.",
    outcome: "A storefront API with rate limiting, security headers and role-based access, and a frontend under 115 KB gzipped.",
    problem: "An e-commerce store where customers and admins share one API, so access control and abuse protection had to be right from day one.",
    built: [
      "A REST API on Express and MongoDB with JWT auth and role-based access.",
      "A React 19 + TypeScript frontend with React Router 7 and TanStack Query, code-split to about 114 KB gzipped.",
      "Frontend deployed on Vercel.",
    ],
    security: ["Rate limiting, Helmet security headers and a strict CORS policy on the API.", "Role-based access for admin actions."],
    improveNext: [],
    stack: ["MongoDB", "Express", "React 19", "Node.js", "TypeScript", "TanStack Query", "Vercel"],
    live: "https://himalayan-pharma.vercel.app/",
    evidence: [],
  },
  {
    slug: "npip",
    title: "NPIP: Nepal Public Figure Intelligence Platform",
    category: "fullstack",
    summary: "Collects news and social mentions of Nepali public figures, scores their sentiment and streams live alerts.",
    outcome: "One dashboard instead of checking news sites, YouTube, RSS and social media one by one.",
    problem:
      "Following what is being said about a public figure in Nepal means checking news sites, YouTube, RSS and social media one by one.",
    built: [
      "Identity confirmation through Wikipedia, with disambiguation handling.",
      "Connectors for news, RSS, YouTube and social sources, run on a schedule.",
      "Deduplication and enrichment of every mention with sentiment, language and reach.",
      "Live alerts over Socket.IO, and PDF reports per project.",
    ],
    security: ["JWT-authenticated API."],
    improveNext: [],
    stack: ["Node.js", "Express", "MongoDB", "Socket.IO", "React", "TypeScript", "Chart.js"],
    live: "https://npip.vercel.app/",
    repo: "https://github.com/Pen-gun/NPIP",
    evidence: [],
  },
  {
    slug: "youtube-clone-backend",
    title: "YouTube clone backend",
    category: "fullstack",
    summary: "A modular REST API for video sharing, where I learned to structure a backend properly.",
    outcome: "A backend structure I still use: routes, controllers and middleware kept apart.",
    problem: "I wanted to understand how a real video platform's backend is organised, so I rebuilt one.",
    built: [
      "JWT authentication and Mongoose schemas for users, videos and interactions.",
      "A clean split between routes, controllers and middleware.",
      "Media uploads to Cloudinary.",
    ],
    security: ["Auth enforced in middleware, not repeated in each controller."],
    improveNext: [],
    stack: ["Node.js", "Express", "MongoDB", "JWT", "Cloudinary"],
    repo: "https://github.com/Pen-gun/Youtube",
    evidence: [],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** The next case study in reading order, so each page leads into another. */
export function getNextProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
