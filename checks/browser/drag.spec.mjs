// On a phone, dragging while the terminal is open must never move the page
// behind it. iOS scrolls the page once the keyboard is up, however it's
// locked, so the terminal stops every drag the output can't use itself.
// This checks which drags it stops; that iOS then holds still is checked
// by hand on an iPhone.

import { test, expect } from "@playwright/test";
import { openTerminal, run, isPhone } from "./terminal.mjs";

// a one-finger drag of `by` pixels starting on `selector`; whether the
// terminal stopped it
const dragStopped = (page, selector, by) =>
  page.evaluate(([selector, by]) => {
    const el = document.querySelector(selector);
    const box = el.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const fire = (type, y) => {
      const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      const event = new TouchEvent(type, { touches: [touch], targetTouches: [touch], changedTouches: [touch], bubbles: true, cancelable: true });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    };
    fire("touchstart", y);
    return fire("touchmove", y + by);
  }, [selector, by]);

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), "drags are a touch-screen thing");
  await page.goto("/");
  await openTerminal(page, testInfo);
});

test("a drag on output too short to scroll is stopped", async ({ page }) => {
  expect(await dragStopped(page, ".term-out", -40)).toBe(true);
  expect(await dragStopped(page, ".term-out", 40)).toBe(true);
});

test("a drag outside the output is stopped", async ({ page }) => {
  expect(await dragStopped(page, ".term-line", -40)).toBe(true);
  expect(await dragStopped(page, "main", -40)).toBe(true);
});

test("the output scrolls while it has further to go, and stops at its ends", async ({ page }) => {
  await run(page, "colophon");
  const out = page.locator(".term-out");
  const { scrollHeight, clientHeight } = await out.evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }));
  expect(scrollHeight).toBeGreaterThan(clientHeight);

  await out.evaluate((el) => (el.scrollTop = (el.scrollHeight - el.clientHeight) / 2));
  expect(await dragStopped(page, ".term-out", -40)).toBe(false);
  expect(await dragStopped(page, ".term-out", 40)).toBe(false);

  await out.evaluate((el) => (el.scrollTop = 0));
  expect(await dragStopped(page, ".term-out", 40)).toBe(true);
  expect(await dragStopped(page, ".term-out", -40)).toBe(false);

  await out.evaluate((el) => (el.scrollTop = el.scrollHeight));
  expect(await dragStopped(page, ".term-out", -40)).toBe(true);
  expect(await dragStopped(page, ".term-out", 40)).toBe(false);
});

test("once it's closed, drags are left alone", async ({ page }) => {
  await page.locator(".term-close").tap();
  await expect(page.locator("#term")).not.toHaveClass(/is-open/);
  expect(await dragStopped(page, "main", -40)).toBe(false);
});
