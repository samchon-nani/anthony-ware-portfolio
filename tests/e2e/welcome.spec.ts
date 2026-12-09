import { expect, test, type Page, type TestInfo } from "@playwright/test";

const welcome = (page: import("@playwright/test").Page) => page.getByRole("dialog", { name: "Welcome" });
const welcomed = (page: import("@playwright/test").Page) =>
  page.evaluate(() => window.sessionStorage.getItem("awd-welcomed"));

/**
 * Where the visitor lands once the card is gone. Desktop: About Me is open and focused.
 * Phone: the home screen (profile card and icon grid) with no window; focus goes to the profile card.
 */
async function expectLanded(page: Page, info: TestInfo, how: "focused" | "visible") {
  if (info.project.name === "phone") {
    const card = page.getByRole("button", { name: /Anthony Ware/ });
    await (how === "focused" ? expect(card).toBeFocused() : expect(card).toBeVisible());
  } else {
    const win = page.getByRole("dialog", { name: "About Me" });
    await (how === "focused" ? expect(win).toBeFocused() : expect(win).toBeVisible());
  }
}

test.describe("welcome screen", () => {
  test("first visit shows the card with the approved copy, and the desktop behind it is inert", async ({ page }) => {
    await page.goto("/");
    const card = welcome(page);
    await expect(card).toBeVisible();
    await expect(card.getByRole("heading", { name: "Anthony Ware" })).toBeVisible();
    await expect(card.getByText("Full stack web developer", { exact: true })).toBeVisible();
    await expect(card.getByRole("button", { name: "Enter" })).toBeVisible();
    await expect(page.locator(".desktop")).toHaveAttribute("inert", "");
    // The first Tab lands on the card, not on anything behind it.
    await expect(card.getByRole("button", { name: "Enter" })).toBeFocused();
  });

  // The clock is frozen before navigation, so the 1.5 s timer cannot dismiss the card behind the tests' back.
  // The Enter button is only focused once the card is armed (listeners attached), i.e. after hydration.
  async function openFrozen(page: Page) {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(100);
    await page.goto("/");
    await expect(welcome(page).getByRole("button", { name: "Enter" })).toBeFocused();
  }

  test("Enter leaves the card, focuses About Me and remembers it for the session", async ({ page }, info) => {
    await openFrozen(page);
    await page.keyboard.press("Enter");
    await expect(welcome(page)).toHaveCount(0);
    await expectLanded(page, info, "focused");
    // The Enter keypress that closed the card must not also press whatever took focus (the phone's profile card).
    if (info.project.name === "phone") await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".desktop")).not.toHaveAttribute("inert", "");
    expect(await welcomed(page)).toBe("1");
  });

  test("a click leaves the card", async ({ page }, info) => {
    await openFrozen(page);
    await page.mouse.click(40, 40);
    await expect(welcome(page)).toHaveCount(0);
    await expectLanded(page, info, "focused");
    expect(await welcomed(page)).toBe("1");
  });

  test("any key leaves the card", async ({ page }, info) => {
    await openFrozen(page);
    await page.keyboard.press("q");
    await expect(welcome(page)).toHaveCount(0);
    await expectLanded(page, info, "focused");
    expect(await welcomed(page)).toBe("1");
  });

  test("leaves by itself after exactly 1.5 seconds", async ({ page }, info) => {
    await openFrozen(page);
    await page.clock.runFor(1499);
    await expect(welcome(page)).toBeVisible();
    expect(await welcomed(page)).toBeNull();
    await page.clock.runFor(1);
    await expect(welcome(page)).toHaveCount(0);
    await expectLanded(page, info, "focused");
    expect(await welcomed(page)).toBe("1");
  });

  test("does not show again in the same session", async ({ page }, info) => {
    await page.goto("/");
    await page.keyboard.press("Enter");
    await expect(welcome(page)).toHaveCount(0);
    await page.reload();
    await expectLanded(page, info, "visible");
    await expect(welcome(page)).toHaveCount(0);
  });

  test("does not show under reduced motion", async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expectLanded(page, info, "visible");
    await expect(welcome(page)).toHaveCount(0);
    await expect(page.locator(".desktop")).not.toHaveAttribute("inert", "");
  });

  for (const width of [390, 320]) {
    test(`the card fits a ${width}px-wide screen with nothing cut off or scrolling sideways`, async ({ page }, info) => {
      test.skip(info.project.name !== "phone", "phone layout");
      await page.setViewportSize({ width, height: 640 });
      await page.clock.install({ time: 0 });
      await page.clock.pauseAt(100);
      await page.goto("/");
      const card = welcome(page).locator(".welcome-card");
      await expect(card).toBeVisible();
      const box = (await card.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(640);
      // Every line inside the card (name, role, button) fits its own box.
      for (const part of [".welcome-name", ".welcome-role", ".welcome-enter"]) {
        const m = await card.locator(part).evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
        expect(m.scroll, `${part} is cut off`).toBeLessThanOrEqual(m.client);
      }
      expect((await card.getByRole("button", { name: "Enter" }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const { sw, iw } = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
      }));
      expect(sw).toBeLessThanOrEqual(iw);
    });
  }
});
