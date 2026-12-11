import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { aboutMe, contact, designLinks } from "../../src/content/about";

async function openFromDesktop(page: Page, label: string) {
  await page.getByRole("navigation", { name: "Desktop" }).getByRole("button", { name: label }).dblclick();
}

test.describe("about, contact and process windows", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop layout");
    await page.goto("/");
  });

  test("About Me shows the name, role, 3 highlights and 5 skill groups", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await expect(win.getByRole("heading", { name: "Anthony Ware" })).toBeVisible();
    await expect(win.getByText("Full stack web developer who builds with AI")).toBeVisible();
    await expect(win.getByText(aboutMe.summary)).toBeVisible();
    await expect(win.getByRole("list", { name: "Highlights" }).getByRole("listitem")).toHaveCount(3);
    for (const h of aboutMe.highlights) await expect(win.getByText(h)).toBeVisible();
    const skills = win.getByRole("group", { name: "Skills" });
    await expect(skills.getByRole("term")).toHaveCount(5);
    for (const g of aboutMe.skills) {
      await expect(skills.getByRole("term").filter({ hasText: g.group })).toHaveCount(1);
      await expect(skills).toContainText(g.items);
    }
    await expect(win).toContainText("Open to remote, hybrid or on-site work, and willing to relocate · Based in Carl Junction, MO");
    await expect(win.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", contact.github.href);
    await expect(win.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", contact.linkedin.href);
    await win.getByRole("button", { name: "Contact me" }).click();
    await expect(page.getByRole("dialog", { name: "Contact" })).toBeVisible();
  });

  test("Contact shows the email and Copy puts it on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openFromDesktop(page, "Contact");
    const win = page.getByRole("dialog", { name: "Contact" });
    await expect(win).toContainText("ware.d.anthony@gmail.com");
    await expect(win.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", contact.linkedin.href);
    await expect(win.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", contact.github.href);
    await win.getByRole("button", { name: "Copy" }).click();
    await expect(win.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ware.d.anthony@gmail.com");
  });

  test("Copy falls back to selecting the address when the clipboard is refused", async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("denied")) },
      });
    });
    await openFromDesktop(page, "Contact");
    const win = page.getByRole("dialog", { name: "Contact" });
    await win.getByRole("button", { name: "Copy" }).click();
    await expect(win.getByRole("status")).toContainText("The address is selected");
    expect(await page.evaluate(() => window.getSelection()?.toString().trim())).toBe("ware.d.anthony@gmail.com");
  });

  test("no text on the page looks like a phone number, with every window open", async ({ page }) => {
    for (const label of ["Contact", "How I Built This"]) await openFromDesktop(page, label);
    await expect(page.getByRole("dialog", { name: "How I Built This" })).toBeVisible();
    // Open every section of the log too.
    const how = page.getByRole("dialog", { name: "How I Built This" });
    const bodies: string[] = [];
    for (const s of ["Idea", "Design", "Build", "Launch", "Design brief", "All decisions"]) {
      await how.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: s, exact: true }).click();
      bodies.push(await page.locator("body").innerText());
    }
    for (const text of bodies) expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
  });

  test("How I Built This renders the log, switches sections and links to the design files", async ({ page }) => {
    await openFromDesktop(page, "How I Built This");
    const win = page.getByRole("dialog", { name: "How I Built This" });
    const nav = win.getByRole("navigation", { name: "Sections" });
    const names = ["Idea", "Design", "Build", "Launch", "Design brief", "All decisions"];
    await expect(nav.getByRole("button")).toHaveText(names);
    await expect(nav.getByRole("button", { name: "Idea", exact: true })).toHaveAttribute("aria-current", "true");
    await expect(win.getByRole("heading", { name: "Q1", exact: false }).first()).toBeVisible();
    // The note on the first line is an HTML comment: it must not show.
    await expect(win).not.toContainText("Public copy of the process log");

    await nav.getByRole("button", { name: "Design", exact: true }).click();
    await expect(nav.getByRole("button", { name: "Design", exact: true })).toHaveAttribute("aria-current", "true");
    await expect(nav.getByRole("button", { name: "Idea", exact: true })).not.toHaveAttribute("aria-current", "true");
    await expect(win).toContainText("Modern Glass");

    await nav.getByRole("button", { name: "Design brief", exact: true }).click();
    await expect(win).toContainText("Desktop Portfolio: Design Brief");

    await nav.getByRole("button", { name: "All decisions" }).click();
    await expect(win).toContainText("D1");
    await expect(win).toContainText("D16");

    // Keyboard: the nav buttons are focusable and Enter switches.
    await nav.getByRole("button", { name: "Build", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("button", { name: "Build", exact: true })).toHaveAttribute("aria-current", "true");

    const canvas = win.getByRole("link", { name: "Prototype screens" });
    const system = win.getByRole("link", { name: "Design System" });
    await expect(canvas).toHaveAttribute("href", designLinks.prototype);
    await expect(system).toHaveAttribute("href", designLinks.designSystem);
    for (const l of [canvas, system]) {
      await expect(l).toHaveAttribute("target", "_blank");
      await expect(l).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});

test.describe("process window on phones", () => {
  test("all six section buttons are visible and switch sections", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone layout");
    await page.goto("/");
    await openFromDesktop(page, "How I Built This");
    const win = page.getByRole("dialog", { name: "How I Built This" });
    const nav = win.getByRole("navigation", { name: "Sections" });
    for (const s of ["Idea", "Design", "Build", "Launch", "Design brief", "All decisions"]) {
      await expect(nav.getByRole("button", { name: s, exact: true })).toBeInViewport();
    }
    await nav.getByRole("button", { name: "All decisions" }).click();
    await expect(win).toContainText("D16");
  });
});
