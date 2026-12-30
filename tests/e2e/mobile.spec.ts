import { expect, test } from "@playwright/test";

/**
 * Mobile: touch targets, the tools list columns, and the landscape first screen.
 */

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const landscape = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true };

test.describe("phone, portrait", () => {
  test.use(phone);

  test("standalone links and controls are at least 44px tall", async ({ page }) => {
    await page.goto("/");
    const targets = [
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Paras Limbu" }),
      page.locator("section#top").getByRole("link", { name: "Hire me" }),
      page.locator("section#top").getByRole("link", { name: "See my projects" }),
      page.locator("section#audit").getByRole("link", { name: "Read about the app" }),
      page.getByRole("tab", { name: "DevOps and security" }),
      page.getByRole("tab", { name: "Full-stack" }),
      page.locator("section#contact").getByRole("link", { name: "GitHub" }),
      page.locator("section#contact").getByRole("link", { name: "LinkedIn" }),
    ];
    for (const target of targets) {
      const box = await target.boundingBox();
      expect(box, (await target.textContent()) ?? "").not.toBeNull();
      expect(box!.height, (await target.textContent()) ?? "").toBeGreaterThanOrEqual(44);
    }
  });

  test("the tools list uses two columns", async ({ page }) => {
    await page.goto("/");
    const groups = page.locator("section#stack h3");
    const [a, b] = [await groups.nth(0).boundingBox(), await groups.nth(1).boundingBox()];
    expect(Math.round(a!.y)).toBe(Math.round(b!.y));
    expect(b!.x).toBeGreaterThan(a!.x);
  });
});

test.describe("phone, landscape", () => {
  test.use(landscape);

  test("Hire me is on the first screen", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("section#top").getByRole("link", { name: "Hire me" })).toBeInViewport({ ratio: 1 });
  });
});
