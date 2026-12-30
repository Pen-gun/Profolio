# Paras Limbu: DevOps & DevSecOps portfolio

My portfolio site. It covers my work experience, the homelab I run at home, a security audit of my
own app, my projects, the tools I use, and how to contact me. The hero has a 3D view of the stack
(screen, API, container, server, network, security), and each layer links to the part of the page
about it.

The current plan for the copy and the motion is in [`docs/UNSLOP.md`](docs/UNSLOP.md). The other
files in `docs/` are older plans and stay as history.

Live: https://profolio-neon-nine.vercel.app/

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, radix-ui primitives, motion,
GSAP, Lenis, Three.js, lucide-react, react-icons, next-themes, sonner. Tests use Vitest,
Playwright and axe.

## Project structure

The folder structure follows the same feature-based pattern as [project-management-inspired-by-jira](https://github.com/Pen-gun/project-management-inspired-by-jira), adapted for a portfolio rather than copied:

```
app/
  (portfolio)/            the site: layout, home page, projects/[slug] case studies
  api/health/             health route for Docker and deploys
  layout.tsx, error.tsx, not-found.tsx, sitemap.ts, robots.ts
components/               shared pieces: navbar, footer, hash-link, section-heading, theme-toggle, code-block, status-dot
components/ui/            primitives: button, badge, sheet, tabs, sonner
features/
  hero/                   the headline, the lead and the actions (data/hero.ts)
  journey/                work experience: one entry per job (data/jobs.ts)
  homelab/                one request followed through the homelab, and the container list (data/request-path.ts, data/containers.ts)
  audit/                  findings and fixes of my own app, as a diff (data/audit.ts)
  pitch/                  the questions people ask, with answers (data/pitch.ts)
  projects/               work list and case studies (data/projects.ts)
  skills/                 tools, in production vs. still learning (data/skills.ts)
  contact/                contact links, email and education (data/education.ts)
  story/                  the stack layers and the phone menu (data/layers.ts, components/index-menu.tsx)
  scene/                  the 3D stack in the hero
  motion/                 smooth scrolling, GSAP setup, media query hooks
hooks/                    cross-feature hooks (use-copy-to-clipboard)
lib/site.ts               name, links, email, resume path, desktop nav and phone menu items: edit this first
tests/                    unit/ (Vitest) and e2e/ (Playwright)
docs/UNSLOP.md            the current plan for copy and motion
docs/BUILD_PLAN.md        history: how the site was built, stage by stage
docs/IMMERSIVE_PLAN.md    history: the earlier plan for the 3D and scroll work
docs/MOBILE_PLAN.md       history: the earlier plan for phones
docs/STORY_PLAN.md        history: an earlier storytelling pass, replaced by UNSLOP.md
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

## CI/CD

Not set up yet. Deployment will be added later; until then, run the checks locally:
`pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm exec vitest run`, `pnpm build`, `pnpm exec playwright test`.

## Security headers

Set in `next.config.ts` for every route: CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, COOP, and no `X-Powered-By`.

## Tests

```bash
pnpm exec playwright install chromium   # once, on a new machine
pnpm test        # Vitest: data checks (links, jobs, projects, audit, questions, skills)
pnpm build
pnpm test:e2e    # Playwright against the production build
```

The end-to-end tests start the production server with `pnpm start` on port 3100 by default. To run
them on another port, set `E2E_PORT`, for example `E2E_PORT=3103 pnpm test:e2e`. Use this when
another checkout already has a server on 3100. Outside CI, an existing server on the chosen port is
reused.

| Suite | File | What it proves |
| --- | --- | --- |
| Unit | `tests/unit/data.test.ts` | Content is valid: https profile links, nav and phone menu point at real sections, unique job orgs, every job on a known layer, unique slugs, container and tool data, the audit says four problems and lists four fixes, every question ends in "?" and has an answer |
| Smoke | `tests/e2e/smoke.spec.ts` | Every route renders with zero console/CSP errors; the old case-study URL redirects; health, sitemap, robots, 404, security headers |
| Arrival | `tests/e2e/arrival.spec.ts` | The headline is there on first load and the page scrolls at once; with reduced motion the headline is plain text and there are no hydration errors |
| Integration | `tests/e2e/integration.spec.ts` | Hero links, container console (mouse and keyboard), nav jumps, questions, project tabs, case study → next, deep link to a visible heading, request path, audit list, hero layer jumps, theme persistence, copy email, phone menu (open, navigate, Escape, close button, focus return, focus trap, link lands on its section) |
| Experience and audit | `tests/e2e/experience-audit.spec.ts` | Every job is in the DOM with its layer marker; on phones the jobs stack in order; the audit diff counts the fixes as you scroll; with reduced motion every fix is shown at once |
| Mobile | `tests/e2e/mobile.spec.ts` | Touch targets are at least 44px; the tools list uses two columns on a phone; Hire me is on the first screen in landscape |
| Accessibility | `tests/e2e/a11y.spec.ts` | axe WCAG 2.1 AA in light and dark, on the pages and with the phone menu open: no serious or critical violations |
| Responsive | `tests/e2e/responsive.spec.ts` | 360 / 390 / 768 / 1024 / 1440 px: no horizontal overflow, the right nav for the width, 40px tap targets, full-page screenshots in `test-results/screens` |
