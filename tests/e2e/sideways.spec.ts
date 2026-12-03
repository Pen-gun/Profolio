import { expect, test, type Page } from "@playwright/test";

import { findings } from "../../features/audit/data/audit";
import { descentStages } from "../../features/journey/data/stages";

/**
 * Stage 6 of docs/IMMERSIVE_PLAN.md: the descent as a pinned horizontal track and the
 * audit diff scrubbed by scroll (desktop with motion), and their static fallbacks.
 */

/**
 * Scroll range of a pinned stage, in document y. The stages reserve their scroll room in CSS
 * (no pin spacing), so: descent = stage height minus one viewport; audit = the stage's bottom
 * padding, starting when the terminal reaches its pinned offset.
 */
async function descentRange(page: Page) {
  await page.locator("[data-descent-stage] .pin-spacer").waitFor({ state: "attached" });
  return page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>("[data-descent-stage]")!;
    return { top: stage.getBoundingClientRect().top + window.scrollY, distance: stage.offsetHeight - window.innerHeight };
  });
}

async function auditRange(page: Page) {
  await page.locator("[data-audit-stage] .pin-spacer").waitFor({ state: "attached" });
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

const trackX = (page: Page) =>
  page.locator("[data-descent-track] ol[aria-label='Three jobs, three layers']").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

test.describe("the descent, desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("vertical scroll slides the jobs sideways inside the pin", async ({ page }) => {
    await page.goto("/");
    const { top, distance } = await descentRange(page);
    expect(distance).toBeGreaterThan(400);

    await scrollToY(page, top + 2);
    await expect.poll(() => trackX(page)).toBeGreaterThan(-20);
    await scrollToY(page, top + distance * 0.6);
    await expect.poll(() => trackX(page)).toBeLessThan(-300);

    // The track is clipped inside the pin: the page never scrolls sideways
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });

  test("the gauge and the nav follow the job in front", async ({ page }) => {
    await page.goto("/");
    const { top, distance } = await descentRange(page);
    const nav = page.getByRole("navigation", { name: "Main" });
    const current = page.locator("section#pipeline [aria-current=step]");

    await scrollToY(page, top + 2);
    await expect(nav.getByText("Layer 1 · Screen")).toBeVisible();
    await expect(current).toContainText("Screen");

    await scrollToY(page, top + distance * 0.5);
    await expect(nav.getByText("Layer 3 · Container")).toBeVisible();
    await expect(current).toContainText("Container");

    await scrollToY(page, top + distance - 2);
    await expect(nav.getByText("Layer 4 · Server")).toBeVisible();
    await expect(current).toContainText("Server");
  });

  test("every job is in the DOM once, with its scene marker", async ({ page }) => {
    await page.goto("/");
    await descentRange(page);
    const articles = page.locator("section#pipeline article[data-scene-layer]");
    await expect(articles).toHaveCount(descentStages.length);
    for (const [i, stage] of descentStages.entries()) {
      await expect(articles.nth(i)).toHaveAttribute("data-scene-layer", stage.layer);
      await expect(articles.nth(i)).toContainText(stage.lesson);
      // The track tells the 3D scene where each job's moment is, in document y
      await expect(articles.nth(i)).toHaveAttribute("data-scene-at", /^\d+$/);
    }
  });
});

test.describe("the descent, phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("no pin, no track: the jobs stack vertically", async ({ page }) => {
    await page.goto("/#pipeline");
    await expect(page.locator("[data-descent-track]")).toHaveCount(0);
    await expect(page.locator("section#pipeline .pin-spacer")).toHaveCount(0);
    await expect(page.locator("[data-descent-stage]")).toHaveCount(0);
    const boxes = await page
      .locator("section#pipeline article[data-layer]")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top + window.scrollY })));
    expect(boxes).toHaveLength(descentStages.length);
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
    await expect(page.locator("[data-descent-track]")).toHaveCount(0);
    for (const f of findings) await expect(page.getByText(f.after, { exact: true })).toBeVisible();
  });
});
