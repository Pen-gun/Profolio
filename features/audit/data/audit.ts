/** My review of project-management-inspired-by-jira, Nov 2026. A unit test keeps the count in `intro` true. */
export type Finding = {
  area: string;
  before: string;
  after: string;
};

export const audit = {
  title: "Security audit of my own app",
  intro:
    "In November 2026 I read through my project management app looking for ways to break in. It was already live. I found four problems, including passwords stored as plain text, and fixed all of them.",
  panelTitle: "project-management-inspired-by-jira",
  caseStudy: { label: "Read about the app", href: "/projects/project-management" },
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
