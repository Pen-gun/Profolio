import { expect, test, type Page } from "@playwright/test";

import { projects } from "../../features/projects/data/projects";

/** Fails the test on any console error, including CSP violations. */
function trackConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("smoke", () => {
  test("home page renders every story section without errors", async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/Paras Limbu/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/I used to build screens\.\s*Now I run the server they live on\./);
    for (const id of ["top", "pipeline", "homelab", "audit", "value", "work", "stack", "questions", "contact"]) {
      await expect(page.locator(`section#${id}`)).toBeAttached();
    }
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  for (const project of projects) {
    test(`case study /projects/${project.slug} renders`, async ({ page }) => {
      const errors = trackConsoleErrors(page);
      const res = await page.goto(`/projects/${project.slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
      await expect(page.getByRole("heading", { name: "The problem" })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test("old pipeline case-study URL redirects to the project management app", async ({ page }) => {
    await page.goto("/projects/cicd-homelab-deploy");
    await expect(page).toHaveURL("/projects/project-management");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Project management app");
  });

  test("health endpoint reports ok and is not cached", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBe(true);
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(await res.json()).toMatchObject({ status: "ok" });
  });

  test("sitemap lists every case study and robots points to it", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const p of projects) expect(sitemap).toContain(`/projects/${p.slug}`);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap:");
    expect(robots).toContain("Disallow: /api/");
  });

  test("unknown routes return the 404 page", async ({ page }) => {
    const res = await page.goto("/projects/not-a-real-project");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page isn't deployed." })).toBeVisible();
  });

  test("security headers are set on pages", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});
