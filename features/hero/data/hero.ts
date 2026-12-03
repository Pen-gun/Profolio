/**
 * The prologue. The headline shows both ends of the story and hides the middle
 * (a curiosity gap): the rest of the page is the middle.
 */
export const hero = {
  kicker: "Prologue · Lalitpur, Nepal",
  /** [before, after]. The first line is struck through as you scroll past it. */
  headline: ["I used to build screens.", "Now I run the server they live on."],
  lead:
    "In February 2025 I was writing React components at my first internship. Today a server at home runs eight containers, deploys itself when I push, and has no inbound ports open to the internet. This page is how I got from one to the other, one layer at a time.",
  primaryCta: { label: "Hire me", href: "/#contact" },
  secondaryCta: { label: "Read how I got here", href: "/#pipeline" },
  mapCaption: "Where this story goes",
  scrollCue: "Scroll",
};

export type ProofStat = {
  value: string;
  label: string;
  /** Every number links to the evidence behind it */
  href: string;
  /** Where the count-up starts, if not 0. The closed ports count down from all of them. */
  countFrom?: number;
};

/** The 20-second version, for whoever doesn't have five minutes. Every number is checkable on this site. */
export const proofStats: ProofStat[] = [
  { value: "4", label: "security flaws I found and fixed in my own app", href: "/#audit" },
  { value: "0", label: "inbound ports open on my production server", href: "/#homelab", countFrom: 65535 },
  { value: "8", label: "containers I run in production today", href: "/#homelab" },
  { value: "3", label: "engineering jobs since February 2025", href: "/#pipeline" },
];

export const employers = ["Motion Sewa", "Softech Foundation", "Abroad Advise"];
