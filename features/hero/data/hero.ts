/**
 * Hero copy, written for a recruiter's 6-second scan:
 * their pain (headline) -> my promise (lead) -> checkable proof (stats) -> one action.
 */
export const hero = {
  headline: ["Your team ships fast.", "Who's checking what it ships?"],
  lead: "I automate the pipeline and harden what runs on it, so speed doesn't cost you a breach.",
  primaryCta: { label: "Hire me", href: "/#contact" },
  secondaryCta: { label: "See the proof", href: "/#homelab" },
};

export type ProofStat = {
  value: string;
  label: string;
  /** Every number links to the evidence behind it */
  href: string;
};

/** Ordered by what a DevSecOps hiring manager cares about most. All verifiable on this site. */
export const proofStats: ProofStat[] = [
  { value: "4", label: "security flaws I found and fixed in my own app", href: "/projects/cicd-homelab-deploy" },
  { value: "0", label: "inbound ports open on my production server", href: "/#homelab" },
  { value: "8+", label: "containers I run in production today", href: "/#homelab" },
  { value: "3", label: "engineering roles since February 2025", href: "/#pipeline" },
];

export const employers = ["Motion Sewa", "Softech Foundation", "Abroad Advise"];
