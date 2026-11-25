import { expect, test } from "@playwright/test";

import { projects } from "../../features/projects/data/projects";

test.describe("homelab console", () => {
  test("boots all containers, then shows details for the one I pick", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("# 8 containers up")).toBeVisible({ timeout: 5000 });

    const detail = page.getByTestId("container-detail");
    await expect(detail.getByRole("heading")).toHaveText("jl-autopart");

    await page.getByRole("button", { name: /vaultwarden/ }).click();
    await expect(detail.getByRole("heading")).toHaveText("vaultwarden");
    await expect(detail).toContainText("Tailnet only");
    await expect(detail.getByRole("list", { name: "Request path" })).toContainText("Tailscale");
    await expect(page.getByRole("button", { name: /vaultwarden/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /nginx/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("container-detail").getByRole("heading")).toHaveText("nginx");
  });
});

test.describe("navigation and story flow", () => {
  test("nav links jump to each section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [label, id] of [["Pipeline", "pipeline"], ["Work", "work"], ["Stack", "stack"], ["Contact", "contact"]]) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}-title`)).toBeInViewport();
    }
  });

  test("each section hands off to the next", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Read how I got here" }).click();
    await expect(page.locator("#pipeline-title")).toBeInViewport();
    await page.getByRole("link", { name: "See the work" }).click();
    await expect(page.locator("#work-title")).toBeInViewport();
    await page.getByRole("link", { name: "See the stack" }).click();
    await expect(page.locator("#stack-title")).toBeInViewport();
    await page.getByRole("link", { name: "Here's what I'm looking for" }).click();
    await expect(page.locator("#contact-title")).toBeInViewport();
  });

  test("project tabs switch between DevOps and full-stack work", async ({ page }) => {
    await page.goto("/#work");
    const devops = projects.filter((p) => p.category === "devops");
    await expect(page.getByRole("link", { name: devops[0].title })).toBeVisible();
    await page.getByRole("tab", { name: "Full-stack" }).click();
    await expect(page.getByRole("link", { name: /NPIP/ })).toBeVisible();
    await expect(page.getByRole("link", { name: devops[0].title })).toBeHidden();
  });

  test("opening a case study and following 'next' keeps the story going", async ({ page }) => {
    await page.goto("/#work");
    await page.getByRole("link", { name: projects[0].title }).click();
    await expect(page).toHaveURL(`/projects/${projects[0].slug}`);
    await expect(page.getByRole("heading", { name: "Security decisions" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "From the repo" })).toBeVisible();

    await page.getByRole("navigation", { name: "Next case study" }).getByRole("link").click();
    await expect(page).toHaveURL(`/projects/${projects[1].slug}`);

    await page.getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
});

test.describe("theme and contact", () => {
  test("theme toggle switches and survives a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).not.toHaveClass(/dark/);
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(html).toHaveClass(/dark/);
    await page.reload();
    await expect(html).toHaveClass(/dark/);
  });

  test("copy email puts the address on the clipboard and confirms it", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Copy email" }).click();
    await expect(page.getByText("Email copied").first()).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/@/);
  });

  test("profile links open in a new tab safely", async ({ page }) => {
    await page.goto("/#contact");
    const profiles = page.getByRole("list", { name: "Profiles" }).getByRole("link");
    await expect(profiles).toHaveCount(3);
    for (const link of await profiles.all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noreferrer/);
    }
  });
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens, navigates, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Work" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#work$/);
  });
});
