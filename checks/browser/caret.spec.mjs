// T5 in _specs/comment-audit.md: with a mouse, the terminal draws its own
// block cursor, so the browser's caret must be hidden. On a phone there's no
// block cursor, so the browser's caret must show.

import { test, expect } from "@playwright/test";
import { openTerminal, isPhone } from "./terminal.mjs";

const TRANSPARENT = "rgba(0, 0, 0, 0)";

test("the browser's caret shows only where there's no block cursor", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  const caret = await page.locator(".term-input").evaluate((el) => getComputedStyle(el).caretColor);
  if (isPhone(testInfo)) expect(caret).not.toBe(TRANSPARENT);
  else expect(caret).toBe(TRANSPARENT);
});
