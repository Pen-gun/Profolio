import { expect, test } from "@playwright/test";

const widths = [360, 390, 768, 1024, 1440];
const pages = [
  { path: "/", name: "home" },
  { path: "/projects/project-management", name: "case-study" },
];

for (const width of widths) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const { path, name } of pages) {
      test(`${name} has no horizontal overflow`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path);
        await page.waitForLoadState("networkidle");

        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const offenders = [...document.querySelectorAll("body *")]
            .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
            .filter((el) => !el.closest("pre")) // code blocks scroll inside themselves
            .slice(0, 5)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
        });
        expect(overflow.offenders).toEqual([]);
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

        await page.screenshot({ path: `test-results/screens/${name}-${width}.png`, fullPage: true });
      });
    }

    test("shows the right navigation for this width", async ({ page }) => {
      await page.goto("/");
      const desktopLinks = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Experience" });
      const menuButton = page.getByRole("button", { name: "Open menu" });
      await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Hire me" })).toBeVisible();
      if (width >= 768) {
        await expect(desktopLinks).toBeVisible();
        await expect(menuButton).toBeHidden();
      } else {
        await expect(desktopLinks).toBeHidden();
        await expect(menuButton).toBeVisible();
      }
    });

    test("tap targets in the nav are at least 40px", async ({ page }) => {
      await page.goto("/");
      const button = width >= 768 ? page.getByRole("button", { name: /Switch to/ }) : page.getByRole("button", { name: "Open menu" });
      const box = await button.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(40);
    });
  });
}
