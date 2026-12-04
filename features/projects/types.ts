export type ProjectCategory = "devops" | "fullstack";

export type Evidence = {
  /** File the excerpt comes from */
  filename: string;
  /** A real excerpt from the repo, trimmed, never invented */
  code: string;
};

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  /** Flagship project: labelled and listed first */
  featured?: boolean;
  /** One line for the list view */
  summary: string;
  /** The result, in the reader's terms. Shown first: outcome before method. */
  outcome: string;
  /** Where it runs today, if anywhere */
  runningAt?: string;
  problem: string;
  built: string[];
  security: string[];
  /** Honest next steps: what a reviewer would flag */
  improveNext: string[];
  stack: string[];
  /** The deployed app, if the public can open it */
  live?: string;
  repo?: string;
  /** In-page link when the project is shown elsewhere on the site */
  seeAlso?: { label: string; href: string };
  evidence: Evidence[];
};
