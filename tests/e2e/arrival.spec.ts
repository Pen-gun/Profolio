import { expect, test } from "@playwright/test";

import { hero } from "../../features/hero/data/hero";

/** The page opens on the headline: there is no intro to wait for. */
test.describe("arrival", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the headline is visible on first load, and the page scrolls at once", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1, name: hero.headline, exact: true });
    await expect(h1).toBeVisible();
    await expect(h1).toBeInViewport();
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    expect(errors).toEqual([]);
  });

  test("with reduced motion the headline is plain text and there are no hydration errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(hero.headline);
    // No hydration mismatch (React #418) for reduced-motion visitors
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
});
