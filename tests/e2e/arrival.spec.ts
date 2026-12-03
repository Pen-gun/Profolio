import { expect, test } from "@playwright/test";

import { hero } from "../../features/hero/data/hero";

const HEADLINE = hero.headline.join(" ");
const overlay = "[data-boot-count]";

/**
 * Automated browsers (navigator.webdriver) skip the boot so every other suite runs
 * without waiting; `?boot=1` asks for it as a first-time visitor would see it.
 */
test.describe("arrival", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the boot log shows on a first visit, then gets out of the way", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/?boot=1");
    await expect(page.locator(overlay)).toBeVisible();
    await expect(page.locator(overlay)).toHaveText("100", { timeout: 5000 });
    await expect(page.locator(overlay)).toBeHidden({ timeout: 5000 });
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");

    const h1 = page.getByRole("heading", { level: 1, name: HEADLINE, exact: true });
    await expect(h1).toBeVisible();
    await expect(h1).toBeInViewport();
    // Scrolling is handed back
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    expect(errors).toEqual([]);
  });

  test("is skipped on a reload in the same session", async ({ page }) => {
    await page.goto("/?boot=1");
    await expect(page.locator(overlay)).toBeHidden({ timeout: 8000 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(page.locator(overlay)).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Escape skips it", async ({ page }) => {
    await page.goto("/?boot=1");
    await expect(page.locator(overlay)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(overlay)).toBeHidden({ timeout: 2500 });
  });

  test("deep links never boot", async ({ page }) => {
    await page.goto("/?boot=1#homelab");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(page.locator("#homelab-title")).toBeInViewport();
  });

  test("with reduced motion there is no boot and the headline is there at once", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?boot=1", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(page.locator("html")).not.toHaveClass(/hero-pending/);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(HEADLINE);
    for (const line of await page.locator("[data-line]").all()) {
      await expect(line).toHaveCSS("opacity", "1");
    }
    // Never split into animated words
    await expect(h1.locator("div")).toHaveCount(0);
    // No hydration mismatch (React #418) for reduced-motion visitors
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("the headline keeps its accessible name while split and after", async ({ page }) => {
    await page.goto("/");
    const h1 = page.locator("h1#hero-title");
    // While the intro runs the words are in masks; the name must still be the sentence pair
    await expect(page.getByRole("heading", { level: 1, name: HEADLINE, exact: true })).toBeVisible();
    // Once settled the split is reverted: plain text, no aria-label, same name
    await expect(h1).not.toHaveAttribute("aria-label", { timeout: 6000 });
    await expect(h1.locator("div")).toHaveCount(0);
    await expect(h1).toHaveText(HEADLINE);
    await expect(page.getByRole("heading", { level: 1, name: HEADLINE, exact: true })).toBeVisible();
  });
});
