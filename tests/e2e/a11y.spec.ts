import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { projects } from "../../src/content/projects";

const desktopNav = (page: Page) => page.getByRole("navigation", { name: "Desktop" });
const dock = (page: Page) => page.getByRole("navigation", { name: "Taskbar" });
const iconNames = ["About Me", "Space Trader", "Card Log", "Northwind API", "How I Built This", "Contact"];

/**
 * Scans the app's own DOM. The live sites inside the project windows are cross-origin iframes,
 * so they are out of scope: the frame elements are excluded and their contents are never reached.
 */
async function scan(page: Page) {
  return new AxeBuilder({ page }).exclude("iframe").analyze();
}

async function expectNoSeriousIssues(page: Page, label: string) {
  const results = await scan(page);
  const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(
    bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
    `${label}: serious or critical axe issues`,
  ).toEqual([]);
}

/** Opens a desktop icon with the keyboard, which works the same on desktop and phone. */
async function openByKeyboard(page: Page, label: string) {
  await desktopNav(page).getByRole("button", { name: label }).focus();
  await page.keyboard.press("Enter");
}

async function settle(page: Page, name: string) {
  await page
    .getByRole("dialog", { name })
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
}

test.describe("axe", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the desktop (or phone home screen) has no serious or critical issues", async ({ page }) => {
    await expectNoSeriousIssues(page, "home");
  });

  test("desktop icon labels get a definite contrast verdict from axe", async ({ page }) => {
    // axe cannot judge text over a gradient or a text-shadow: it reports "incomplete" instead of a pass.
    // A solid label backing gives it a plain colour pair to measure.
    const results = await scan(page);
    const unsure = results.incomplete
      .filter((v) => v.id === "color-contrast")
      .flatMap((v) => v.nodes.map((n) => n.target.join(" ")))
      .filter((t) => t.includes("d-icon"));
    expect(unsure).toEqual([]);
    const passed = results.passes
      .filter((v) => v.id === "color-contrast")
      .flatMap((v) => v.nodes.map((n) => n.target.join(" ")));
    expect(passed.some((t) => t.includes("d-icon-label"))).toBe(true);
  });

  test("About Me has no serious or critical issues", async ({ page }, info) => {
    if (info.project.name === "phone") await openByKeyboard(page, "About Me");
    await expect(page.getByRole("dialog", { name: "About Me" })).toBeVisible();
    await settle(page, "About Me");
    await expectNoSeriousIssues(page, "About Me");
  });

  for (const p of projects) {
    test(`${p.name} window has no serious or critical issues`, async ({ page }) => {
      await openByKeyboard(page, p.shortName);
      await expect(page.getByRole("dialog", { name: p.name })).toBeVisible();
      await settle(page, p.name);
      await expectNoSeriousIssues(page, p.name);
    });
  }

  for (const label of ["How I Built This", "Contact"]) {
    test(`${label} window has no serious or critical issues`, async ({ page }) => {
      await openByKeyboard(page, label);
      await expect(page.getByRole("dialog", { name: label })).toBeVisible();
      await settle(page, label);
      await expectNoSeriousIssues(page, label);
    });
  }

  test("the Start menu, when open, has no serious or critical issues", async ({ page }) => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("menu", { name: "Start menu" })).toBeVisible();
    await expectNoSeriousIssues(page, "Start menu");
  });
});

test("keyboard only: Tab reaches every icon in order, Enter opens, Escape closes and focus returns", async ({
  page,
}, info) => {
  test.skip(info.project.name === "phone", "desktop keyboard run");
  await page.goto("/");
  const focusedId = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.windowId ?? null);

  // Tab order: the six icons, in order, from the top of the page.
  const seen: (string | null)[] = [];
  for (let i = 0; i < iconNames.length; i++) {
    await page.keyboard.press("Tab");
    seen.push(await focusedId());
  }
  const expected = await desktopNav(page)
    .getByRole("button")
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.windowId ?? null));
  expect(seen).toEqual(expected);
  expect(new Set(seen).size).toBe(iconNames.length);

  // Back to the first icon, then walk down the list: Enter opens, Escape closes, focus returns to that icon.
  await desktopNav(page).getByRole("button", { name: iconNames[0] }).focus();
  for (let i = 0; i < iconNames.length; i++) {
    const icon = desktopNav(page).getByRole("button", { name: iconNames[i] });
    await expect(icon).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: iconNames[i] });
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(icon).toBeFocused();
    if (i < iconNames.length - 1) await page.keyboard.press("Tab");
  }
});

test("reduced motion: a window opens without any running animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await openByKeyboard(page, "Contact");
  const win = page.getByRole("dialog", { name: "Contact" });
  await expect(win).toBeVisible();
  const state = await win.evaluate((el) => ({
    name: getComputedStyle(el).animationName,
    running: el.getAnimations().length,
  }));
  expect(state).toEqual({ name: "none", running: 0 });
});

test.describe("focus handling", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop focus handling");
    await page.goto("/");
  });

  test("choosing a Start menu row moves focus into the opened window", async ({ page }) => {
    await page.getByRole("button", { name: "Start" }).click();
    await page.getByRole("menuitem", { name: "Contact" }).click();
    await expect(page.getByRole("dialog", { name: "Contact" })).toBeFocused();
  });

  test("choosing a Start menu row with the keyboard moves focus into the opened window", async ({ page }) => {
    await page.getByRole("button", { name: "Start" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem").first()).toBeFocused();
    await page.getByRole("menuitem", { name: "Contact" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Contact" })).toBeFocused();
  });

  test("minimizing with the window's dot moves focus to the next window", async ({ page }) => {
    await openByKeyboard(page, "Contact");
    const contact = page.getByRole("dialog", { name: "Contact" });
    await contact.getByRole("button", { name: "Minimize" }).click();
    await expect(contact).toBeHidden();
    await expect(page.getByRole("dialog", { name: "About Me" })).toBeFocused();
  });

  test("minimizing the only window with its dot moves focus to its dock button", async ({ page }) => {
    const about = page.getByRole("dialog", { name: "About Me" });
    await about.getByRole("button", { name: "Minimize" }).click();
    await expect(about).toBeHidden();
    await expect(dock(page).getByRole("button", { name: "About Me" })).toBeFocused();
  });

  test("minimizing from the dock keeps focus on that dock button", async ({ page }) => {
    const btn = dock(page).getByRole("button", { name: "About Me" });
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "About Me" })).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test("Tab out of the open Start menu closes it and leaves focus on Start", async ({ page }) => {
    const start = page.getByRole("button", { name: "Start" });
    await start.click();
    const menu = page.getByRole("menu", { name: "Start menu" });
    await expect(menu).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(menu).toHaveCount(0);
    await expect(start).toBeFocused();
    await expect(start).toHaveAttribute("aria-expanded", "false");
  });

  test("Shift+Tab out of the open Start menu also closes it", async ({ page }) => {
    const start = page.getByRole("button", { name: "Start" });
    await start.click();
    const menu = page.getByRole("menu", { name: "Start menu" });
    await expect(menu).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await expect(menu).toHaveCount(0);
  });

  test("aria-controls on Start points at the menu only while it is open", async ({ page }) => {
    const start = page.getByRole("button", { name: "Start" });
    await expect(start).not.toHaveAttribute("aria-controls", /.*/);
    await start.click();
    await expect(start).toHaveAttribute("aria-controls", "start-menu");
    await expect(page.locator("#start-menu")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(start).not.toHaveAttribute("aria-controls", /.*/);
  });
});

test("Walkthrough: a nav button that disables itself hands focus to the other one", async ({ page }, info) => {
  // On the phone each screenshot is as wide as the strip, so the arrows really scroll (on a wide desktop window all three fit).
  test.skip(info.project.name !== "phone", "needs a strip that scrolls");
  await page.goto("/");
  await openByKeyboard(page, "Card Log");
  const win = page.getByRole("dialog", { name: "Card Log" });
  const next = win.getByRole("button", { name: "Next screenshot" });
  const prev = win.getByRole("button", { name: "Previous screenshot" });
  await expect(prev).toBeDisabled();
  const count = win.locator(".wt-count");
  const total = Number(/of (\d+)/.exec((await count.textContent()) ?? "")?.[1]);
  expect(total).toBeGreaterThan(1);
  // Walk to the last screenshot; Next disables itself on the last press.
  await next.focus();
  for (let k = 2; k <= total; k++) {
    await page.keyboard.press("Enter");
    await expect(count).toHaveText(`${k} of ${total}`);
  }
  await expect(next).toBeDisabled();
  await expect(prev).toBeFocused();
  // And back to the first: Previous disables itself and hands focus to Next.
  for (let k = total - 1; k >= 1; k--) {
    await page.keyboard.press("Enter");
    await expect(count).toHaveText(`${k} of ${total}`);
  }
  await expect(prev).toBeDisabled();
  await expect(next).toBeFocused();
});
