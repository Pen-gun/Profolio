import { expect, test } from "@playwright/test";

import { findings } from "../../features/audit/data/audit";
import { jobs } from "../../features/journey/data/jobs";
import { requestPath } from "../../features/homelab/data/request-path";
import { containers } from "../../features/homelab/data/containers";
import { projects } from "../../features/projects/data/projects";
import { menuItems, navItems } from "../../lib/site";

test.describe("hero", () => {
  test("shows availability, one primary action, and a link to the projects", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("section#top");
    await expect(hero).toContainText("Available now for DevOps and DevSecOps roles");
    await expect(hero.getByRole("link", { name: "Hire me" })).toHaveAttribute("href", "/#contact");
    await expect(hero.getByRole("link", { name: "See my projects" })).toHaveAttribute("href", "/#work");
  });

  test("navbar 'Hire me' jumps to the contact section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Hire me" }).click();
    await expect(page.locator("#contact-title")).toBeInViewport();
  });
});

test.describe("homelab console", () => {
  test("boots all containers, then shows details for the one I pick", async ({ page }) => {
    await page.goto("/#homelab");
    await expect(page.getByRole("list", { name: "Services on my homelab server" }).getByRole("button")).toHaveCount(containers.length);

    const detail = page.getByTestId("container-detail");
    await expect(detail.getByRole("heading")).toHaveText("project-management");

    await page.getByRole("button", { name: /dozzle/ }).click();
    await expect(detail.getByRole("heading")).toHaveText("dozzle");
    await expect(detail).toContainText("Home network and tailnet only");
    await expect(detail.getByRole("list", { name: "Request path" })).toContainText("Tailscale");
    await expect(page.getByRole("button", { name: /dozzle/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/#homelab");
    await page.getByRole("button", { name: /nginx/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("container-detail").getByRole("heading")).toHaveText("nginx");
  });
});

test("the old Compose project link opens the audiobook project", async ({ page }) => {
  await page.goto("/projects/multi-container-apps");
  await expect(page).toHaveURL(/\/projects\/eartone$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Audiobook");
});

test.describe("navigation and content", () => {
  test("nav links jump to each section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const item of navItems) {
      await nav.getByRole("link", { name: item.label }).click();
      await expect(page).toHaveURL(new RegExp(`${item.href.slice(1)}$`));
      await expect(page.locator(`#${item.href.slice(2)}-title`)).toBeInViewport();
    }
  });

  test("objections open and close", async ({ page }) => {
    await page.goto("/#questions");
    const section = page.locator("section#questions");
    const first = section.locator("details").first();
    const second = section.locator("details").nth(1);
    await expect(first).toHaveAttribute("open", "");
    await expect(second).not.toHaveAttribute("open", "");
    await second.locator("summary").click();
    await expect(second).toHaveAttribute("open", "");
    await expect(second).toContainText("Not yet. I'm learning both.");
  });

  test("project tabs switch between DevOps and full-stack work", async ({ page }) => {
    await page.goto("/#work");
    const devops = projects.filter((p) => p.category === "devops");
    await expect(page.getByRole("link", { name: devops[0].title })).toBeVisible();
    await page.getByRole("tab", { name: "Full-stack" }).click();
    await expect(page.getByRole("link", { name: /NPIP/ })).toBeVisible();
    await expect(page.getByRole("link", { name: devops[0].title })).toBeHidden();
  });

  test("a case study leads with the outcome, then moves on to the next one", async ({ page }) => {
    await page.goto("/#work");
    // Wait out the scroll to #work so the click doesn't land on a moving link
    const first = page.getByRole("link", { name: projects[0].title });
    await expect(first).toBeInViewport();
    await page.waitForTimeout(600);
    await first.click();
    await expect(page).toHaveURL(`/projects/${projects[0].slug}`);
    await expect(page.getByText(projects[0].outcome)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Security decisions" })).toBeVisible();

    await page.getByRole("navigation", { name: "Next case study" }).getByRole("link").click();
    await expect(page).toHaveURL(`/projects/${projects[1].slug}`);

    await page.getByRole("link", { name: "All projects" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });

  test("a deep link lands on a fully visible heading", async ({ page }) => {
    await page.goto("/#audit");
    const title = page.locator("#audit-title");
    await expect(title).toBeInViewport();
    await page.waitForTimeout(1500);
    const style = await title.evaluate((h) => {
      const s = getComputedStyle(h);
      return { opacity: Number(s.opacity), ty: s.transform === "none" ? 0 : new DOMMatrix(s.transform).m42 };
    });
    expect(style.opacity).toBe(1);
    expect(Math.abs(style.ty)).toBeLessThan(1);
    await expect(title).toBeInViewport();
  });
});

test.describe("homelab and audit content", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("scrolling walks the request through the homelab", async ({ page }) => {
    await page.goto("/#homelab");
    const scene = page.locator("#homelab div[aria-hidden=true].relative").first();
    await expect(scene).toBeVisible();
    const { top, height } = await scene.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, height: r.height };
    });
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + height - 900 - 10);
    await expect(scene.getByText(requestPath.at(-1)!.caption)).toBeVisible();
  });

  test("with reduced motion the request path is a plain, readable list", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#homelab");
    const list = page.getByRole("list", { name: "How a request reaches my homelab" });
    await expect(list).toBeVisible();
    await expect(list.getByRole("listitem")).toHaveCount(requestPath.length);
  });

  test("the audit shows every finding with its fix", async ({ page }) => {
    await page.goto("/#audit");
    const items = page.getByRole("list", { name: "Findings and fixes" }).getByRole("listitem");
    await expect(items).toHaveCount(findings.length);
    await expect(items.first()).toContainText(findings[0].before);
    await expect(items.first()).toContainText(findings[0].after);
  });
});

test.describe("hero stack jumps", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // Headless Chromium renders in software, so the scene stays off and the 2D strata takes the clicks
  test("each layer in the hero scrolls to the section or job that opens it", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Go to Security" }).click();
    await expect(page.locator("#audit-title")).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Go to Network" }).click();
    await expect(page.locator("#homelab-title")).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Go to Screen" }).click();
    await expect(page.getByRole("heading", { level: 3, name: jobs[0].title })).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    // The API work was in the second job
    await page.getByRole("button", { name: "Go to API" }).click();
    const apiJob = page.locator("section#pipeline li[data-scene-layer]").filter({ hasText: jobs[1].org });
    await expect.poll(async () => (await apiJob.boundingBox())!.y).toBeLessThan(120);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Go to Cluster" }).click();
    await expect(page.locator("#stack-title")).toBeInViewport();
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

  test("email button opens a pre-filled message", async ({ page }) => {
    await page.goto("/#contact");
    const href = await page.locator("section#contact").getByRole("link", { name: "Email me" }).getAttribute("href");
    expect(href).toMatch(/^mailto:[^?]+@[^?]+\?subject=DevOps/);
  });

  test("copy email puts the address on the clipboard and confirms it", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Copy email" }).click();
    await expect(page.getByText("Email copied").first()).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/@/);
  });

  test("the resume downloads as a PDF", async ({ page, request }) => {
    await page.goto("/#contact");
    const href = await page.getByRole("link", { name: "Download resume" }).getAttribute("href");
    const res = await request.get(href!);
    expect(res.ok()).toBe(true);
    expect(res.headers()["content-type"]).toContain("application/pdf");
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

test.describe("phone menu", () => {
  // The phone menu is the full index: the desktop nav plus Questions and Contact
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens, navigates, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Projects" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator("#work-title")).toBeInViewport();
  });

  test("the close button closes it and gives focus back to the menu button", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await dialog.getByRole("button", { name: "Close menu" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("lists every section in order, with the contact email", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    const links = dialog.getByRole("navigation", { name: "Sections" }).getByRole("link");
    await expect(links).toHaveCount(menuItems.length);
    for (const [i, item] of menuItems.entries()) {
      await expect(links.nth(i)).toHaveText(item.label);
      await expect(links.nth(i)).toHaveAttribute("href", item.href);
    }
    await expect(dialog.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
  });

  test("closes on Escape and gives focus back to the menu button", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("a section link closes the menu and lands on its heading", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await dialog.getByRole("link", { name: "Homelab" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#homelab$/);
    await expect(page.locator("#homelab-title")).toBeInViewport();
  });

  test("works from the keyboard alone, and keeps focus inside while open", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    // Focus is trapped inside the dialog
    for (let i = 0; i < menuItems.length + 6; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await dialog.getByRole("link", { name: "Tools" }).focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page.locator("#stack-title")).toBeInViewport();
  });

  test("with reduced motion it still opens, navigates and closes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await dialog.getByRole("link", { name: "Audit" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator("#audit-title")).toBeInViewport();
  });
});
