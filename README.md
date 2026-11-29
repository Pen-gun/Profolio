# Paras Limbu: DevOps & DevSecOps portfolio

A scroll-driven story: "I used to build screens. Now I run the server they live on."
The page descends through the stack one layer per chapter (screen, API, container, server,
network, security), peaks with a pinned walk of one request through my homelab, turns on an audit
of my own app, and ends on the layer I haven't reached yet. See `docs/STORY_PLAN.md` for the arc,
the psychology behind each beat, the motion rules and the anti-AI-feel checklist.

Live: https://profolio-neon-nine.vercel.app/

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, radix-ui primitives,
motion, lucide-react, react-icons, next-themes, sonner. Tests use Vitest, Playwright and axe.

## Project structure

The folder structure follows the same feature-based pattern as [project-management-inspired-by-jira](https://github.com/Pen-gun/project-management-inspired-by-jira), adapted for a portfolio rather than copied:

```
app/
  (portfolio)/            the site: layout, home page, projects/[slug] case studies
  api/health/             health route for Docker and deploys
  layout.tsx, error.tsx, not-found.tsx, sitemap.ts, robots.ts
components/               shared pieces: navbar, mobile-nav, footer, code-block, status-dot
components/ui/            primitives: button, badge, sheet, tabs, sonner
features/
  story/                  the stack layers, strata diagram, progress line, nav indicator (data/layers.ts)
  hero/                   prologue + the 20-second version   (data/hero.ts)
  journey/                chapters 1-3, the descent          (data/stages.ts, data/descent.ts)
  homelab/                chapter 4: pinned request path + container console (data/request-path.ts, data/containers.ts)
  audit/                  chapter 5: findings and fixes as a diff (data/audit.ts)
  pitch/                  interlude + fair questions         (data/pitch.ts)
  projects/               work list + case studies            (data/projects.ts)
  skills/                 stack, in production vs. learning   (data/skills.ts)
  contact/                chapter 6: the open ending + contact (data/ending.ts, data/education.ts)
hooks/                    cross-feature hooks (use-copy-to-clipboard)
lib/site.ts               name, links, email, resume path, nav: edit this first
tests/                    unit/ (Vitest) and e2e/ (Playwright)
docs/BUILD_PLAN.md        how the site was built, stage by stage
docs/STORY_PLAN.md        the storytelling pass: arc, psychology, motion, checklist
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

1. **verify**: lint, unit tests, build, then Playwright smoke, integration, accessibility and responsive tests (screenshots uploaded as an artifact).
2. **image** (on `main`): build, scan with Trivy (fails on fixable critical CVEs), push `:<sha>` and `:latest` to GHCR.
3. **deploy** (when the repo variable `DEPLOY_ENABLED=true`): join the tailnet, SSH in with a pinned host key,
   `docker compose pull && up -d`, then poll the container until it reports healthy, or fail with logs.

Deploy secrets: `TAILSCALE_AUTHKEY`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`, `REMOTE_SERVER`.

## Security headers

Set in `next.config.ts` for every route: CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, COOP, and no `X-Powered-By`.

## Tests

```bash
pnpm test        # Vitest: data integrity (slugs, links, evidence, pipeline order)
pnpm build
pnpm test:e2e    # Playwright against the production build
```

| Suite | File | What it proves |
| --- | --- | --- |
| Unit | `tests/unit/data.test.ts` | Content is valid: unique slugs, https links, no empty copy, sensitive services never public |
| Smoke | `tests/e2e/smoke.spec.ts` | Every route renders with zero console/CSP errors; health, sitemap, robots, 404, security headers |
| Integration | `tests/e2e/integration.spec.ts` | Container console (mouse and keyboard), nav, story hand-offs, tabs, case study → next, theme persistence, copy email, mobile menu |
| Accessibility | `tests/e2e/a11y.spec.ts` | axe WCAG 2.1 AA in light and dark: no serious or critical violations |
| Responsive | `tests/e2e/responsive.spec.ts` | 360 / 390 / 768 / 1024 / 1440 px: no horizontal overflow, correct nav, 40px tap targets, full-page screenshots |
