# Story plan: the descent

The site today is a well-argued pitch. This pass turns it into a story a visitor *moves through*,
without losing the skimmer's 20-second version or any of the evidence.

## 1. The idea in one line

> I used to build screens. Now I run the server they live on.

Everything on the page is that sentence, stretched out. Every job took me one layer further down the
stack: screen, API, container, server, network, security. The page is a descent through those layers,
and the visitor feels the depth change as they scroll.

## 2. Two readers, two paths

| Reader | Time | What they need | Where they get it |
| --- | --- | --- | --- |
| Skimmer (recruiter, first pass) | 20 s | Who, what role, is it real, how to reach | Prologue headline, the "short version" strip, the nav's Hire me |
| Reader (hiring manager, engineer) | 3 to 5 min | How I think, proof, honest gaps | The chapters, the case studies, the questions |

The skimmer gets a way out on the first screen ("Short on time?"), so the story never has to
hold them hostage. Letting people leave is part of why the ones who stay keep going.

## 3. Narrative arc

Classic three acts. The protagonist's question drives it: *what happens after the merge?*

| # | Section (id) | Layer | Beat | Psychology at work |
| --- | --- | --- | --- | --- |
| 0 | Prologue (`#top`) | | Before/after in one line. The question is set up, not answered | **Curiosity gap** (Loewenstein): show the two ends, hide the middle |
| | Short version (inside `#top`) | | Four checkable numbers + one action | **Serial position**: strongest proof at the start. **Autonomy**: an exit for skimmers |
| 1-3 | The descent (`#pipeline`) | Screen, API, Server | Three jobs. Each drops a layer | **Narrative transportation** (Green & Brock): one protagonist, change over time. **Chunking**: one layer per step |
| 4 | The server in my room (`#homelab`) | Network | A request travels through the homelab as you scroll, then you can poke at it | **Peak-end rule** (Kahneman): this is the peak. **Agency**: scroll drives the packet, clicks drive the console |
| 5 | The audit (`#audit`) | Security | I attack my own app. Four holes, four fixes, shown as a diff | **Pratfall effect** (Aronson): admitting flaws in a competent context raises trust |
| | What it means for you (`#value`) | | Turn the story into the reader's gain | Story first, ask second: interest peaks right after the climax |
| | Receipts (`#work`) | | Case studies with real configs | **Social proof by artifact**: repos, configs, running services |
| | Toolbelt (`#stack`) | | In production vs. learning | **Honesty signal**: marking what I don't know yet |
| | Fair questions (`#questions`) | | Doubts answered before they're asked | **Inoculation**: name the objection, answer it |
| 6 | The next chapter (`#contact`) | Cluster (dashed) | The one layer I haven't reached. The reader's team is the next stage | **Zeigarnik effect**: an unfinished story is remembered and wants closing. **Peak-end**: end warm, end on them |

### Orientation

- A thin progress line under the nav fills with the page (**goal-gradient**: the closer people are to
  the end, the faster they move toward it).
- The nav shows which layer you're on (`Layer 3 / Server`). People keep reading a story they know
  the shape of. A visible, unfinished count does the same work as a chapter number in a book.

## 4. Visual language

**Three voices, three typefaces.** Typography tells you who is speaking.

| Voice | Face | Used for |
| --- | --- | --- |
| Narrator (me, thinking) | Newsreader, italic | Lessons, asides, the "what I learned" lines |
| Interface (the page) | Bricolage Grotesque / IBM Plex Sans | Headlines, body |
| Machine (the systems) | IBM Plex Mono | Dates, layers, logs, diffs, container names |

**One accent.** Rhododendron red (`--accent`) marks only: where you are, the action to take, and what
was removed in the audit. Green means running and nothing else.

**Strata.** The recurring diagram is a cross-section of the stack drawn as horizontal bands, like rock
layers. Visited layers are solid ink, the current one carries the accent, unreached ones are dashed.

**Real artifacts as imagery.** No stock photos, no illustrations, no 3D blobs. The visuals are things
that exist: the request path, a `docker ps`, a diff, a Dockerfile.

## 5. Motion rules

Motion exists to show change over time, which is what a story is. If an animation doesn't show
something changing, it doesn't ship.

1. **Scroll-linked, not time-linked**, for anything that tells the story (the packet, the strata, the
   diff). The reader sets the pace.
2. **Reveal** for section openers only: opacity plus 16px rise, 500 ms, `cubic-bezier(.22,1,.36,1)`,
   once. Body text is never animated in; it is just there.
3. **No pinning on phones.** Pinned scenes become static, readable sequences under 1024px.
4. **`prefers-reduced-motion`**: every scene renders in its final, complete state. Nothing is
   hidden behind an animation.
5. Content is in the HTML on first paint. Animations only change opacity and transform, never
   whether text exists. Search engines and screen readers get the whole story.

## 6. Reference points

What I'm borrowing, and what I'm not:

- **Scrollytelling from data journalism** (The Pudding, NYT graphics): a sticky graphic with text
  steps beside it. Used for the descent and the homelab request path.
- **Brittany Chiang's portfolio**: a calm, editorial layout where navigation shows your position.
  Borrowed: the scroll-spy idea, moved into the nav.
- **Apple product pages**: one pinned scene where scrolling drives the state. Borrowed for exactly one
  moment (the homelab), because a peak only works if there's one.
- **Josh Comeau and Rauno Freiberg**: small, considered detail over spectacle.
- Not borrowed: WebGL heroes, cursor followers, marquee logo walls, gradient meshes. They'd say
  "designer portfolio" when this one should say "the person who keeps your deploys boring".

## 7. Anti-AI-feel checklist

Every stage is checked against this before it's committed.

**Copy**

- [x] No em dashes. Colons, commas and full stops do the work.
- [x] None of: passionate, journey (as a noun about myself), leverage, seamless, robust, cutting-edge,
      delve, elevate, unlock, empower, "in today's fast-paced world", "I'm not just X, I'm Y".
- [x] Not every list has three items. Not every paragraph ends on a punchline.
- [x] Specifics over adjectives: a port number, a date, a file name, a count.
- [x] Sentence length varies. Some are short. Some take longer because the thought does.
- [x] At least one admission per chapter: what I got wrong, didn't know, or would change.
- [x] First person, plain. Reads like I'd say it across a table.

**Visual**

- [x] No gradient text, glows, glassmorphism or floating blobs.
- [x] No grid of identical rounded cards with an icon in a circle.
- [x] No emoji as bullets or decoration.
- [x] Not everything centred. Asymmetric, left-aligned, editorial.
- [x] Every diagram shows a real mechanism from my real setup.
- [x] Some details reward a second look: a log timestamp, a commit hash format, a margin note.

## 8. Stages

| Stage | Scope | Done when |
| --- | --- | --- |
| 1. UX ✅ | This document | Arc, paths, psychology, motion and checklist agreed |
| 2. UI foundation ✅ | Type voices, tokens, motion primitives, chapter header, progress line, layer indicator in nav | Lint and build pass |
| 3. Prologue ✅ | Before/after headline that shifts with scroll, short-version strip | First screen works without JS |
| 4. The descent ✅ | Sticky strata gauge, three job steps, mobile fallback | Gauge tracks the step in view |
| 5. Homelab peak ✅ | Pinned request-path scene, then the interactive console | Packet follows scroll; static on phones and reduced motion |
| 6. The audit ✅ | Scroll-revealed diff of the four fixes | Count stays in sync with the data (unit test) |
| 7. Resolution ✅ | Value, receipts, toolbelt, questions restyled; ending as the open chapter | Every section hands off to the next |
| 8. Unslop and verify ✅ | Copy pass against section 7, test updates, a11y, responsive, reduced motion | All suites pass |
