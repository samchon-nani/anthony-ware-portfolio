import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const desktopIcons = (page: Page) => page.getByRole("navigation", { name: "Desktop" });
const dock = (page: Page) => page.getByRole("navigation", { name: "Taskbar" });

/** The area windows live in: the viewport above the dock. */
async function areaBottom(page: Page) {
  const box = await dock(page).boundingBox();
  return box!.y;
}

async function titleBar(page: Page, name: string) {
  return page.getByRole("dialog", { name }).locator(".win-bar");
}

/** Wait for the 160ms open animation to finish so bounding boxes are not mid-scale. */
async function settle(page: Page, name: string) {
  await page
    .getByRole("dialog", { name })
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
}

async function drag(page: Page, name: string, dx: number, dy: number) {
  await settle(page, name);
  const bar = await titleBar(page, name);
  const box = (await bar.boundingBox())!;
  // Grab the empty middle of the bar (the title text is centered, so go near the right of centre).
  const sx = box.x + box.width * 0.75;
  const sy = box.y + box.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(sx + dx / 2, sy + dy / 2, { steps: 5 });
  await page.mouse.move(sx + dx, sy + dy, { steps: 5 });
  await page.mouse.up();
}

test.describe("window", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop windows");
    await page.goto("/");
  });

  test("is a dialog labelled by its title, with named dot buttons", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await expect(win).toBeVisible();
    await expect(win.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(win.getByRole("button", { name: "Minimize" })).toBeVisible();
    await expect(win.getByRole("button", { name: "Maximize" })).toBeVisible();
  });

  test("clicking an inactive window brings it to the front", async ({ page }) => {
    await desktopIcons(page).getByRole("button", { name: "Contact" }).dblclick();
    const about = page.getByRole("dialog", { name: "About Me" });
    const contact = page.getByRole("dialog", { name: "Contact" });
    const zOf = (l: typeof about) => l.evaluate((el) => Number(getComputedStyle(el.parentElement!).zIndex));
    expect(await zOf(contact)).toBeGreaterThan(await zOf(about));
    // Click the visible left strip of About Me (Contact is cascaded right/down of it).
    await about.locator(".win-bar").click({ position: { x: 150, y: 20 } });
    expect(await zOf(about)).toBeGreaterThan(await zOf(contact));
    await expect(dock(page).getByRole("button", { name: "About Me" })).toHaveAttribute("aria-pressed", "true");
  });

  test("dragging the title bar moves the window", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await settle(page, "About Me");
    const before = (await win.boundingBox())!;
    await drag(page, "About Me", 120, 60);
    const after = (await win.boundingBox())!;
    expect(Math.round(after.x - before.x)).toBe(120);
    expect(Math.round(after.y - before.y)).toBe(60);
  });

  test("dragging a dot button does not move the window", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await settle(page, "About Me");
    const before = (await win.boundingBox())!;
    const dot = win.getByRole("button", { name: "Minimize" });
    const b = (await dot.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + 200, b.y + 120, { steps: 5 });
    await page.mouse.up();
    // Release lands off the button, so no click; the window stays put.
    const after = (await win.boundingBox())!;
    expect(after.x).toBe(before.x);
    expect(after.y).toBe(before.y);
  });

  test("dragging past the viewport edge keeps the title bar visible above the dock", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await drag(page, "About Me", 3000, 3000);
    const box = (await win.boundingBox())!;
    const vp = page.viewportSize()!;
    const bottom = await areaBottom(page);
    expect(box.y).toBeLessThanOrEqual(bottom - 46 + 1);
    expect(box.x).toBeLessThan(vp.width - 100);

    await drag(page, "About Me", -6000, -6000);
    const box2 = (await win.boundingBox())!;
    expect(box2.y).toBeGreaterThanOrEqual(0);
    expect(box2.x + box2.width).toBeGreaterThan(100);
  });

  test("shrinking the viewport re-clamps open windows", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const win = page.getByRole("dialog", { name: "About Me" });
    // Push the window to the bottom-right extreme of the large viewport.
    await drag(page, "About Me", 3000, 3000);
    const before = (await win.boundingBox())!;
    expect(before.x).toBeGreaterThan(1280 - 120);
    expect(before.y).toBeGreaterThan(720 - 46);

    await page.setViewportSize({ width: 1280, height: 720 });
    await expect
      .poll(async () => {
        const box = (await win.boundingBox())!;
        const bottom = await areaBottom(page);
        return box.y <= bottom - 46 + 1 && box.x <= 1280 - 120 + 1;
      })
      .toBe(true);
    const after = (await win.boundingBox())!;
    expect(after.x).toBeLessThan(before.x);
    expect(after.y).toBeLessThan(before.y);
  });

  test("maximize fills the area above the dock and disables dragging", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await win.getByRole("button", { name: "Maximize" }).click();
    const vp = page.viewportSize()!;
    const bottom = await areaBottom(page);
    await expect
      .poll(async () => {
        const b = (await win.boundingBox())!;
        return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
      })
      .toEqual([0, 0, vp.width, Math.round(bottom)]);
    await drag(page, "About Me", 100, 100);
    const b = (await win.boundingBox())!;
    expect(Math.round(b.x)).toBe(0);
    expect(Math.round(b.y)).toBe(0);
    // Toggle back.
    await win.getByRole("button", { name: "Maximize" }).click();
    const r = (await win.boundingBox())!;
    expect(r.width).toBeLessThan(vp.width);
  });

  test("minimize hides the window but keeps its dock button", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await win.getByRole("button", { name: "Minimize" }).click();
    await expect(win).toBeHidden();
    await expect(dock(page).getByRole("button", { name: "About Me" })).toBeVisible();
  });

  test("close removes the window and returns focus to its icon", async ({ page }) => {
    const win = page.getByRole("dialog", { name: "About Me" });
    await win.getByRole("button", { name: "Close" }).click();
    await expect(win).toBeHidden();
    await expect(desktopIcons(page).getByRole("button", { name: "About Me" })).toBeFocused();
  });

  test("opening a window moves focus into it; Escape closes it and focus returns to its icon", async ({ page }) => {
    const icon = desktopIcons(page).getByRole("button", { name: "Contact" });
    await icon.focus();
    await page.keyboard.press("Enter");
    const win = page.getByRole("dialog", { name: "Contact" });
    await expect(win).toBeVisible();
    await expect(win).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(win).toBeHidden();
    await expect(icon).toBeFocused();
  });

  test("choosing a Start row moves focus into the window", async ({ page }) => {
    await page.getByRole("button", { name: "Start" }).click();
    await page.getByRole("menuitem", { name: "Northwind API" }).click();
    await expect(page.getByRole("dialog", { name: "Northwind API" })).toBeFocused();
  });
});

test.describe("window on a phone", () => {
  test("opens full screen with a back bar and no drag handles", async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone project only");
    await page.goto("/");
    // A phone starts on the home screen: open About Me from the profile card.
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: /Anthony Ware/ }).click();
    const win = page.getByRole("dialog", { name: "About Me" });
    await expect(win).toBeVisible();
    await expect(win.getByRole("button", { name: "Close" })).toHaveCount(0);
    await settle(page, "About Me");
    const box = (await win.boundingBox())!;
    expect(Math.round(box.x)).toBe(0);
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.width)).toBe(page.viewportSize()!.width);
    await win.getByRole("button", { name: "Back to desktop" }).click();
    await expect(win).toBeHidden();
  });
});
