# Portfolio build plan

Goal: position Paras Limbu for **DevOps / DevSecOps** roles with a portfolio that tells one story
and proves every claim with real artifacts (configs, commits, running services).

Folder structure follows the same feature-based pattern as `project-management-inspired-by-jira` (adapted, not copied):

```
app/                 routes only (route group (portfolio), api/health, error, 404)
components/          shared layout pieces (navbar, footer, code-block, status-dot)
components/ui/       primitives (button, badge, sheet, tabs, sonner)
features/<name>/     one folder per section
  components/        UI for that feature
  data/              content (edit text here, not in components)
  hooks/             feature hooks
  types.ts           feature types
hooks/               cross-feature hooks
lib/                 site config (single source of truth) + utils
tests/               unit (vitest) + e2e (playwright)
```

## Story arc

| Section | Story beat | Ends by leading into |
| --- | --- | --- |
| Homelab (hero) | The present: "Eight containers. Zero open ports." | "How did I get here?" |
| Pipeline | The past as a CI pipeline: build → test → package → deploy → harden → scale | "Here's the evidence" |
| Work | Case studies with real configs and security decisions | "What I use to do it" |
| Stack | Tools, marked in production vs. learning | "What's next" |
| Contact | Where I'm heading and how to reach me | (end) |

## Stages (one commit each)

### Stage 1: Scaffold ✅
Next.js 16, React 19, Tailwind v4, radix-ui primitives, theme, navbar, footer, error and 404 pages.
**Done when:** `pnpm build` passes.

### Stage 2: Homelab hero ✅
- `features/homelab/`: container data (8 real services from the resume), a `docker ps` console, request-path view.
- The one orchestrated animation: containers start one by one. Respects reduced motion.
- Clicking a container shows its role, its exposure (public / internal / tailnet / LAN), the hop-by-hop path, and the security decision behind it.

**Done when:** lint and build pass, and the console works by keyboard.

### Stage 3: Pipeline story ✅
- `features/journey/`: six stages built from the resume: Abroad Advise (build), Softech (test), Motion Sewa (package), Homelab (deploy), Security audit (harden), K8s/Terraform (scale).
- Each stage has a status (passed / running / queued), dates, what I did, and what it taught me.

**Done when:** lint and build pass, and it reads top to bottom as a story.

### Stage 4: Work and case studies ✅
- `features/projects/`: DevOps and full-stack projects, filterable with tabs.
- `app/(portfolio)/projects/[slug]`: static case-study pages with problem, what I built, security notes, and real config excerpts (Dockerfile, workflow, compose).

**Done when:** every project page is statically generated and linked.

### Stage 5: Stack and contact ✅
- `features/skills/`: a manifest grouped by area, each tool marked "in production" or "learning".
- `features/contact/`: copy-email (toast confirmation), GitHub, GitLab, LinkedIn, education, and what's next.

**Done when:** lint and build pass.

### Stage 6: Ship it like DevOps ✅
- `/api/health` route, security headers (HSTS, nosniff, frame-deny, referrer, permissions policy).
- Multi-stage `Dockerfile` (standalone output, non-root user, healthcheck) and `docker-compose.yml`.
- CI/CD (GitHub Actions, Tailscale deploy): removed for now; deployment will be set up later.
- SEO: JSON-LD Person, sitemap, robots, README.

**Done when:** build passes and the headers are present.

### Stage 7: Testing ✅
- **Unit (Vitest):** data integrity (unique slugs, valid URLs, every project has evidence, no empty fields).
- **Smoke (Playwright):** every route returns 200 and renders without console errors; `/api/health` is ok.
- **Integration (Playwright):** nav anchors, container selection, theme toggle persists, copy-email toast, project filter, case-study navigation, 404 page.
- **Accessibility (axe):** no serious or critical violations.
- **Responsiveness:** 360 / 390 / 768 / 1024 / 1440 widths, no horizontal overflow, screenshots reviewed.

**Done when:** all suites pass, and any fixes are committed.
