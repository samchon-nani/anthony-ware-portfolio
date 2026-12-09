import { expect, test } from "./fixtures";
import { expect as rawExpect, test as rawTest } from "@playwright/test";
import { projects } from "../../src/content/projects";

const cardLog = projects.find((p) => p.slug === "card-log")!;
const northwind = projects.find((p) => p.slug === "northwind")!;

const win = (page: import("@playwright/test").Page, name: string) => page.getByRole("dialog", { name, exact: true });
const path = (page: import("@playwright/test").Page) => new URL(page.url()).pathname;

test.describe("deep links", () => {
  test.beforeEach(async ({}, info) => {
    test.skip(info.project.name === "phone", "desktop layout");
  });

  test("/projects/card-log opens the desktop with Card Log focused", async ({ page }) => {
    await page.goto("/projects/card-log");
    await expect(win(page, cardLog.name)).toBeVisible();
    await expect(win(page, cardLog.name)).not.toHaveClass(/is-idle/);
    await expect(win(page, "About Me")).toHaveClass(/is-idle/);
    await expect(page.locator(".desktop")).not.toHaveAttribute("inert", "");
  });

  test("opening and closing windows keeps the URL in step, without reloading", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => ((window as unknown as { __kept: boolean }).__kept = true));
    await page
      .getByRole("navigation", { name: "Desktop" })
      .getByRole("button", { name: northwind.shortName })
      .dblclick();
    await expect.poll(() => path(page)).toBe("/projects/northwind");
    await win(page, northwind.name).getByRole("button", { name: "Close" }).click();
    await expect.poll(() => path(page)).toBe("/");
    // Focusing About Me and a project: URL follows the focused window.
    await page.getByRole("navigation", { name: "Desktop" }).getByRole("button", { name: cardLog.shortName }).dblclick();
    await expect.poll(() => path(page)).toBe("/projects/card-log");
    await win(page, "About Me").click({ position: { x: 20, y: 200 } });
    await expect.poll(() => path(page)).toBe("/");
    expect(await page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
  });

  test("closing the project that opened from a deep link returns to /", async ({ page }) => {
    await page.goto("/projects/card-log");
    await win(page, cardLog.name).getByRole("button", { name: "Close" }).click();
    await expect.poll(() => path(page)).toBe("/");
  });

  test("an unknown project is a real 404 that still shows the desktop with About Me", async ({ page }) => {
    const res = await page.goto("/projects/nope");
    expect(res?.status()).toBe(404);
    await expect(win(page, "About Me")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Desktop" })).toBeVisible();
  });

  test("any unknown path is a 404 with the desktop", async ({ page }) => {
    const res = await page.goto("/nowhere/at-all");
    expect(res?.status()).toBe(404);
    await expect(win(page, "About Me")).toBeVisible();
  });

  test("each project page has its own title and Open Graph title", async ({ page }) => {
    for (const p of projects) {
      await page.goto(`/projects/${p.slug}`);
      await expect(page).toHaveTitle(`${p.name} · Anthony Ware`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", `${p.name} · Anthony Ware`);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", p.what);
    }
  });

  test("the home page has the site title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Anthony Ware");
  });

  for (const route of ["/", ...projects.map((p) => `/projects/${p.slug}`)]) {
    test(`${route} has a share image that really renders as a PNG`, async ({ page }) => {
      await page.goto(route);
      const og = page.locator('meta[property="og:image"]');
      await expect(og).toHaveCount(1);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
      await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Anthony Ware");
      const url = (await og.getAttribute("content"))!;
      const res = await page.request.get(url);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
      expect((await res.body()).length).toBeGreaterThan(1000);
    });
  }
});

// Raw Playwright (no pre-set welcomed flag) so this proves the deep link skips the welcome.
rawTest("a deep link shows no welcome card and leaves the desktop usable", async ({ page }, info) => {
  rawTest.skip(info.project.name === "phone", "desktop layout");
  await page.goto("/projects/card-log");
  await rawExpect(page.getByRole("dialog", { name: cardLog.name, exact: true })).toBeVisible();
  await rawExpect(page.getByRole("dialog", { name: "Welcome" })).toHaveCount(0);
  await rawExpect(page.locator(".desktop")).not.toHaveAttribute("inert", "");
});
