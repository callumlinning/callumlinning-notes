// Browser checks (checks/browser). Builds the site with a fixed F1 podium
// and Chelsea result, so every run reads the same data, and serves it on a
// spare port.
// Reduced motion is on, so nothing waits on an animation.

import { defineConfig, devices } from "@playwright/test";

const PORT = 4100;

export default defineConfig({
  testDir: "checks/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    {
      // a computer with a mouse
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      // a phone: touch, coarse pointer, no hover
      name: "phone",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 3,
      },
    },
  ],
  webServer: {
    command: `bundle exec jekyll serve --no-watch --port ${PORT} --host 127.0.0.1 --destination .check-site`,
    url: `http://127.0.0.1:${PORT}/`,
    env: { F1_FIXTURE: "checks/fixtures/f1.json", CHELSEA_FIXTURE: "checks/fixtures/chelsea.json" },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
