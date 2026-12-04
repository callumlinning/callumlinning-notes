// Sizes that depend on each other, checked by measuring the page: the
// terminal's text lines up with the page's, the close button never covers
// the output, and the back bar keeps its gap to the title.

import { test, expect } from "@playwright/test";
import { openTerminal, isPhone, settle } from "./terminal.mjs";

const rect = (page, selector) =>
  page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  });

// a note that has section headings with ids, found from the home page
async function noteWithHeadings(page) {
  await page.goto("/");
  const links = await page.locator("main a[href]").evaluateAll((as) =>
    [...new Set(as.map((a) => a.getAttribute("href")))].filter((href) => href.startsWith("/") && href !== "/")
  );
  for (const href of links) {
    await page.goto(href);
    const id = await page.locator(".post-content h2[id]").first().getAttribute("id", { timeout: 1000 }).catch(() => null);
    if (id) return { href, id };
  }
  throw new Error("no note has a section heading with an id");
}

test("terminal: output starts at least 4px below the close button", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  const close = await rect(page, ".term-close");
  const out = await rect(page, ".term-out");
  expect(out.top - close.bottom).toBeGreaterThanOrEqual(4 - 0.5);
});

test("terminal: the prompt lines up with the page's text", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  const prompt = await rect(page, ".term-prompt");
  const heading = await rect(page, "main h1");
  expect(Math.abs(prompt.left - heading.left)).toBeLessThanOrEqual(0.5);
});

// narrow windows on a computer, either side of where the panel starts to
// fill the width (680px) and the page's gutter narrows (640px), and 688px,
// where the panel is already narrower than the column but main isn't yet
for (const width of [700, 688, 680, 660]) {
  test(`terminal: the prompt lines up with the page's text at ${width}px`, async ({ page }, testInfo) => {
    test.skip(isPhone(testInfo), "covered at phone width above");
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await openTerminal(page, testInfo);
    const prompt = await rect(page, ".term-prompt");
    const heading = await rect(page, "main h1");
    expect(Math.abs(prompt.left - heading.left)).toBeLessThanOrEqual(0.5);
  });
}

// the gap from the back button to the title: 40px on a computer, and 32px
// on phones, where the page's spacing is tighter all round
test("note: the back button lines up with the title, at its usual gap", async ({ page }, testInfo) => {
  const gap = isPhone(testInfo) ? 32 : 40;
  const { href } = await noteWithHeadings(page);
  await page.goto(href);
  const button = await rect(page, ".back-button");
  const title = await rect(page, ".post-header h1");
  expect(Math.abs(button.left - title.left)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(title.top - button.bottom - gap)).toBeLessThanOrEqual(0.5);
});

// in a long note on a wide screen the bar sits in the side column, clear of
// the text, so there the heading lines up with where the title starts (a
// tall side column may since have scrolled the title itself up)
test("note: a heading reached by its link sits below the stuck back bar", async ({ page }) => {
  const { href, id } = await noteWithHeadings(page);
  await page.goto(href);
  const title = await rect(page, ".post-header h1");
  await page.goto(`${href}#${id}`);
  await settle(page);
  const bar = await rect(page, ".back-bar");
  const heading = await rect(page, `[id="${id}"]`);
  if (bar.right <= heading.left) {
    expect(Math.abs(heading.top - title.top)).toBeLessThanOrEqual(0.5);
  } else {
    expect(heading.top).toBeGreaterThanOrEqual(bar.bottom);
  }
});
