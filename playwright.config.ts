import { defineConfig } from "@playwright/test";

// BASE_URL points the suite at an already-running site (for example the launch smoke test against a deployed or
// separately served build). Without it, the suite builds and serves this repo on localhost:3000.
const base = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: "npm run build && npm run start",
          url: base,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      }),
  use: { baseURL: base },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});
