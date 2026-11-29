import { describe, expect, it } from "vitest";

import { navItems, site } from "@/lib/site";
import { containers } from "@/features/homelab/data/containers";
import { stages } from "@/features/journey/data/stages";
import { getNextProject, getProject, projects } from "@/features/projects/data/projects";
import { skills } from "@/features/skills/data/skills";
import { proofStats } from "@/features/hero/data/hero";
import { objections, reasons } from "@/features/pitch/data/pitch";
import { findings } from "@/features/audit/data/audit";

const unique = <T,>(xs: T[]) => new Set(xs).size === xs.length;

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
    const sensitive = containers.filter((c) => ["vaultwarden", "dozzle", "postgres"].includes(c.name));
    expect(sensitive).toHaveLength(3);
    for (const c of sensitive) expect(c.exposure).not.toBe("public");
  });
});

describe("career pipeline", () => {
  it("has unique job names", () => {
    expect(unique(stages.map((s) => s.job))).toBe(true);
  });

  it("has exactly one running stage, and the last one is queued", () => {
    expect(stages.filter((s) => s.status === "running")).toHaveLength(1);
    expect(stages.at(-1)?.status).toBe("queued");
  });

  it("has something done and a lesson for every stage", () => {
    for (const s of stages) {
      expect(s.did.length).toBeGreaterThan(0);
      expect(s.lesson.length).toBeGreaterThan(20);
    }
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
});

describe("pitch and proof links", () => {
  const anchors = ["top", "value", "homelab", "audit", "pipeline", "work", "stack", "questions", "contact"];
  const isValidHref = (href: string) => {
    if (href.startsWith("/#")) return anchors.includes(href.slice(2));
    const m = href.match(/^\/projects\/([a-z0-9-]+)$/);
    return Boolean(m && getProject(m[1]));
  };

  it("links every proof number to real evidence", () => {
    for (const s of proofStats) expect(isValidHref(s.href), `${s.value} -> ${s.href}`).toBe(true);
  });

  it("links every 'what you get' reason to real evidence", () => {
    for (const r of reasons) expect(isValidHref(r.proof.href), r.proof.href).toBe(true);
  });

  it("keeps the 4-flaws claim in sync with the harden stage", () => {
    const flaws = proofStats.find((s) => s.label.includes("security flaws"));
    const harden = stages.find((s) => s.job === "harden");
    expect(Number(flaws?.value)).toBe(harden?.did.length);
    expect(findings).toHaveLength(harden?.did.length ?? -1);
  });

  it("answers every objection with substance", () => {
    for (const o of objections) {
      expect(o.question.endsWith("?")).toBe(true);
      expect(o.answer.length).toBeGreaterThan(80);
    }
  });

  it("gives every project an outcome", () => {
    for (const p of projects) expect(p.outcome.trim().length, p.slug).toBeGreaterThan(20);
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
