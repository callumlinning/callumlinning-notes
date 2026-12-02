// T4 in _specs/comment-audit.md: a list row's highlight reaches past the
// text, and the output is widened to match. Every highlighted row must sit
// inside the output, which never scrolls sideways.

import { test, expect } from "@playwright/test";
import { openTerminal, run } from "./terminal.mjs";

for (const command of ["help", "ls", "tags"]) {
  test(`${command}: every highlighted row fits inside the output`, async ({ page }, testInfo) => {
    await page.goto("/");
    await openTerminal(page, testInfo);
    await run(page, command);

    const count = await page.locator('.term-out [role="listbox"]').last().locator('[role="option"]').count();
    for (let i = 0; i < count; i++) {
      if (i) await page.locator(".term-input").press("ArrowDown");
      const fit = await page.evaluate(() => {
        const out = document.querySelector(".term-out");
        const box = out.getBoundingClientRect();
        const row = document.querySelector(".term-option.is-active").getBoundingClientRect();
        return {
          left: row.left - box.left,
          right: box.right - row.right,
          sideways: out.scrollWidth - out.clientWidth,
        };
      });
      expect(fit.left, `row ${i} reaches past the left edge`).toBeGreaterThanOrEqual(-0.5);
      expect(fit.right, `row ${i} reaches past the right edge`).toBeGreaterThanOrEqual(-0.5);
      expect(fit.sideways, "the output scrolls sideways").toBeLessThanOrEqual(0);
    }
  });
}
