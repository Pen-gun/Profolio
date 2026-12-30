import { expect, test, type Page } from "@playwright/test";

import { findings } from "../../features/audit/data/audit";
import { jobs } from "../../features/journey/data/jobs";

/**
 * The experience list and the audit diff: the diff is scrubbed by scroll on desktop with
 * motion, and is the finished diff everywhere else.
 */

/**
 * Scroll range of the audit stage, in document y. The stage reserves its scroll room in CSS
 * (`lg:motion-safe:pb-[135svh]`) and the terminal is pinned without pin spacing, so the range
 * starts when the terminal reaches its pinned offset and lasts for the stage's bottom padding.
 */
async function auditRange(page: Page) {
  await page.locator("[data-audit-stage]").waitFor({ state: "attached" });
  // Sections above change height as they hydrate: measure once the page has stopped growing
  let last = -1;
  let same = 0;
  await expect
    .poll(async () => {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      same = height === last ? same + 1 : 0;
      last = height;
      return same;
    }, { intervals: [100] })
    .toBeGreaterThanOrEqual(4);
  return page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>("[data-audit-stage]")!;
    const figure = stage.querySelector("figure")!;
    const offset = Math.max(96, (window.innerHeight - figure.offsetHeight) / 2);
    return { top: stage.getBoundingClientRect().top + window.scrollY - offset, distance: parseFloat(getComputedStyle(stage).paddingBottom) };
  });
}

async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), Math.round(y));
}

test.describe("experience, desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("every job is in the DOM once, with its layer marker", async ({ page }) => {
    await page.goto("/");
    const articles = page.locator("section#pipeline li[data-scene-layer]");
    await expect(articles).toHaveCount(jobs.length);
    for (const [i, job] of jobs.entries()) {
      await expect(articles.nth(i)).toHaveAttribute("data-scene-layer", job.layer);
      await expect(articles.nth(i)).toContainText(job.title);
      await expect(articles.nth(i)).toContainText(job.dates);
    }
  });
});

test.describe("experience, phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the jobs stack vertically in order, one column", async ({ page }) => {
    await page.goto("/#pipeline");
    const boxes = await page
      .locator("section#pipeline li[data-scene-layer]")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top + window.scrollY })));
    expect(boxes).toHaveLength(jobs.length);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].y).toBeGreaterThan(boxes[i - 1].y);
      expect(Math.abs(boxes[i].x - boxes[0].x)).toBeLessThan(2);
    }
  });
});

test.describe("the audit diff", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("scrolling through types the fixes and counts them", async ({ page }) => {
    await page.goto("/");
    const counter = page.locator("[data-audit-counter]");
    const { top, distance } = await auditRange(page);

    await scrollToY(page, top - 600);
    await expect(counter).toHaveText(`0/${findings.length} fixed`);

    // Scrub through in steps, as a reader would
    for (let f = 0.2; f <= 1.001; f += 0.2) await scrollToY(page, top + distance * f + 40);
    await expect(counter).toHaveText(`${findings.length}/${findings.length} fixed`);
    // The text was there all along, for screen readers
    const list = page.getByRole("list", { name: "Findings and fixes" });
    for (const f of findings) await expect(list).toContainText(f.after);
  });

  // Hydration errors are not asserted here: with reduced motion the homelab's RequestJourney
  // (motion's useReducedMotion) still raises React #418, which is outside this stage.
  test("with reduced motion every fix is shown at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("section#audit").evaluate((el) => el.scrollIntoView());

    await expect(page.locator("[data-audit-counter]")).toHaveText(`${findings.length}/${findings.length} fixed`);
    await expect(page.locator("section#audit .pin-spacer")).toHaveCount(0);
    for (const f of findings) await expect(page.getByText(f.after, { exact: true })).toBeVisible();
  });
});
