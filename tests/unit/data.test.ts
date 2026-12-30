import { describe, expect, it } from "vitest";

import { menuItems, navItems, site } from "@/lib/site";
import { containers } from "@/features/homelab/data/containers";
import { jobs } from "@/features/journey/data/jobs";
import { layers } from "@/features/story/data/layers";
import { getNextProject, getProject, projects } from "@/features/projects/data/projects";
import { skills } from "@/features/skills/data/skills";
import { objections } from "@/features/pitch/data/pitch";
import { audit, findings } from "@/features/audit/data/audit";
import { hero } from "@/features/hero/data/hero";

const unique = <T,>(xs: T[]) => new Set(xs).size === xs.length;

/** The ids of the sections on the home page (app/(portfolio)/page.tsx). */
const sectionIds = ["top", "pipeline", "homelab", "audit", "work", "stack", "questions", "contact"];

describe("site config", () => {
  it("uses https for every profile link", () => {
    for (const url of Object.values(site.links)) expect(url).toMatch(/^https:\/\//);
  });

  it("has a valid-looking email", () => {
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });

  it("points every nav item at a home-page anchor", () => {
    for (const item of navItems) expect(item.href).toMatch(/^\/#[a-z]+$/);
  });

  it("lists the desktop nav in reading order", () => {
    expect(navItems.map((item) => item.label)).toEqual(["Experience", "Homelab", "Audit", "Projects", "Tools"]);
  });

  it("points every phone menu item at a section that exists", () => {
    for (const item of menuItems) {
      expect(item.href, item.label).toMatch(/^\/#[a-z]+$/);
      expect(sectionIds, item.label).toContain(item.href.slice(2));
    }
  });

  it("keeps the desktop nav inside the phone menu", () => {
    expect(menuItems.slice(0, navItems.length)).toEqual(navItems);
  });
});

describe("hero", () => {
  it("has a one-line headline and a primary action that goes to contact", () => {
    expect(hero.headline.trim().length).toBeGreaterThan(0);
    expect(hero.headline).not.toContain("\n");
    expect(hero.primaryCta.href).toBe("/#contact");
  });
});

describe("experience", () => {
  it("has unique job orgs", () => {
    expect(unique(jobs.map((j) => j.org))).toBe(true);
  });

  it("has something done for every job", () => {
    for (const job of jobs) {
      expect(job.did.length, job.org).toBeGreaterThan(0);
      for (const item of job.did) expect(item.trim(), job.org).not.toBe("");
    }
  });

  it("places every job on a layer the stack knows", () => {
    const layerIds = layers.map((l) => l.id);
    for (const job of jobs) expect(layerIds, job.org).toContain(job.layer);
  });
});

describe("homelab containers", () => {
  it("has unique container names", () => {
    expect(unique(containers.map((c) => c.name))).toBe(true);
  });

  it("ends every request path at the container itself", () => {
    for (const c of containers) {
      expect(c.path.at(-1)?.startsWith(c.name), `${c.name} path ends at ${c.path.at(-1)}`).toBe(true);
    }
  });

  it("explains the security decision for every container", () => {
    for (const c of containers) expect(c.decision.length).toBeGreaterThan(30);
  });

  it("keeps sensitive tools off the public tunnel", () => {
    const sensitive = containers.filter((c) => ["dozzle", "audiobook-database", "project-management-database"].includes(c.name));
    expect(sensitive).toHaveLength(3);
    for (const c of sensitive) expect(c.exposure).not.toBe("public");
  });
});

describe("projects", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(unique(slugs)).toBe(true);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has no empty copy", () => {
    for (const p of projects) {
      expect(p.title.trim(), p.slug).not.toBe("");
      expect(p.summary.trim(), p.slug).not.toBe("");
      expect(p.problem.trim(), p.slug).not.toBe("");
      expect(p.built.length, p.slug).toBeGreaterThan(0);
      expect(p.stack.length, p.slug).toBeGreaterThan(0);
    }
  });

  it("links every repo to my GitHub over https", () => {
    for (const p of projects.filter((p) => p.repo)) expect(p.repo).toMatch(/^https:\/\/github\.com\/Pen-gun\//);
  });

  it("backs every DevOps project with a repo, an excerpt or a live view", () => {
    for (const p of projects.filter((p) => p.category === "devops")) {
      expect(Boolean(p.repo || p.evidence.length || p.seeAlso), p.slug).toBe(true);
      expect(p.security.length, `${p.slug} needs security notes`).toBeGreaterThan(0);
    }
  });

  it("never ships an empty code excerpt", () => {
    for (const e of projects.flatMap((p) => p.evidence)) expect(e.code.trim().split("\n").length).toBeGreaterThan(3);
  });

  it("finds projects by slug and cycles through them in order", () => {
    expect(getProject("homelab")?.title).toContain("Homelab");
    expect(getProject("does-not-exist")).toBeUndefined();
    expect(getNextProject(projects[0].slug)).toBe(projects[1]);
    expect(getNextProject(projects.at(-1)!.slug)).toBe(projects[0]);
  });

  it("gives every project an outcome", () => {
    for (const p of projects) expect(p.outcome.trim().length, p.slug).toBeGreaterThan(20);
  });
});

describe("audit", () => {
  it("says four problems in the intro, and lists exactly four findings", () => {
    expect(audit.intro).toContain("four problems");
    expect(findings).toHaveLength(4);
  });

  it("has a before and an after for every finding", () => {
    for (const f of findings) {
      expect(f.before.trim(), f.area).not.toBe("");
      expect(f.after.trim(), f.area).not.toBe("");
    }
  });
});

describe("questions", () => {
  it("asks every question as a question and answers it with substance", () => {
    for (const o of objections) {
      expect(o.question.endsWith("?")).toBe(true);
      expect(o.answer.length).toBeGreaterThan(40);
    }
  });
});

describe("skills", () => {
  it("has no duplicate tools within an area", () => {
    for (const group of skills) expect(unique(group.tools.map((t) => t.name)), group.area).toBe(true);
  });

  it("marks the resume's learning items as learning", () => {
    const learning = skills.flatMap((g) => g.tools).filter((t) => t.status === "learning").map((t) => t.name);
    expect(learning).toEqual(expect.arrayContaining(["Kubernetes", "Terraform", "Prometheus", "Grafana"]));
  });
});
