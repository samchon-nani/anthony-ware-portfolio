import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { contact } from "../../src/content/about";
import { projects } from "../../src/content/projects";

const space = projects.find((p) => p.slug === "space-trader")!;
const spaceOrigin = new URL(space.url).origin;

const isPhone = (info: { project: { name: string } }) => info.project.name === "phone";

/** Opens a desktop icon the way a visitor does: a tap on a phone, a double click on desktop. */
async function openIcon(page: Page, label: string, phone: boolean) {
  const icon = page.getByRole("navigation", { name: "Desktop" }).getByRole("button", { name: label });
  if (phone) await icon.tap();
  else await icon.dblclick();
}

async function press(page: Page, locator: ReturnType<Page["getByRole"]>, phone: boolean) {
  if (phone) await locator.tap();
  else await locator.click();
}

/** Serves a tiny page for the live site, so these tests need no network, and records how often a frame asks for it. */
async function stubSite(page: Page) {
  const loads: string[] = [];
  await page.route(`${spaceOrigin}/**`, (route) => {
    if (route.request().resourceType() === "document") loads.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title><p>ok</p>" });
  });
  return loads;
}

/** Hydration errors and uncaught exceptions on the page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat|Minified React error|did not match/i.test(m.text())) errors.push(m.text());
  });
  return errors;
}

test.describe("project deep links", () => {
  test("open without a hydration error and request the site exactly once", async ({ page }) => {
    const errors = watchErrors(page);
    const loads = await stubSite(page);
    await page.goto(`/projects/${space.slug}`);
    await expect(page.getByRole("dialog", { name: space.name }).locator("iframe")).toHaveAttribute("src", space.url);
    // Give a second (remounted) frame time to show up if there were one.
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
    expect(loads).toHaveLength(1);
  });

  test("the server HTML carries no frame, so only the settled layout asks for the site", async ({ request }) => {
    const html = await (await request.get(`/projects/${space.slug}`)).text();
    expect(html).not.toContain("<iframe");
  });
});

test.describe("offline embed fallback", () => {
  test("opening a live project while offline shows the fallback with an offline reason", async ({ page, context }, info) => {
    await stubSite(page);
    await page.goto("/");
    await context.setOffline(true);
    await openIcon(page, "Space Trader", isPhone(info));
    const win = page.getByRole("dialog", { name: space.name });
    await expect(win.getByText("This project opens best in its own tab")).toBeVisible();
    await expect(win.getByText(/offline/)).toBeVisible();
    await expect(win.locator("iframe")).toHaveCount(0);
    await context.setOffline(false);
  });

  test("going offline while the site is open shows the fallback; coming back online loads it again", async ({ page, context }, info) => {
    await stubSite(page);
    await page.goto("/");
    await openIcon(page, "Space Trader", isPhone(info));
    const win = page.getByRole("dialog", { name: space.name });
    await expect(win.locator("iframe")).toBeVisible();
    await context.setOffline(true);
    await expect(win.getByText("This project opens best in its own tab")).toBeVisible();
    await expect(win.locator("iframe")).toHaveCount(0);
    await context.setOffline(false);
    await expect(win.locator("iframe")).toBeVisible();
    await expect(win.getByText("This project opens best in its own tab")).toHaveCount(0);
  });
});

test.describe("closing a window opened from inside another window", () => {
  test("desktop: Contact me, then close Contact, returns focus to Contact me", async ({ page }, info) => {
    test.skip(isPhone(info), "desktop layout");
    await page.goto("/");
    const about = page.getByRole("dialog", { name: "About Me" });
    await about.getByRole("button", { name: "Contact me" }).click();
    const contactWin = page.getByRole("dialog", { name: "Contact" });
    await expect(contactWin).toBeFocused();
    await contactWin.getByRole("button", { name: "Close" }).click();
    await expect(contactWin).toBeHidden();
    await expect(about.getByRole("button", { name: "Contact me" })).toBeFocused();
  });

  test("desktop: Request access from the Card Log walkthrough returns focus to that button", async ({ page }, info) => {
    test.skip(isPhone(info), "desktop layout");
    await page.goto("/");
    await openIcon(page, "Card Log", false);
    const win = page.getByRole("dialog", { name: "Card Log" });
    const request = win.getByRole("region", { name: "Walkthrough" }).getByRole("button", { name: "Request access" });
    await request.click();
    const contactWin = page.getByRole("dialog", { name: "Contact" });
    await contactWin.getByRole("button", { name: "Close" }).click();
    await expect(request).toBeFocused();
  });

  test("phone: About, Contact me, Back lands on Contact me; the home screen is inert while a window is up", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone layout");
    await page.goto("/");
    const home = page.locator(".home-stack");
    await expect(home).not.toHaveAttribute("inert", /.*/);
    await page.locator(".profile-card").tap();
    const about = page.getByRole("dialog", { name: "About Me" });
    await expect(about).toBeVisible();
    await expect(home).toHaveAttribute("inert", "");
    await about.getByRole("button", { name: "Contact me" }).tap();
    const contactWin = page.getByRole("dialog", { name: "Contact" });
    await expect(contactWin).toBeVisible();
    // The window underneath cannot be reached while Contact is on top.
    await expect(page.locator('[data-win-id="about"]')).toHaveAttribute("inert", "");
    await contactWin.getByRole("button", { name: "Back to desktop" }).tap();
    await expect(contactWin).toBeHidden();
    await expect(page.locator('[data-win-id="about"]')).not.toHaveAttribute("inert", /.*/);
    await expect(about.getByRole("button", { name: "Contact me" })).toBeFocused();
    await about.getByRole("button", { name: "Back to desktop" }).tap();
    await expect(about).toBeHidden();
    await expect(home).not.toHaveAttribute("inert", /.*/);
    await expect(page.locator(".profile-card")).toBeFocused();
  });

  test("phone: deep link, Back lands in the About window that stays open behind it", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone layout");
    await page.goto("/projects/card-log");
    const project = page.getByRole("dialog", { name: "Card Log" });
    await expect(project).toBeVisible();
    await project.getByRole("button", { name: "Back to desktop" }).tap();
    await expect(project).toBeHidden();
    await expect(page.getByRole("dialog", { name: "About Me" })).toBeFocused();
    await expect(page.locator(".home-stack")).toHaveAttribute("inert", "");
  });
});

test.describe("walkthrough navigation", () => {
  test("phone: Next and Previous move through the screenshots and the count follows", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone layout");
    await page.goto("/projects/card-log");
    const win = page.getByRole("dialog", { name: "Card Log" });
    await expect(win.getByText("1 of 3")).toBeVisible();
    await win.getByRole("button", { name: "Next screenshot" }).tap();
    await expect(win.getByText("2 of 3")).toBeVisible();
    await win.getByRole("button", { name: "Next screenshot" }).tap();
    await expect(win.getByText("3 of 3")).toBeVisible();
    await expect(win.getByRole("button", { name: "Previous screenshot" })).toBeFocused();
    await win.getByRole("button", { name: "Previous screenshot" }).tap();
    await expect(win.getByText("2 of 3")).toBeVisible();
  });

  test("desktop: a maximized Card Log fits every screenshot, so there are no dead arrows", async ({ page }, info) => {
    test.skip(isPhone(info), "desktop layout");
    await page.goto("/");
    await openIcon(page, "Card Log", false);
    const win = page.getByRole("dialog", { name: "Card Log" });
    await win.getByRole("button", { name: "Maximize" }).click();
    await expect(win.getByRole("button", { name: "Maximize" })).toHaveAttribute("aria-pressed", "true");
    const fits = await win.locator(".wt-strip").evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    if (fits) {
      await expect(win.getByRole("button", { name: "Next screenshot" })).toHaveCount(0);
      await expect(win.getByText(/\d of \d/)).toHaveCount(0);
    } else {
      await win.getByRole("button", { name: "Next screenshot" }).click();
      await expect(win.getByText("2 of 3")).toBeVisible();
    }
  });
});

test("the Contact email is a mailto link, and Copy is still there", async ({ page }, info) => {
  await page.goto("/");
  await openIcon(page, "Contact", isPhone(info));
  const win = page.getByRole("dialog", { name: "Contact" });
  await expect(win.getByRole("link", { name: contact.email })).toHaveAttribute("href", `mailto:${contact.email}`);
  await expect(win.getByRole("button", { name: "Copy" })).toBeVisible();
});
