import { expect, test } from "@playwright/test";

import { proofStats } from "../../features/hero/data/hero";
import { projects } from "../../features/projects/data/projects";
import { findings } from "../../features/audit/data/audit";
import { requestPath } from "../../features/homelab/data/request-path";
import { chapterHref, chapters } from "../../features/story/data/chapters";

test.describe("prologue", () => {
  test("shows availability, one primary action, and a door into the story", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("section#top");
    await expect(hero).toContainText("Available now for DevOps and DevSecOps roles");
    await expect(hero.getByRole("link", { name: "Hire me" })).toHaveAttribute("href", "/#contact");
    await expect(hero.getByRole("link", { name: "Read how I got here" })).toHaveAttribute("href", "/#pipeline");
  });

  test("every proof number takes you to its evidence", async ({ page }) => {
    for (const stat of proofStats) {
      await page.goto("/");
      await page.locator('dl[aria-label="Proof"]').getByRole("link", { name: new RegExp(stat.label) }).click();
      if (stat.href.startsWith("/#")) {
        const id = stat.href.slice(2);
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect(page.locator(`#${id}-title`)).toBeInViewport();
      } else {
        await expect(page).toHaveURL(stat.href);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
    }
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
    await expect(page.getByText("# 8 containers up")).toBeVisible({ timeout: 5000 });

    const detail = page.getByTestId("container-detail");
    await expect(detail.getByRole("heading")).toHaveText("project-management");

    await page.getByRole("button", { name: /vaultwarden/ }).click();
    await expect(detail.getByRole("heading")).toHaveText("vaultwarden");
    await expect(detail).toContainText("Tailnet only");
    await expect(detail.getByRole("list", { name: "Request path" })).toContainText("Tailscale");
    await expect(page.getByRole("button", { name: /vaultwarden/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("works from the keyboard", async ({ page }) => {
    await page.goto("/#homelab");
    await page.getByRole("button", { name: /nginx/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("container-detail").getByRole("heading")).toHaveText("nginx");
  });
});

test.describe("navigation and story flow", () => {
  test("nav links jump to each section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [label, id] of [["Story", "pipeline"], ["Homelab", "homelab"], ["Audit", "audit"], ["Work", "work"], ["Stack", "stack"]]) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}-title`)).toBeInViewport();
    }
  });

  test("each section hands off to the next", async ({ page }) => {
    await page.goto("/");
    await page.locator("section#top").getByRole("link", { name: "Read how I got here" }).click();
    await expect(page.locator("#pipeline-title")).toBeInViewport();
    await page.getByRole("link", { name: "Go down to the server" }).click();
    await expect(page.locator("#homelab-title")).toBeInViewport();
    await page.getByRole("link", { name: "See the receipts" }).click();
    await expect(page.locator("#work-title")).toBeInViewport();
    await page.getByRole("link", { name: "See the stack" }).click();
    await expect(page.locator("#stack-title")).toBeInViewport();
    await page.getByRole("link", { name: "here are the questions you're probably asking" }).click();
    await expect(page.locator("#questions-title")).toBeInViewport();
  });

  test("what-you-get reasons link to proof", async ({ page }) => {
    await page.goto("/#value");
    // Wait out the scroll to #value so the click doesn't land on a moving link
    const link = page.getByRole("link", { name: "See the pipeline" });
    await expect(link).toBeInViewport();
    await page.waitForTimeout(600);
    await link.click();
    await expect(page).toHaveURL("/projects/project-management");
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
    await expect(second).toContainText("Not yet, and I won't pretend otherwise.");
  });

  test("project tabs switch between DevOps and full-stack work", async ({ page }) => {
    await page.goto("/#work");
    const devops = projects.filter((p) => p.category === "devops");
    await expect(page.getByRole("link", { name: devops[0].title })).toBeVisible();
    await page.getByRole("tab", { name: "Full-stack" }).click();
    await expect(page.getByRole("link", { name: /NPIP/ })).toBeVisible();
    await expect(page.getByRole("link", { name: devops[0].title })).toBeHidden();
  });

  test("a case study leads with the outcome, asks for the hire, then moves on", async ({ page }) => {
    await page.goto("/#work");
    // Wait out the scroll to #work so the click doesn't land on a moving link
    const first = page.getByRole("link", { name: projects[0].title });
    await expect(first).toBeInViewport();
    await page.waitForTimeout(600);
    await first.click();
    await expect(page).toHaveURL(`/projects/${projects[0].slug}`);
    await expect(page.getByText(projects[0].outcome)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Security decisions" })).toBeVisible();

    await expect(page.getByRole("complementary", { name: "Hire me" }).getByRole("link", { name: "Hire me" })).toHaveAttribute("href", "/#contact");

    await page.getByRole("navigation", { name: "Next case study" }).getByRole("link").click();
    await expect(page).toHaveURL(`/projects/${projects[1].slug}`);

    await page.getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
});

test.describe("story mechanics", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the nav shows which layer of the stack you're reading", async ({ page }) => {
    await page.goto("/#audit");
    await expect(page.getByRole("navigation", { name: "Main" }).getByText("Layer 6 · Security")).toBeVisible();
    await page.goto("/#work");
    await expect(page.getByRole("navigation", { name: "Main" }).getByText("Receipts")).toBeVisible();
  });

  test("the strata gauge follows the job in view", async ({ page }) => {
    await page.goto("/#pipeline");
    const current = page.locator("section#pipeline [aria-current=step]");
    await expect(current).toContainText("Screen");
    // On desktop the jobs ride a pinned horizontal track, so the server job is reached by
    // scrolling to the end of the pin, not by scrolling its article into view
    await page.locator("[data-descent-stage] .pin-spacer").waitFor({ state: "attached" });
    await page.evaluate(() => {
      const stage = document.querySelector("[data-descent-stage]")!;
      const end = stage.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      window.scrollTo({ top: end - 2, behavior: "instant" });
    });
    await expect(current).toContainText("Server");
  });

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

  // The phone menu is the full index now: chapters are listed by title, so "Work" is "Receipts"
  test("opens, navigates, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Receipts" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator("#work-title")).toBeInViewport();
  });

  test("closes on Escape and gives focus back to the menu button", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog.getByRole("navigation", { name: "Chapters" }).getByRole("link")).toHaveCount(chapters.length);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("with reduced motion it still opens, navigates and closes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await dialog.getByRole("link", { name: "The audit" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator("#audit-title")).toBeInViewport();
  });
});

test.describe("index menu", () => {
  // The desktop nav has no Index button any more; the full index is the phone menu
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens from the nav and lists every chapter in order", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog).toBeVisible();
    const links = dialog.getByRole("navigation", { name: "Chapters" }).getByRole("link");
    await expect(links).toHaveCount(chapters.length);
    for (const [i, c] of chapters.entries()) {
      await expect(links.nth(i)).toHaveText(c.title);
      await expect(links.nth(i)).toHaveAttribute("href", chapterHref(c));
    }
    await expect(dialog.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
  });

  test("Escape closes it and focus returns to the menu button", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("marks the chapter you are reading", async ({ page }) => {
    await page.goto("/#audit");
    await page.waitForLoadState("load");
    await expect(page.locator("#audit-title")).toBeInViewport();
    // Keyboard, not click: Playwright scrolls a sticky element "into view" before clicking it, which moves the page
    await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Open menu" }).focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog.getByRole("link", { name: "The audit" })).toHaveAttribute("aria-current", "location");
    await expect(dialog.locator("[aria-current]")).toHaveCount(1);
  });

  test("a chapter link closes the menu and lands on its title", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Index" });
    await dialog.getByRole("link", { name: "The server in my room" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#homelab$/);
    await expect(page.locator("#homelab-title")).toBeInViewport();
  });

  test("works from the keyboard alone", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Open menu" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Index" });
    await expect(dialog).toBeVisible();
    // Focus is trapped inside the dialog
    for (let i = 0; i < chapters.length + 6; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await dialog.getByRole("link", { name: "Toolbelt" }).focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page.locator("#stack-title")).toBeInViewport();
  });
});

test.describe("chapter cards and heading reveals", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  const carded = chapters.filter((c) => c.card);
  const headingIds = ["pipeline", "homelab", "audit", "value", "work", "stack", "questions"];

  test("every stack chapter opens on its card, right before its section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-chapter-card]")).toHaveCount(carded.length);
    for (const c of carded) {
      const card = page.locator(`[data-chapter-card="${c.id}"]`);
      await expect(card).toHaveAttribute("data-chapter-number", c.number!);
      await expect(card).toHaveAttribute("data-scene-layer", c.layer!);
      await expect(card).toHaveAttribute("aria-hidden", "true");
      await expect(card).toContainText(c.card!.title);
      // Decorative: nothing inside can take focus
      await expect(card.locator("a, button, input, [tabindex]")).toHaveCount(0);
      // The next section on the page is the chapter's own
      const next = await card.evaluate((el) => {
        let n = el.nextElementSibling;
        while (n && n.tagName !== "SECTION") n = n.nextElementSibling;
        return n?.id;
      });
      expect(next).toBe(c.id);
    }
  });

  test("a deep link lands on a fully visible heading", async ({ page }) => {
    await page.goto("/#audit");
    const title = page.locator("#audit-title");
    await expect(title).toBeInViewport();
    await page.waitForTimeout(1500);
    const lines = await title.evaluate((h) => {
      const els = [...h.querySelectorAll<HTMLElement>(".heading-line")];
      return (els.length ? els : [h]).map((el) => {
        const s = getComputedStyle(el);
        const ty = s.transform === "none" ? 0 : new DOMMatrix(s.transform).m42;
        return { opacity: Number(s.opacity), ty };
      });
    });
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      expect(l.opacity).toBe(1);
      expect(Math.abs(l.ty)).toBeLessThan(1);
    }
    await expect(title).toBeInViewport();
  });

  test("headings keep their accessible names after the split", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const names: Record<string, string> = {};
    for (const id of headingIds) names[id] = (await page.locator(`#${id}-title`).textContent())!.trim();

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator(".heading-line").first()).toBeAttached();
    for (const id of headingIds) {
      await expect(page.locator(`#${id}-title`)).toHaveAccessibleName(names[id]);
      await expect(page.getByRole("heading", { level: 2, name: names[id], exact: true })).toHaveCount(1);
    }
  });

  test("with reduced motion the cards are static and headings are there at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.locator(".heading-line")).toHaveCount(0);
    for (const c of carded) {
      const card = page.locator(`[data-chapter-card="${c.id}"]`);
      await card.evaluate((el) => el.scrollIntoView());
      const { height, position } = await card.evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        position: getComputedStyle(el.querySelector("[data-card-stage]")!).position,
      }));
      expect(position).not.toBe("fixed");
      expect(height).toBeLessThan(900);
    }
    await page.locator("#work-title").evaluate((el) => el.scrollIntoView());
    expect(await page.locator("#work-title").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("on desktop each card pins while you scroll through it", async ({ page }) => {
    await page.goto("/");
    // Only the cards: the descent track and the audit terminal pin too
    await expect(page.locator("[data-chapter-card] .pin-spacer")).toHaveCount(carded.length);
    const card = page.locator('[data-chapter-card="homelab"]');
    const top = await card.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), top + 200);
    await expect
      .poll(() => card.locator("[data-card-stage]").evaluate((el) => Math.abs(Math.round(el.getBoundingClientRect().top))))
      .toBe(0);
  });
});

test.describe("hero stack jumps", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // Headless Chromium renders in software, so the scene stays off and the 2D strata takes the clicks
  test("each layer in the hero scrolls to the chapter that opens it", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Go to layer 6: Security" }).click();
    // Each stack chapter opens on its full-screen card
    await expect(page.locator('[data-chapter-card="audit"]')).toBeInViewport({ ratio: 0.8 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Go to layer 5: Network" }).click();
    await expect(page.locator('[data-chapter-card="homelab"]')).toBeInViewport({ ratio: 0.8 });
  });
});
