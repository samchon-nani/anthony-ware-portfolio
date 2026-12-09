import { expect, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("desktop icons show featured windows in order", async ({ page }) => {
  const icons = page.getByRole("navigation", { name: "Desktop" }).getByRole("button");
  await expect(icons).toHaveText([
    "About Me",
    "Space Trader",
    "Card Log",
    "Northwind API",
    "How I Built This",
    "Contact",
  ]);
});

test("dock shows Start, one button per open window and a clock", async ({ page }, info) => {
  const dock = page.getByRole("navigation", { name: "Taskbar" });
  await expect(dock.getByRole("button", { name: "Start" })).toBeVisible();
  // Phones start on the home screen with no window open; desktops start with About Me open.
  if (info.project.name === "phone") await expect(dock.getByRole("button", { name: "About Me" })).toHaveCount(0);
  else await expect(dock.getByRole("button", { name: "About Me" })).toBeVisible();
  await expect(dock.locator("time")).toHaveText(/\d{1,2}:\d{2}/);

  await page
    .getByRole("navigation", { name: "Desktop" })
    .getByRole("button", { name: "Card Log" })
    .dblclick();
  await expect(dock.getByRole("button", { name: "Card Log" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Card Log" })).toBeVisible();
});

test("Enter on a focused icon opens its window", async ({ page }) => {
  const icon = page
    .getByRole("navigation", { name: "Desktop" })
    .getByRole("button", { name: "Contact" });
  await icon.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Taskbar" }).getByRole("button", { name: "Contact" })).toBeVisible();
});

test("dock button minimizes the focused window and restores it", async ({ page }, info) => {
  // Phones start with no window open: open About Me from the profile card first.
  if (info.project.name === "phone") await page.getByRole("button", { name: /Anthony Ware/ }).click();
  const button = page.getByRole("navigation", { name: "Taskbar" }).getByRole("button", { name: "About Me" });
  const win = page.getByRole("dialog", { name: "About Me" });
  await expect(win).toBeVisible();
  await button.click();
  await expect(win).toBeHidden();
  await button.click();
  await expect(win).toBeVisible();
});

test("Start menu lists projects then site windows, and Escape closes it", async ({ page }) => {
  const start = page.getByRole("button", { name: "Start" });
  await expect(start).toHaveAttribute("aria-expanded", "false");
  await start.click();
  await expect(start).toHaveAttribute("aria-expanded", "true");

  const menu = page.getByRole("menu", { name: "Start menu" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem")).toHaveText([
    "Space Trader Terminal",
    "Card Log",
    "Northwind API",
    "About Me",
    "How I Built This",
    "Contact",
  ]);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(start).toBeFocused();
  await expect(start).toHaveAttribute("aria-expanded", "false");
});

test("choosing a Start menu row opens that window and closes the menu", async ({ page }) => {
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("menuitem", { name: "Northwind API" }).click();
  await expect(page.getByRole("menu", { name: "Start menu" })).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Northwind API" })).toBeVisible();
});
