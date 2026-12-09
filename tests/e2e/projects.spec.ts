import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { projects } from "../../src/content/projects";

const space = projects.find((p) => p.slug === "space-trader")!;
const northwind = projects.find((p) => p.slug === "northwind")!;
const cardLog = projects.find((p) => p.slug === "card-log")!;

async function openFromDesktop(page: Page, label: string) {
  await page.getByRole("navigation", { name: "Desktop" }).getByRole("button", { name: label }).dblclick();
}

/** Wait for the 160ms open animation to finish so bounding boxes are not mid-scale. */
async function settle(page: Page, name: string) {
  await page
    .getByRole("dialog", { name })
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
}

test.describe("project windows", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop layout");
    await page.goto("/");
  });

  test("@live Space Trader shows an iframe to its URL and the info panel copy", async ({ page }) => {
    await openFromDesktop(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    const frame = win.locator("iframe");
    await expect(frame).toHaveAttribute("src", space.url);
    await expect(frame).toHaveAttribute("title", space.name);
    const info = win.getByRole("button", { name: "Info" });
    if ((await info.getAttribute("aria-expanded")) === "false") await info.click();
    const panel = win.getByRole("complementary", { name: "Project info" });
    for (const text of [space.what, space.why, space.shows, space.tryIt!]) {
      await expect(panel).toContainText(text);
    }
    for (const s of space.stack) await expect(panel).toContainText(s);
    await expect(panel.getByRole("link", { name: "GitHub" })).toHaveAttribute("target", "_blank");
  });

  for (const size of [
    { width: 1440, height: 900 },
    { width: 1280, height: 720 },
  ]) {
    test(`@live Space Trader LAUNCH SIMULATOR is visible without scrolling at ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await openFromDesktop(page, "Space Trader");
      const win = page.getByRole("dialog", { name: space.name });
      await settle(page, space.name);
      const btn = win.frameLocator("iframe").getByRole("button", { name: /LAUNCH SIMULATOR/ });
      await expect(btn).toBeVisible({ timeout: 30_000 });
      await expect(btn).toBeInViewport({ ratio: 0.99 });
      // Fully inside the iframe's own box, not just the page viewport.
      const f = (await win.locator("iframe").boundingBox())!;
      const b = (await btn.boundingBox())!;
      expect(b.y).toBeGreaterThanOrEqual(f.y);
      expect(b.y + b.height).toBeLessThanOrEqual(f.y + f.height);
      expect(b.x + b.width).toBeLessThanOrEqual(f.x + f.width);
    });
  }

  test("@live Northwind loads in a frame without the fallback and shows the heads-up", async ({ page }) => {
    await openFromDesktop(page, "Northwind API");
    const win = page.getByRole("dialog", { name: northwind.name });
    await expect(win.locator("iframe")).toHaveAttribute("src", northwind.url);
    const info = win.getByRole("button", { name: "Info" });
    if ((await info.getAttribute("aria-expanded")) === "false") await info.click();
    await expect(win.getByRole("complementary", { name: "Project info" })).toContainText(northwind.headsUp!);
    await page.waitForTimeout(9000);
    await expect(win.locator("iframe")).toBeVisible();
    await expect(win.getByText("This project opens best in its own tab")).toHaveCount(0);
  });

  test("Card Log opens its demo in a frame; the info panel's Request access opens Contact", async ({ page }) => {
    await openFromDesktop(page, "Card Log");
    const win = page.getByRole("dialog", { name: cardLog.name });
    await expect(win.locator("iframe")).toHaveAttribute("src", "https://shortcut-duplicate-test.vercel.app/demo");
    await expect(win.locator("iframe")).toHaveAttribute("title", "Card Log");
    const info = win.getByRole("button", { name: "Info" });
    if ((await info.getAttribute("aria-expanded")) === "false") await info.click();
    const panel = win.getByRole("complementary", { name: "Project info" });
    await expect(panel).toContainText("Try the guest demo: no login needed, just start dragging cards.");
    await panel.getByRole("button", { name: "Request access" }).click();
    await expect(page.getByRole("dialog", { name: "Contact" })).toBeVisible();
  });

  test("@live Card Log demo renders inside its frame without the fallback", async ({ page }) => {
    const base = process.env.BASE_URL ?? "";
    test.skip(
      !base.startsWith("https://anthony-ware-portfolio.vercel.app"),
      "Card Log demo only allows framing from the production site",
    );
    await openFromDesktop(page, "Card Log");
    const win = page.getByRole("dialog", { name: cardLog.name });
    const body = win.frameLocator("iframe").locator("body");
    await expect(body).toBeVisible({ timeout: 30_000 });
    await expect(body).not.toHaveText("", { timeout: 30_000 });
    await page.waitForTimeout(9000);
    await expect(win.locator("iframe")).toBeVisible();
    await expect(win.getByText("This project opens best in its own tab")).toHaveCount(0);
  });

  test("info panel collapses to a 44px strip, and is collapsed by default below 1366px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openFromDesktop(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    const info = win.getByRole("button", { name: "Info" });
    await expect(info).toHaveAttribute("aria-expanded", "true");
    const panel = win.getByRole("complementary", { name: "Project info" });
    await expect(panel).toBeVisible();
    await info.click();
    await expect(info).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await settle(page, space.name);
    const box = (await win.locator(".pw-aside").boundingBox())!;
    expect(Math.round(box.width)).toBe(44);

    // New window below 1366px starts collapsed.
    await page.getByRole("dialog", { name: space.name }).getByRole("button", { name: "Close" }).click();
    await page.setViewportSize({ width: 1280, height: 720 });
    await openFromDesktop(page, "Space Trader");
    const reopened = page.getByRole("dialog", { name: space.name });
    await expect(reopened.getByRole("button", { name: "Info" })).toHaveAttribute("aria-expanded", "false");
    // The reopened window is fitted to the smaller screen: fully above the dock and inside the width.
    await settle(page, space.name);
    const wb = (await reopened.boundingBox())!;
    const dockTop = (await page.getByRole("navigation", { name: "Taskbar" }).boundingBox())!.y;
    expect(wb.y).toBeGreaterThanOrEqual(0);
    expect(wb.y + wb.height).toBeLessThanOrEqual(dockTop + 1);
    expect(wb.x + wb.width).toBeLessThanOrEqual(1280);
  });

  test("@live minimizing and restoring keeps the same frame without reloading it", async ({ page }) => {
    await openFromDesktop(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    const frame = win.locator("iframe");
    await expect(frame).toBeVisible();
    // Wait until the site has loaded, so only a later reload would count.
    await expect(win.frameLocator("iframe").getByRole("button", { name: /LAUNCH SIMULATOR/ })).toBeVisible({
      timeout: 30_000,
    });
    await frame.evaluate((el) => {
      const f = el as HTMLIFrameElement & { __mark?: number; __loads?: number };
      f.__mark = 42;
      f.__loads = 0;
      f.addEventListener("load", () => (f.__loads = (f.__loads ?? 0) + 1));
    });
    await win.getByRole("button", { name: "Minimize" }).click();
    await expect(win).toBeHidden();
    await page.getByRole("navigation", { name: "Taskbar" }).getByRole("button", { name: "Space Trader" }).click();
    await expect(win).toBeVisible();
    await page.waitForTimeout(1500);
    const result = await win.locator("iframe").evaluate((el) => {
      const f = el as HTMLIFrameElement & { __mark?: number; __loads?: number };
      return { mark: f.__mark, loads: f.__loads };
    });
    expect(result).toEqual({ mark: 42, loads: 0 });
  });

  test("@live clicking the title bar after the frame had focus lets Escape close the window", async ({ page }) => {
    await openFromDesktop(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    await win.locator("iframe").click({ position: { x: 20, y: 20 } });
    await win.locator(".win-bar").click({ position: { x: 300, y: 20 } });
    await page.keyboard.press("Escape");
    await expect(win).toBeHidden();
  });
});

test.describe("project windows on phones", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone layout");
    await page.goto("/");
  });

  test("info is a bottom sheet toggled by a button", async ({ page }) => {
    await openFromDesktop(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    const info = win.getByRole("button", { name: "Info" });
    await expect(info).toHaveAttribute("aria-expanded", "false");
    await info.click();
    await expect(info).toHaveAttribute("aria-expanded", "true");
    const sheet = win.getByRole("complementary", { name: "Project info" });
    await expect(sheet).toContainText(space.what);
    const box = (await sheet.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.width).toBeGreaterThanOrEqual(vp.width - 1);
    await expect(win.getByRole("link", { name: "Open in new tab" }).first()).toBeVisible();
  });
});
