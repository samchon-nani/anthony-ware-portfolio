import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { aboutMe } from "../../src/content/about";
import { projects } from "../../src/content/projects";

const space = projects.find((p) => p.slug === "space-trader")!;
const desktopNav = (page: Page) => page.getByRole("navigation", { name: "Desktop" });
const dock = (page: Page) => page.getByRole("navigation", { name: "Taskbar" });
const profileCard = (page: Page) => page.getByRole("button", { name: /Anthony Ware/ });

/** Wait for the 160ms open animation to finish so bounding boxes are not mid-scale. */
async function settle(page: Page, name: string) {
  await page
    .getByRole("dialog", { name })
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
}

async function noSidewaysScroll(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

/** Opens a desktop icon the way a visitor does: a tap on a phone. */
async function tapIcon(page: Page, label: string) {
  await desktopNav(page).getByRole("button", { name: label }).tap();
}

test.describe("phone layout (390x844)", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== "phone", "phone layout");
    await page.goto("/");
  });

  test("starts on the home screen: profile card on top, icons in a 3-column grid, no window open", async ({
    page,
  }) => {
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const card = profileCard(page);
    await expect(card).toBeVisible();
    await expect(card).toContainText(aboutMe.name);
    await expect(card).toContainText(aboutMe.role);

    const icons = desktopNav(page).getByRole("button");
    const count = await icons.count();
    expect(count).toBeGreaterThanOrEqual(4);
    const boxes = [];
    for (let i = 0; i < count; i++) boxes.push((await icons.nth(i).boundingBox())!);

    // Three per row: the first three share a row, the fourth starts the next.
    expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(2);
    expect(Math.abs(boxes[1].y - boxes[2].y)).toBeLessThan(2);
    expect(boxes[3].y).toBeGreaterThan(boxes[0].y + 40);
    expect(boxes[0].x).toBeLessThan(boxes[1].x);
    expect(boxes[1].x).toBeLessThan(boxes[2].x);
    expect(Math.abs(boxes[0].x - boxes[3].x)).toBeLessThan(2);

    // The card sits above the grid, and every icon is a 44px-or-larger target inside the screen.
    const cardBox = (await card.boundingBox())!;
    expect(cardBox.y + cardBox.height).toBeLessThanOrEqual(boxes[0].y);
    expect(cardBox.height).toBeGreaterThanOrEqual(44);
    for (const b of boxes) {
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(390);
    }
    await noSidewaysScroll(page);
  });

  test("a single tap on an icon opens its window", async ({ page }) => {
    await tapIcon(page, "Space Trader");
    await expect(page.getByRole("dialog", { name: space.name })).toBeVisible();
  });

  test("the profile card opens About Me full screen, with a back button", async ({ page }) => {
    await profileCard(page).tap();
    const win = page.getByRole("dialog", { name: "About Me" });
    await expect(win).toBeVisible();
    await settle(page, "About Me");
    const box = (await win.boundingBox())!;
    expect(Math.round(box.x)).toBe(0);
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.width)).toBe(390);
    const dockTop = (await dock(page).boundingBox())!.y;
    expect(box.y + box.height).toBeLessThanOrEqual(dockTop);
    await noSidewaysScroll(page);
    await win.getByRole("button", { name: "Back to desktop" }).tap();
    await expect(win).toBeHidden();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Focus goes back to the card that opened it.
    await expect(profileCard(page)).toBeFocused();
  });

  test("the back button returns focus to the icon that opened the window", async ({ page }) => {
    await tapIcon(page, "Northwind API");
    const win = page.getByRole("dialog", { name: "Northwind API" });
    await expect(win).toBeVisible();
    await win.getByRole("button", { name: "Back to desktop" }).tap();
    await expect(win).toHaveCount(0);
    await expect(desktopNav(page).getByRole("button", { name: "Northwind API" })).toBeFocused();
  });

  test("a project shows the live site with the info bottom sheet, and nothing scrolls sideways", async ({
    page,
  }) => {
    await tapIcon(page, "Space Trader");
    const win = page.getByRole("dialog", { name: space.name });
    await settle(page, space.name);
    await expect(win.locator("iframe")).toHaveAttribute("src", space.url);
    const frameBox = (await win.locator("iframe").boundingBox())!;
    expect(frameBox.width).toBeGreaterThanOrEqual(389);
    await win.getByRole("button", { name: "Info" }).tap();
    const sheet = win.getByRole("complementary", { name: "Project info" });
    await expect(sheet).toBeVisible();
    // The sheet is the panel's scrolling wrapper (the panel inside it can be taller and scroll).
    const box = (await win.locator(".pw-aside").boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(389);
    const dockTop = (await dock(page).boundingBox())!.y;
    expect(box.y + box.height).toBeLessThanOrEqual(dockTop + 1);
    await noSidewaysScroll(page);
  });

  test("How I Built This does not scroll sideways", async ({ page }) => {
    await tapIcon(page, "How I Built This");
    await expect(page.getByRole("dialog", { name: "How I Built This" })).toBeVisible();
    await settle(page, "How I Built This");
    await noSidewaysScroll(page);
  });

  test("window titles stay readable at 320px wide", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const label of ["How I Built This", "Northwind API"]) {
      await tapIcon(page, label);
      const title = page.getByRole("dialog").getByRole("heading", { level: 2 });
      await expect(title).toBeVisible();
      const m = await title.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      expect(m.scroll, `${label} title is cut off`).toBeLessThanOrEqual(m.client);
      await page.getByRole("button", { name: "Back to desktop" }).tap();
    }
    await noSidewaysScroll(page);
  });

  test("the dock's edge buttons keep their whole focus ring", async ({ page }) => {
    // Open several windows through the Start menu so the dock fills up and scrolls.
    for (const name of ["About Me", "Space Trader", "Contact", "How I Built This"]) {
      await page.getByRole("button", { name: "Start" }).tap();
      await page.getByRole("menuitem", { name }).tap();
    }
    const d = dock(page);
    // The test is only meaningful if the dock really overflows and scrolls.
    const overflow = await d.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(overflow.scroll, "the dock should overflow").toBeGreaterThan(overflow.client);
    const buttons = d.getByRole("button");
    for (const idx of [0, (await buttons.count()) - 1]) {
      const btn = buttons.nth(idx);
      // Focus scrolls it into view, as keyboard use does (this honours the dock's scroll padding).
      await btn.focus();
      const dBox = (await d.boundingBox())!;
      const b = (await btn.boundingBox())!;
      // The ring reaches 4px beyond the button on every side (--focus-ring).
      expect(b.x - 4).toBeGreaterThanOrEqual(dBox.x);
      expect(b.x + b.width + 4).toBeLessThanOrEqual(dBox.x + dBox.width);
      expect(b.y - 4).toBeGreaterThanOrEqual(dBox.y);
      expect(b.y + b.height + 4).toBeLessThanOrEqual(dBox.y + dBox.height);
    }
    for (const b of await buttons.all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("phone deep link", () => {
  test("/projects/card-log opens full screen with no welcome card", async ({ page: _p, browser, baseURL }, info) => {
    test.skip(info.project.name !== "phone", "phone layout");
    // A fresh visit: no welcome flag set.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, baseURL });
    const page = await context.newPage();
    await page.goto("/projects/card-log");
    const win = page.getByRole("dialog", { name: "Card Log" });
    await expect(win).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Welcome" })).toHaveCount(0);
    await settle(page, "Card Log");
    const box = (await win.boundingBox())!;
    expect(Math.round(box.x)).toBe(0);
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.width)).toBe(390);
    await expect(win.getByRole("button", { name: "Back to desktop" })).toBeVisible();
    await noSidewaysScroll(page);
    await context.close();
  });
});

test.describe("small laptop (1280x720)", () => {
  test("About Me and Space Trader both sit inside the area above the dock", async ({ page }, info) => {
    test.skip(info.project.name === "phone", "laptop layout");
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await desktopNav(page).getByRole("button", { name: "Space Trader" }).dblclick();
    await expect(page.getByRole("dialog", { name: space.name })).toBeVisible();
    await settle(page, space.name);
    await settle(page, "About Me");
    const dockTop = (await dock(page).boundingBox())!.y;
    for (const name of ["About Me", space.name]) {
      const b = (await page.getByRole("dialog", { name }).boundingBox())!;
      expect(b.x, `${name} left`).toBeGreaterThanOrEqual(0);
      expect(b.y, `${name} top`).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width, `${name} right`).toBeLessThanOrEqual(1280);
      expect(b.y + b.height, `${name} bottom`).toBeLessThanOrEqual(dockTop);
    }
    await noSidewaysScroll(page);
  });
});
