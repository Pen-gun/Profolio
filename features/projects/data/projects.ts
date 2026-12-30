import type { Project, ProjectCategory } from "../types";

export const categoryLabel: Record<ProjectCategory, string> = {
  devops: "DevOps and security",
  fullstack: "Full-stack",
};

export const projects: Project[] = [
  {
    slug: "project-management",
    title: "Project management app",
    category: "devops",
    summary:
      "A Jira-style tracker (workspaces, projects, tasks, Admin/Member roles) running on my home server. GitHub Actions builds the image and deploys it over Tailscale.",
    outcome: "A push to master reaches production with no manual steps, and the server never sees source code.",
    runningAt: "my home server",
    problem:
      "The app itself (Next.js 16, a Hono API, Prisma and PostgreSQL, 177 commits) was already working, but I deployed it by hand: SSH in, pull, rebuild on the server. That was slow, easy to get wrong, and left source code and build tools on the server. I wanted a push to master to deploy itself, and a way to check on the server without logging in.",
    built: [
      "A GitHub Actions workflow with two jobs: CI builds and pushes the image to GHCR, CD deploys it.",
      "A multi-stage Dockerfile (base, deps, builder, runner) so the final image carries only the standalone Next.js output and the generated Prisma client.",
      "Deployment over SSH through a Tailscale tunnel to a server running Docker Compose: pull the new image, restart, then print status and recent logs.",
      "Health, readiness and liveness endpoints (/api/health, /api/ready, /api/live) for monitoring.",
      "Public traffic comes in through Cloudflare Tunnel and Nginx, with no ports open on my router. PostgreSQL sits on an internal Docker network the internet can't reach.",
      "Image uploads go straight to S3 with presigned URLs, and a Lambda function resizes them.",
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
    stack: ["GitHub Actions", "Docker", "GHCR", "Tailscale", "Cloudflare Tunnel", "Nginx", "Docker Compose", "AWS S3", "AWS Lambda", "Next.js", "Hono", "Prisma", "PostgreSQL"],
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
    slug: "eartone",
    title: "Eartone, an audiobook app",
    category: "devops",
    summary: "A free audiobook site with its own web app and API. GitHub Actions builds the images and deploys them to my home server.",
    outcome: "Every push to main builds three images and updates the running app without me logging in to the server.",
    runningAt: "my home server, with files on AWS S3",
    problem:
      "I wanted to run something with more moving parts than a single app: a web front end, a separate API, database migrations and large audio files. Each part has to be built, released in the right order and kept off the public internet unless it needs to be there.",
    built: [
      "A pnpm and Turborepo monorepo with a Next.js web app and a Hono API that share types and validation.",
      "One Dockerfile with separate targets for the web app, the API and the database migrations. The final images hold only built files and run as a non-root user.",
      "A GitHub Actions workflow that builds the three images side by side, pushes them to GHCR and deploys over SSH through Tailscale.",
      "Audio streaming from S3, with listening progress, bookmarks, reviews and a personal library.",
      "An import job that brings in public-domain books from LibriVox, with their audio and covers.",
      "A liveness check, and a readiness check that only passes when the database answers.",
    ],
    security: [
      "Only cover images are public. Audio is served through signed links that expire after an hour.",
      "Admin access is checked by permission, and only the seed script can create the super admin.",
      "Sign-up gives the same answer for new and existing emails, so it can't be used to find out who has an account.",
      "Request sizes are capped, and the API docs are switched off in production.",
    ],
    improveNext: [
      "Tag images with the commit SHA. Everything is :latest today, so there is no quick rollback.",
      "Replace the fixed 60-second sleep after a deploy with a check on /api/ready that fails the job.",
      "Pin the server's SSH host key instead of using StrictHostKeyChecking=no.",
      "Run the tests in CI before the images are built.",
    ],
    stack: ["GitHub Actions", "Docker", "GHCR", "Tailscale", "AWS S3", "Hono", "Next.js", "Prisma", "PostgreSQL", "Turborepo"],
    live: "https://eartone.paraslimbu.com.np",
    repo: "https://github.com/Pen-gun/audiobook",
    evidence: [
      {
        filename: ".github/workflows/docker-image.yml (excerpt)",
        code: `    - uses: docker/build-push-action@v7
      name: Build & push \${{ matrix.target }} image
      with:
        context: .
        file: ./Dockerfile
        target: \${{ matrix.target }}
        build-args: \${{ matrix.buildArgs }}
        tags: ghcr.io/pen-gun/eartone-\${{ matrix.target }}:latest
        push: true
        cache-from: type=gha,scope=\${{ matrix.target }}
        cache-to: type=gha,scope=\${{ matrix.target }},mode=max`,
      },
      {
        filename: "Dockerfile (excerpt)",
        code: `FROM node:22-alpine AS api
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=api-builder /app/apps/api/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]`,
      },
    ],
  },
  {
    slug: "jl-autopart",
    title: "JL Autoparts website",
    category: "devops",
    summary: "A static site for a helmet and spare-parts shop in Satdobato, Lalitpur, served from my home server.",
    outcome: "The shop has a website with no hosting bill and no database or server code to maintain.",
    runningAt: "my home server",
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
    title: "Homelab",
    category: "devops",
    summary: "One Linux server that runs this site, two web apps I built, a shop's website and a few private services. No inbound ports are open.",
    outcome: "Public apps share a server with private services like my password manager, and the router forwards nothing.",
    runningAt: "one Linux box in Lalitpur",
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
      "Move from Docker Compose to Kubernetes (k3s) for rollouts and restarts.",
      "Add Prometheus and Grafana for metrics and alerting.",
      "Describe the setup in Terraform and Ansible, so the whole server can be rebuilt from a repo.",
    ],
    stack: ["Linux", "Docker", "Docker Compose", "Cloudflare Tunnel", "Nginx", "Tailscale", "Pi-hole", "Vaultwarden", "Dozzle"],
    seeAlso: { label: "See the container list", href: "/#homelab" },
    evidence: [],
  },
  {
    slug: "pihole-watchdog",
    title: "Container watchdog",
    category: "devops",
    summary: "A Bash script on cron that checks container health every 5 minutes and restarts anything that failed.",
    outcome: "Failed containers come back on their own within 5 minutes, with a log of every restart.",
    runningAt: "my home server, every 5 minutes",
    problem:
      "Pi-hole answers DNS for every device in the house. If its container fails, the whole network loses name resolution until someone restarts it.",
    built: [
      "A Bash watchdog that reads each container's Docker health status.",
      "Automatic restart of any container reported unhealthy or stopped.",
      "A cron schedule every 5 minutes, with timestamped logs of every check and restart.",
    ],
    security: ["Restarts are logged with timestamps, so I can see what was restarted and when."],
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
    title: "Compose stacks that wait for the database",
    category: "devops",
    summary: "Docker Compose stacks where migrations wait for PostgreSQL to report healthy, and the API waits for the migrations.",
    outcome: "Services start in the right order every time, with no manual restarts.",
    problem:
      "In a multi-service app the API can start before the database accepts connections, crash, and need a manual restart.",
    built: [
      "Docker Compose configs for Node.js + PostgreSQL (+ React) apps, with a private bridge network and persistent volumes.",
      "Health checks on the database and the API: pg_isready and an HTTP request to /api/ready.",
      "Ordered startup with depends_on conditions: healthy database, then migrations, then the API.",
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
        code: `  migrate:
    depends_on:
      database:
        condition: service_healthy
    restart: "no"

  database:
    image: postgres:15.3-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER} -d \${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 10`,
      },
    ],
  },
  {
    slug: "himalayan-pharma-works",
    title: "Himalayan Pharma Works",
    category: "fullstack",
    summary: "A production e-commerce app with a rate-limited REST API and a React 19 frontend.",
    outcome: "A storefront API with rate limiting, security headers and role-based access, and a frontend under 115 KB gzipped.",
    problem: "An e-commerce store where customers and admins share one API, so it needed access control and protection against abuse.",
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
