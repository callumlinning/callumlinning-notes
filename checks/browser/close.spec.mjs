// T2 in _specs/comment-audit.md: the terminal stays on screen while its
// close animation plays, hides once it's done, and stays open if it's
// reopened before then. Runs with motion on, since that's when it matters;
// each check runs inside the page, so no timing depends on Playwright.

import { test, expect } from "@playwright/test";
import { openTerminal } from "./terminal.mjs";

test.use({ reducedMotion: "no-preference" });

test("closing: visible while it animates, hidden once it's done", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);

  const seen = await page.evaluate(async () => {
    const term = document.querySelector("#term");
    await Promise.allSettled(term.getAnimations().map((a) => a.finished)); // the open animation
    document.querySelector(".term-input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    const closing = term.getAnimations();
    const during = term.hidden;
    await Promise.allSettled(closing.map((a) => a.finished));
    await new Promise((done) => setTimeout(done, 0));
    return { animating: closing.length, during, after: term.hidden };
  });

  expect(seen.animating, "closing should animate").toBeGreaterThan(0);
  expect(seen.during, "hidden before the close animation finished").toBe(false);
  expect(seen.after, "still showing after the close animation finished").toBe(true);
});

test("reopening mid-close: it stays open", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "phone", "the backtick shortcut is for keyboards");
  await page.goto("/");
  await openTerminal(page, testInfo);

  const closed = await page.evaluate(async () => {
    const term = document.querySelector("#term");
    document.querySelector(".term-input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    const closing = term.getAnimations();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "`", bubbles: true }));
    await Promise.allSettled(closing.map((a) => a.finished));
    await Promise.allSettled(term.getAnimations().map((a) => a.finished));
    await new Promise((done) => setTimeout(done, 0));
    return term.hidden || !term.classList.contains("is-open");
  });

  expect(closed).toBe(false);
});
