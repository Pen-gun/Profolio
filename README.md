# Paras Limbu: DevOps & DevSecOps portfolio

A storytelling portfolio: the homelab I run today, how I got here (told as a CI pipeline),
case studies with real config excerpts, the tools I use, and what I'm looking for next.

Live: https://profolio-neon-nine.vercel.app/

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, radix-ui primitives,
motion, lucide-react, react-icons, next-themes, sonner. Tests use Vitest, Playwright and axe.

## Project structure

Same layout as [project-management-inspired-by-jira](https://github.com/Pen-gun/project-management-inspired-by-jira):

```
app/
  (portfolio)/            the site: layout, home page, projects/[slug] case studies
  api/health/             health route for Docker and deploys
  layout.tsx, error.tsx, not-found.tsx, sitemap.ts, robots.ts
components/               shared pieces: navbar, mobile-nav, footer, code-block, status-dot
components/ui/            primitives: button, badge, sheet, tabs, sonner
features/
  homelab/                hero + interactive container map   (data/containers.ts)
  journey/                career as a CI pipeline             (data/stages.ts)
  projects/               work list + case studies            (data/projects.ts)
  skills/                 stack, in production vs. learning   (data/skills.ts)
  contact/                what's next, contact, education     (data/education.ts)
hooks/                    cross-feature hooks (use-copy-to-clipboard)
lib/site.ts               name, links, email, resume path, nav: edit this first
tests/                    unit/ (Vitest) and e2e/ (Playwright)
docs/BUILD_PLAN.md        how the site was built, stage by stage
```

**To change content, edit the `data/` file of a feature.** Components never hold copy.

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm lint
pnpm build
```

## Run it like production

```bash
docker compose up -d --build     # http://127.0.0.1:4000
curl http://127.0.0.1:4000/api/health
```

The image is multi-stage, runs as a non-root user and has a HEALTHCHECK. Compose runs it with a
read-only filesystem, all Linux capabilities dropped and `no-new-privileges`.

## CI/CD (`.github/workflows/ci.yml`)

1. **verify**: lint, tests, build.
2. **image** (on `main`): build, scan with Trivy (fails on fixable critical CVEs), push `:<sha>` and `:latest` to GHCR.
3. **deploy** (when the repo variable `DEPLOY_ENABLED=true`): join the tailnet, SSH in with a pinned host key,
   `docker compose pull && up -d`, then poll the container until it reports healthy, or fail with logs.

Deploy secrets: `TAILSCALE_AUTHKEY`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`, `REMOTE_SERVER`.

## Security headers

Set in `next.config.ts` for every route: CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, COOP, and no `X-Powered-By`.
