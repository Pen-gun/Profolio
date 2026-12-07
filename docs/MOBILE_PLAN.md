# Mobile plan: the descent in your hand

Branch: `feat/immersive`. Audit date: Dec 2026. Sizes checked: 320x568, 360x740, 390x844, 430x932,
768x1024, 844x390 (phone landscape), 1024x768 (tablet landscape), light and dark, touch emulation.

## 1. Audit results

What already works and must not regress:

- No horizontal overflow at any width from 320 to 1024.
- No text under 12px. No console errors or hydration errors in any mode.
- Index menu, homelab console, work tabs and the FAQ all work by touch.
- Scroll stays at 58 fps on a phone emulation and 48 fps with the CPU throttled 4x (dev build), no long tasks.

What is wrong, worst first:

| # | Problem | Where | Why it matters |
| --- | --- | --- | --- |
| 1 | The 3D stack draws its lines straight through the hero's lead paragraph and buttons | Every width under 1024 | The first screen is the one everyone reads, and it looks broken |
| 2 | In the gaps between chapters the camera frames a slab for a wide screen, so phones see giant cropped fragments ("urity Audit · scrypt", "ster not yet") | Phones and tablets, portrait | Reads as a rendering bug, not a diagram |
| 3 | Chapter numbers are sized by width only (`30vw`): in landscape they are taller than half the screen and push the card title below the fold | 844x390, 1024x768 | The card's message is hidden behind its own decoration |
| 4 | The boot counter is sized by width: in landscape it runs off the bottom | 844x390 | Broken first impression for anyone holding the phone sideways |
| 5 | The boot says "esc to skip" on touch screens | All phones | There is no Esc key; a tap already skips |
| 6 | Standalone links and controls under 44px tall: "Read how I got here" (33), "Go down to the server" (27), the "See the…" links (27), work tabs (32), GitHub / GitLab / LinkedIn (27), the site name (28) | All touch | Apple and Android guidance is 44 / 48px; easy mis-taps |
| 7 | The hero headline is sized for portrait: in landscape it fills the whole first screen and the buttons start below the fold | 844x390 | The one action on the page is hidden |
| 8 | The toolbelt is one 30-item column on phones | Under 640 | Two screens of bullets that would fit in one |

Not problems: inline links inside paragraphs (exempt from target size), work-list rows (the whole row
is the tap target through a stretched link), the dev-only "N" button (not in production).

## 2. Fixes

| Stage | Fix | Files |
| --- | --- | --- |
| ✅ M1. Scene | Below 1024px: the scene stays invisible through the prologue and fades in as the story starts (first chapter card). On portrait screens the camera backs off so a slab's full width, labels included, fits the viewport with a margin | `features/scene/lib/engine.ts` |
| ✅ M2. Cards and boot | Chapter numbers sized by `min(vw, svh)`, card stays one screen tall in landscape with the title visible; boot counter sized by `min(vw, svh)`; "tap to skip" on touch | `features/story/components/chapter-card.tsx`, `features/hero/components/boot.tsx` |
| ✅ M3. Touch targets | 44px minimum on coarse pointers for standalone links, tabs and social links, without changing the desktop look | `globals.css` utility + the components using it |
| ✅ M4. Layout | Hero headline clamps by height in landscape; toolbelt two columns from 360px | `features/hero/components/*`, `features/skills/components/stack-section.tsx` |
| ✅ M5. Verify | Re-run the audit script at all 7 sizes, full Playwright suite, screenshots of every section in light and dark, add e2e coverage for the touch-target minimum and landscape first screen | `tests/e2e/` |

## 3. Round two: scroll motion on phones (Dec 2026)

Filmed every scroll scene on a phone (iPhone 13, Galaxy S8, landscape, light and dark) with a
hardware WebGL renderer: headless Chromium's default software renderer turns the 3D scene off,
which hides half of what a real phone shows. Desktop is unchanged by everything below.

| Stage | Problem | Fix | Files |
| --- | --- | --- | --- |
| ✅ M6. Card exit | Unpinned, the chapter number zoomed while scrolling away: a cropped grey "05" sat over the shaft, the meta line and the nav | Grows up from its baseline, away from the text, smaller (3x), and is gone before the nav | `features/story/components/chapter-card.tsx` |
| ✅ M7. Depth strip | Phones hid the depth rail, so chapters 1 to 4 were a plain list and the descent was lost | A strip sticks under the nav while the jobs scroll; the accent block glides Screen to Server with the desktop rail's depth. Hidden in short landscape | `features/journey/components/descent-gauge.tsx` |
| ✅ M8. Audit timing | Unpinned, the fourth fix was still typing as the terminal's title bar (and its counter) went under the nav | Finishes when the terminal's bottom reaches 88%, the whole terminal on screen | `features/audit/components/audit-diff.tsx` |
| ✅ M10. Shaft in the cards | The camera held each layer mid-screen while the unpinned card's window slid up past it, so the Network card showed Screen, API and Container | The current slab is framed in the middle of the visible part of the window (nav to the card's solid floor), tracking scroll unsmoothed | `features/scene/lib/engine.ts` |
| ✅ M9. Later sections | Receipts, toolbelt and questions had no motion past their heading | `data-rise`: rows rise in on a scroll timeline, below 1024px only | `app/globals.css`, project rows, toolbelt groups, questions |

Rules from `docs/IMMERSIVE_PLAN.md` section 3 still apply: content first, reduced motion honoured,
nothing hidden without JS.
