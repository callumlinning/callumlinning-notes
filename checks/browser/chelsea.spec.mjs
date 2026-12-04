// chelsea prints the result the build got:
// the score line with its date, then the competition and venue, muted.
// Reads the fixture result (checks/fixtures/chelsea.json), so it never
// depends on football-data.org or its key.

import { test, expect } from "@playwright/test";
import { openTerminal, run } from "./terminal.mjs";

test("prints the last result", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  await run(page, "chelsea");

  const rows = page.locator(".term-out > div");
  const score = rows.nth(-2);
  await expect(score).toContainText("Chelsea 2–1 Crystal Palace");
  await expect(score.locator(".term-m")).toHaveText("2 Dec 2026");
  await expect(rows.nth(-1).locator(".term-m")).toHaveText("Premier League · Stamford Bridge");
});
