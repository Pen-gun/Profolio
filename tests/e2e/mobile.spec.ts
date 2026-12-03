import { expect, test } from "@playwright/test";

/**
 * Mobile fixes from docs/MOBILE_PLAN.md, held in place: touch targets, the landscape first
 * screen, and the boot fitting a short screen.
 */

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const landscape = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true };

test.describe("phone, portrait", () => {
  test.use(phone);

  test("standalone links and controls are at least 44px tall", async ({ page }) => {
    await page.goto("/?noboot");
    const targets = [
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Paras Limbu" }),
      page.locator("section#top").getByRole("link", { name: "Read how I got here" }),
      page.getByRole("link", { name: "Go down to the server" }),
      page.locator("section#audit").getByRole("link", { name: "Read the case study" }),
      page.getByRole("link", { name: "See the pipeline" }),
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

  test("the toolbelt uses two columns", async ({ page }) => {
    await page.goto("/?noboot");
    const groups = page.locator("section#stack h3");
    const [a, b] = [await groups.nth(0).boundingBox(), await groups.nth(1).boundingBox()];
    expect(Math.round(a!.y)).toBe(Math.round(b!.y));
    expect(b!.x).toBeGreaterThan(a!.x);
  });
});

test.describe("phone, landscape", () => {
  test.use(landscape);

  test("Hire me is on the first screen", async ({ page }) => {
    await page.goto("/?noboot");
    await expect(page.locator("section#top").getByRole("link", { name: "Hire me" })).toBeInViewport({ ratio: 1 });
  });

  test("the boot counter fits the screen", async ({ page }) => {
    await page.goto("/?boot=1");
    const counter = page.locator("[data-boot-count]");
    await expect(counter).toBeVisible();
    const box = await counter.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(390);
    await expect(page.getByText("tap to skip")).toBeVisible();
  });
});
