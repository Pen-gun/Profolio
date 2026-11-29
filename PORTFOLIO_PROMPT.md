# Prompt: Storytelling Portfolio for Paras Limbu

> Paste everything below the line into Claude Code (with the `frontend-design` plugin active), from inside `D:\Github\Profolio`.
> Fill the `[[FILL]]` items first: they're facts I couldn't find in your repos.

---

Use the frontend-design skill. Rebuild my portfolio in this repo (`D:\Github\Profolio`, React 19 + TypeScript + Vite + Tailwind) as a **scroll-driven story**, not a template of Hero / About / Skills / Projects / Contact cards. Every section should move the story forward. A recruiter who scrolls for 60 seconds should be able to say who I am, what I've shipped, and why I'm worth hiring.

## Who I am (facts — do not invent anything beyond these)

- **Name:** Paras Limbu (GitHub handle: `Pen-gun`, "Penguin")
- **Base:** Kathmandu Valley, Nepal
- **Status:** Computer Science student, [[FILL: university, expected graduation year]]
- **Role I want:** [[FILL: e.g. Full-stack / Backend engineer, internship or full-time, remote OK?]]
- **Links:** github.com/Pen-gun · linkedin.com/in/paras-limbu-8bb433289 · [[FILL: email, resume PDF link]]
- **Photo:** [[FILL: path to a photo in /public, or say "no photo"]]

## The story (narrative arc)

**Theme: "From tutorials to production software for Nepali businesses."**
I'm a student who learned the way most people do — by cloning things — and then kept going until I was building real systems: multi-vendor commerce, realtime intelligence dashboards, cloud-deployed SaaS, and sites for actual shops in Lalitpur. Tell it as chapters:

### Chapter 0 — Hook (hero)
One strong line, not "Hi, I'm a full-stack developer." Something like: *"I build the software Nepal's small businesses actually run on."* Below it, three proof numbers that count up on scroll:
- **1,000+ commits** on one production codebase (SajiloPasal)
- **374 automated tests** in one project (ClassXNeedle: 24 backend + 350 frontend)
- **[[FILL or keep: 8+]] full-stack apps** shipped in ~a year

### Chapter 1 — Learning by rebuilding (2025)
Where it started: cloning to understand how things work.
- **YouTube Clone Backend** — Express, JWT auth, uploads, Cloudinary. (github.com/Pen-gun/Youtube)
- **Wizards Bookstore** — React + Firebase e-commerce.
- **GraphGeneration** — AI learning assistant that answers in chat and draws Mermaid diagrams; multi-turn context, JWT auth. (github.com/Pen-gun/GraphGeneration)
- **Clean Room Finder** — team project (Django + React), nearest-room search with the Haversine formula.
Tone: curious, scrappy. Show these smaller — they're the "before."

### Chapter 2 — Taking quality seriously: ClassXNeedle (Nov 2025 →)
The moment I stopped just making things work and started making them *right*.
- Monorepo commerce platform: Express 5 + MongoDB backend with **REST for writes, GraphQL for reads**; Vite/React/TanStack Query storefront.
- HTTP-only cookie JWT auth, product variants, cart/orders/coupons, Cloudinary uploads.
- Wrote my own **security review and health report**; **374 tests, 100% passing**.
Visual idea: split screen — REST and GraphQL as two lanes feeding the same storefront.

### Chapter 3 — The big one: SajiloPasal (Dec 2025 → now)
*"Sajilo Pasal" = "easy shop" in Nepali.* My flagship, **1,054 commits**. A multi-vendor commerce platform where each shop gets its own subdomain.
- Next.js + Prisma + PostgreSQL, OpenAPI docs
- **Role-based permissions scoped per vendor**, staff invites, staff productivity tracking
- Orders with unique order codes, date-range filtering, customer delivery summaries
- **RabbitMQ queue** for transactional email via Resend, with a separate worker process
- **AWS Lambda** image-processing pipeline
- Team workflow: feature branches and merge requests into `dev` / `master`
Make this the longest chapter. Show a "how it works" diagram: shop subdomain → Next.js → Postgres; email → RabbitMQ → worker → Resend; uploads → Lambda.

### Chapter 4 — Data for Nepal: NPIP (Jan 2026 →)
**Nepal Public Figure Intelligence Platform.** 120+ commits.
- Confirms identity via Wikipedia (with disambiguation), aggregates news/YouTube/RSS/social mentions
- Dedupes and enriches every mention with **sentiment, language and reach**
- Scheduler runs connectors on a cadence; **Socket.IO** streams live alerts; PDF reports
Visual idea: a live-looking feed of mention cards animating in, with sentiment colors (use fake/demo data only — no real people's names).

### Chapter 5 — Shipping like a team: Jira-inspired PM tool (Mar 2026 →)
177 commits. Next.js 16 + React 19 + **Hono** API + Prisma/Postgres.
- Workspaces, projects, tasks, invites, Admin/Member RBAC
- **AWS S3** uploads, Docker multi-stage builds, **GitHub Actions CI/CD**, deploy over **Tailscale**
- `/health`, `/ready`, `/live` probes; Swagger docs
- Recent security hardening: rate-limited auth, scoped upload keys, no PII in logs
Point to make: I think about what happens *after* it ships.

### Chapter 6 — Real clients, real streets (2026)
- **JL Autoparts** — static Next.js site for a helmet & spare-parts shop in **Satdobato, Lalitpur**: SEO structured data, WhatsApp/map links, one config file the owner can update, Nginx/Docker.
- **Audiobook API** — Hono + Better Auth + Prisma, progress sync per chapter, consistent response envelope, Swagger.
Message: I build for actual people, not just portfolios.

### Chapter 7 — How I work (principles, not a skills cloud)
3–4 short principles, each backed by evidence above:
1. *Ship, then harden* — security reviews, rate limiting, tests.
2. *Docs are part of the product* — OpenAPI/Swagger on every API.
3. *Design for the owner* — single source of truth configs (JL Autoparts).
4. *Queues over hope* — background work goes through RabbitMQ/Lambda.
Then a compact, grouped toolbelt: **Frontend** React, Next.js, TypeScript, Tailwind, TanStack Query · **Backend** Node, Express, Hono, GraphQL, Django · **Data** PostgreSQL, Prisma, MongoDB · **Infra** Docker, AWS (S3, Lambda), RabbitMQ, GitHub Actions, Nginx.

### Chapter 8 — What's next + contact
A short forward-looking paragraph ([[FILL: what you want to build/learn next]]), then a clear CTA: email, GitHub, LinkedIn, resume download. Make the contact form actually work (Formspree, Web3Forms, or a `mailto:` fallback) — the current one only shows an alert.

## Design direction
- Commit to one bold aesthetic. Suggestion: **editorial / terminal hybrid** — large serif display type for chapter titles, monospace for metadata (dates, commit counts, stack), with one warm accent color inspired by Nepal (crimson `#DC143C` or a Himalayan sunrise orange). Avoid purple gradients, generic glassmorphism, and default Inter-everywhere.
- A thin **timeline spine** down the left side that fills as you scroll and marks each chapter with its date.
- Each chapter: date + chapter number in mono, a one-line "what I learned" pull quote, then the project.
- Subtle, purposeful motion (IntersectionObserver or Framer Motion): reveal on scroll, count-up stats. Respect `prefers-reduced-motion`.
- Light + dark mode (keep the existing toggle behaviour).
- Mobile first; no horizontal scroll at 360px.

## Technical requirements
- Keep the stack (React + Vite + TS + Tailwind). Split `src/Pages/landing.page.tsx` into section components and move all content into `src/content/story.ts` so I can edit text without touching layout.
- Each project: title, dates, one-line problem, what I built, stack badges, GitHub link, live link if any ([[FILL: live URLs]]).
- SEO: title, meta description, Open Graph image, JSON-LD `Person` schema.
- Lighthouse ≥ 95 for performance, accessibility, SEO. Semantic HTML, alt text, keyboard-navigable, visible focus states.
- Deploys to Vercel as now (https://profolio-neon-nine.vercel.app/).

## Rules
- Use only the facts above. If something is missing, leave a clearly marked `TODO` — never make up employers, awards, metrics or testimonials.
- Write in first person, plain and confident. No buzzwords ("passionate", "rockstar", "synergy").
- Before coding, show me the section outline and the design direction in a short plan, then build it, run `npm run build` and `npm run lint`, and fix any errors.
