# Immersive plan: travel the descent

Branch: `feat/immersive`. Reference: motion.zajno.com (numbered chapters, masked type, staggered
offsets, parallax, zoom, smooth scroll, full-screen index).

The story stays exactly as `docs/STORY_PLAN.md` tells it: *I used to build screens. Now I run the
server they live on.* What changes is that the visitor no longer reads about a descent through the
stack, they take it. The stack becomes a place: seven layers of glass in a dark shaft, and scrolling
moves the camera down through them.

## 1. What changes from the story plan

Section 6 of the story plan ruled out WebGL heroes and cursor followers because they say "designer
portfolio". This pass keeps that test but changes the answer: the 3D scene is allowed because it is
**the strata diagram itself**, the same seven layers in the same order, read from the same
`features/story/data/layers.ts`. It is a diagram you stand inside, not decoration. Everything else
in section 7 (the anti-AI-feel checklist) still applies: no gradient text, no blobs, no glass cards.

## 2. Experience, top to bottom

| # | Moment | What the visitor sees | Mechanism |
| --- | --- | --- | --- |
| 0 | Boot | A terminal boot log counts 0 to 100 while fonts and the scene load, then the screen splits open | Preloader, GSAP timeline, skipped on repeat visits in the same session |
| 1 | Prologue | Headline rises line by line out of masks; the strata float below it, tilting with the mouse | SplitText lines + masks, three.js scene, pointer parallax |
| 2 | Chapter cards | Between chapters, a full-screen card: giant chapter number, layer name, the camera passes through that layer's slab | Pinned ScrollTrigger, scale/clip-path zoom, scene reads the active layer |
| 3 | The descent | The three jobs slide by horizontally while the camera sinks three layers | Pinned horizontal track on desktop; vertical list on phones |
| 4 | Homelab peak | Unchanged mechanism (scroll walks the request), now arriving out of the Network slab | Existing motion scene |
| 5 | The audit | The diff lines strike through and rewrite as they scroll in | Scrubbed ScrollTrigger per line |
| 6 | Open ending | The camera reaches the last, unbuilt layer: a wireframe slab, dashed like the 2D strata | Scene state "cluster" |

Around it, everywhere:

- **Smooth scroll** (Lenis) driving GSAP ScrollTrigger, so pinned scenes and the camera never jitter.
- **Cursor**: a small ring that grows over links and shows a label over chapter cards ("enter").
  Fine pointers only.
- **Magnetic buttons** for the primary actions.
- **Index**: a full-screen menu of numbered chapters (`00 Prologue ... 06 Next`), opened from the nav.
- **Masked reveals** for every section heading, replacing the CSS rise.

## 3. Rules (non-negotiable)

1. **Content first.** Every word is in the server HTML. Animations change transform, opacity and
   clip-path only. SEO, screen readers and the no-JS render get the whole story.
2. **`prefers-reduced-motion`**: no smooth scroll, no preloader, no pinning, a still frame of the
   scene, headings shown immediately.
3. **Phones (< 1024px)**: no pinning, no horizontal track, no cursor. The scene renders at lower
   resolution with fewer particles; it pauses when the tab is hidden or the canvas is off screen.
4. **Fallbacks**: no WebGL means the page simply has no scene. Nothing depends on it.
5. **Readability**: text never sits on the moving scene without a solid or heavily tinted surface
   behind it, except in the hero and chapter cards, which are designed for it.
6. **Performance**: three.js and GSAP load on the client only, the scene is dynamically imported,
   device pixel ratio capped at 1.75, one draw call per layer.
7. **Tests**: existing e2e suites keep passing; anchors still land on `#id-title`; new specs cover
   the index menu, the preloader skip, and reduced motion.

## 4. Stages

| Stage | Scope | Done when |
| --- | --- | --- |
| 1. Plan ✅ | This document | Agreed |
| 2. Motion engine ✅ | Lenis + ScrollTrigger provider, anchor links through Lenis, reduced-motion switch, shared easing tokens | Anchors and nav still land on titles; lint, types, build pass |
| 3. The shaft ✅ | three.js strata scene: seven slabs, flowing packets, pointer parallax, camera driven by scroll and the active layer, theme-aware | Scene follows the story; pauses when hidden; no WebGL degrades cleanly |
| 4. Arrival ✅ | Boot preloader, masked hero headline | First screen choreographed; repeat visit skips the boot |
| 5. Chapters ✅ | Full-screen chapter cards with zoom, masked reveals for every heading | Each chapter announces its layer; scene and nav agree |
| 6. The descent, sideways ✅ | Pinned horizontal job track on desktop, audit diff scrubbed line by line | Gauge and nav still track the job in view |
| 7. Chrome ✅ | Full-screen numbered chapter menu, cursor, magnetic buttons | Keyboard and screen reader usable, closes on Escape |
| 8. Verify ✅ | Lint, types, unit, build, e2e (smoke, integration, a11y, responsive), docs | All suites pass |

## 5. How the work is split

Stage 2 is the shared base (motion engine, story-store, `chapters.ts`), built first by hand so every
later stage builds on the same APIs. After that, stages run as parallel subagents, each in its own
git worktree, grouped so no two touch the same files:

| Wave | Stages | Owns |
| --- | --- | --- |
| A | 3. The shaft | `features/scene/`, section backgrounds in `globals.css`, the layout mount |
| A | 7. Chrome | index menu, cursor, magnetic, navbar, mobile nav |
| B | 4. Arrival | preloader, `features/hero/` |
| B | 5. Chapters | chapter cards, `SectionHeading` reveals |
| B | 6. Sideways | `features/journey/`, `features/audit/` |

Each wave is reviewed and merged into `feat/immersive` before the next starts. Stage 8 runs every
suite on the merged result.
