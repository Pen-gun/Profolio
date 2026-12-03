import type { Layer } from "./layers";

/**
 * The table of contents. The index menu lists these, and the full-screen chapter
 * cards between sections are built from the entries with a `card`.
 * Order is the order on the page.
 */
export type Chapter = {
  /** Section id on the home page; `href` is always "/#<id>" */
  id: string;
  /** Shown big: "00", "01-03", "04"... Null for the interludes between chapters. */
  number: string | null;
  /** Short name for the index menu */
  title: string;
  /** The layer this chapter takes you to, if it is one of the stack's chapters */
  layer?: Layer["id"];
  /** One line under the title in the index menu, the narrator's voice */
  line: string;
  /** Full-screen card shown before this section (the stack's chapters only) */
  card?: { eyebrow: string; title: string };
};

export const chapters: Chapter[] = [
  { id: "top", number: "00", title: "Prologue", line: "Two ends of the story, the middle hidden." },
  {
    id: "pipeline",
    number: "01-03",
    title: "The descent",
    layer: "screen",
    line: "Three jobs, each one layer further down.",
    card: { eyebrow: "Chapters 1 to 3 · Screen, API, Server", title: "Down the stack" },
  },
  {
    id: "homelab",
    number: "04",
    title: "The server in my room",
    layer: "network",
    line: "One request, followed through my homelab.",
    card: { eyebrow: "Chapter 4 · Network", title: "Zero open ports" },
  },
  {
    id: "audit",
    number: "05",
    title: "The audit",
    layer: "security",
    line: "Four holes in my own app, four fixes.",
    card: { eyebrow: "Chapter 5 · Security", title: "Breaking my own app" },
  },
  { id: "value", number: null, title: "What it means for you", line: "The story, turned into your team's gain." },
  { id: "work", number: null, title: "Receipts", line: "Case studies with the real configs." },
  { id: "stack", number: null, title: "Toolbelt", line: "In production, and still learning." },
  { id: "questions", number: null, title: "Fair questions", line: "Doubts, answered before you ask." },
  {
    id: "contact",
    number: "06",
    title: "The next chapter",
    layer: "cluster",
    line: "The layer I haven't reached. Your team, maybe.",
    card: { eyebrow: "Chapter 6 · Cluster", title: "Not built yet" },
  },
];

export const chapterHref = (c: Chapter) => `/#${c.id}`;
