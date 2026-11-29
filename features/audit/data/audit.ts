/**
 * Chapter 5: the self-audit of project-management-inspired-by-jira, Nov 2026.
 * One finding per item in the "harden" stage; a unit test keeps the counts in sync
 * with that stage and with the "4 security flaws" number in the prologue.
 */
export type Finding = {
  area: string;
  before: string;
  after: string;
};

export const audit = {
  kicker: "Chapter 5 · Nov 2026 · the turn",
  title: "Then I went looking for holes in my own app.",
  intro:
    "Nobody asked me to. My project management app was live and working, and that's when I trust code least. So I read it the way someone trying to break in would.",
  panelTitle: "self-audit · project-management-inspired-by-jira",
  caseStudy: { label: "Read the case study", href: "/projects/cicd-homelab-deploy" },
};

export const findings: Finding[] = [
  { area: "password storage", before: "passwords stored as plain text", after: "passwords hashed with scrypt" },
  { area: "brute force", before: "login and sign-up accept unlimited attempts", after: "login and sign-up are rate-limited" },
  {
    area: "uploads",
    before: "any upload key, any file type",
    after: "only keys issued to the caller, raster images only",
  },
  { area: "privacy", before: "email addresses written to logs", after: "no email addresses in logs" },
];
