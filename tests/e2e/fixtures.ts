import { expect, test as base } from "@playwright/test";

/**
 * Same as Playwright's `test`, but the welcome card is already dismissed for the session,
 * so specs that are not about the welcome screen see the desktop straight away.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => window.sessionStorage.setItem("awd-welcomed", "1"));
    await use(page);
  },
});

export { expect };
