// A long note (three or more sections) on a wide screen puts its back
// button, header and contents in a column that stays put beside the text;
// on a phone it's the usual single column with no contents
// (_specs/split-note.md). These guard that the column really stays put,
// that the contents match the note's sections, and that phones never see
// the column.

import { test, expect } from "@playwright/test";
import { isPhone, settle } from "./terminal.mjs";

const rect = (page, selector) =>
  page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  });

// the first note on the home page with three or more sections
async function longNote(page) {
  await page.goto("/");
  const links = await page.locator("main a[href]").evaluateAll((as) =>
    [...new Set(as.map((a) => a.getAttribute("href")))].filter((href) => href.startsWith("/") && href !== "/")
  );
  for (const href of links) {
    await page.goto(href);
    if ((await page.locator(".post-content h2[id]").count()) >= 3) return href;
  }
  throw new Error("no note has three or more sections");
}

// a window tall enough for the whole side column
test("long note: the side column stays put while the text scrolls", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.setViewportSize({ width: 1280, height: 1400 });
  await page.goto(await longNote(page));
  const before = await rect(page, ".post-header h1");
  const text = await rect(page, ".post-content");
  expect(text.left).toBeGreaterThan(before.right);
  await page.mouse.wheel(0, 1500);
  await settle(page);
  const after = await rect(page, ".post-header h1");
  expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(0.5);
});

// a short window: the column scrolls only until its foot, with the buttons,
// is in view, then stays there
test("long note: a column taller than the window keeps its buttons in view", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto(await longNote(page));
  for (const y of [1500, 3000]) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await settle(page);
    const footer = await rect(page, ".post-side .site-footer");
    expect(footer.top).toBeGreaterThanOrEqual(0);
    expect(footer.bottom).toBeLessThanOrEqual(600);
  }
});

test("long note: the contents list each section, in order, and mark the one jumped to", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get no contents");
  await page.goto(await longNote(page));
  const ids = await page.locator(".post-content h2[id]").evaluateAll((hs) => hs.map((h) => h.id));
  const hrefs = await page.locator(".post-contents a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual(ids.map((id) => "#" + id));
  await page.locator(".post-contents a").nth(1).click();
  await settle(page);
  await settle(page);
  await expect(page.locator('.post-contents a[aria-current="true"]')).toHaveAttribute("href", "#" + ids[1]);
});

// the last section can't scroll up to the landing line, so it's marked by
// being picked at the bottom of the page
test("long note: the last section is marked when picked from the contents", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get no contents");
  await page.goto(await longNote(page));
  const last = page.locator(".post-contents a").last();
  await last.click();
  await expect(last).toHaveAttribute("aria-current", "true");
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  // a frame after the click the page is on its way, not already there
  test("long note: a section picked from the contents is scrolled to, not jumped to", async ({ page }, testInfo) => {
    test.skip(isPhone(testInfo), "phones get no contents");
    await page.goto(await longNote(page));
    const link = page.locator(".post-contents a").nth(3);
    const id = (await link.getAttribute("href")).slice(1);
    // where the title starts; a tall side column may scroll it up on the way
    const landing = Math.round((await rect(page, ".post-header h1")).top);
    await link.click();
    await settle(page);
    const midway = await page.evaluate(() => scrollY);
    await expect.poll(() => page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id)).toBe(landing);
    const end = await page.evaluate(() => scrollY);
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(end);
  });
});

// a strip of page over the top of the text column hides the text down to
// the back button's foot; the image viewer still opens over it
test("long note: text scrolls out of sight just below the back button", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.goto(await longNote(page));
  await page.evaluate(() => scrollTo(0, 1200));
  await settle(page);
  const text = await rect(page, ".post-content");
  const button = await rect(page, ".back-button");
  const hit = (y) =>
    page.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return el.matches(".post-content") ? "strip" : el.closest(".image-lightbox") ? "viewer" : "text";
    }, [text.left + 40, y]);
  expect(await hit(button.top / 2)).toBe("strip");
  expect(await hit(button.bottom - 1)).toBe("strip");
  // a point just below can land between paragraphs, so the strip's own
  // height says where it ends: solid to the button's foot, then its fade
  const strip = await page.locator(".post-content").evaluate((el) => {
    const style = getComputedStyle(el, "::before");
    return parseFloat(style.height) - parseFloat(style.getPropertyValue("--strip-fade"));
  });
  expect(Math.abs(strip - button.bottom)).toBeLessThanOrEqual(0.5);
});

test("long note: the image viewer opens over the strip above the text", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.goto("/");
  const links = await page.locator("main a[href]").evaluateAll((as) =>
    [...new Set(as.map((a) => a.getAttribute("href")))].filter((href) => href.startsWith("/") && href !== "/")
  );
  let found = false;
  for (const href of links) {
    await page.goto(href);
    if ((await page.locator(".post--split .image-zoom").count()) > 0) { found = true; break; }
  }
  test.skip(!found, "no long note has an image");
  await page.locator(".image-zoom").first().click();
  await expect(page.locator(".image-lightbox")).toHaveClass(/is-open/);
  const text = await rect(page, ".post-content");
  const onTop = await page.evaluate(([x]) => !!document.elementFromPoint(x, 20).closest(".image-lightbox"), [text.left + 40]);
  expect(onTop).toBe(true);
});

// the letters, not the boxes: each line keeps half its leading above its
// letters, and the text's leading is taller than the title's
test("long note: the first line of text lines up with the top of the title", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.goto(await longNote(page));
  const letters = (selector) =>
    page.locator(selector).first().evaluate((el) => {
      const style = getComputedStyle(el);
      const leading = parseFloat(style.lineHeight) - parseFloat(style.fontSize);
      return el.getBoundingClientRect().top + leading / 2;
    });
  const title = await letters(".post-header h1");
  const text = await letters(".post-content > :first-child");
  expect(Math.abs(text - title)).toBeLessThanOrEqual(0.5);
});

test("long note: the footer's buttons sit under the contents", async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), "phones get one column");
  await page.goto(await longNote(page));
  await expect(page.locator(".site-footer")).toHaveCount(1);
  const footer = await rect(page, ".site-footer");
  const contents = await rect(page, ".post-contents");
  expect(footer.top).toBeGreaterThan(contents.bottom);
  expect(Math.abs(footer.left - contents.left)).toBeLessThanOrEqual(0.5);
});

test("long note on a phone: one column, title above the text, buttons below it, no contents", async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), "the phone layout");
  await page.goto(await longNote(page));
  await expect(page.locator(".post-contents")).toBeHidden();
  const title = await rect(page, ".post-header h1");
  const text = await rect(page, ".post-content");
  const footer = await rect(page, ".site-footer");
  expect(text.top).toBeGreaterThan(title.bottom);
  expect(Math.abs(text.left - title.left)).toBeLessThanOrEqual(0.5);
  expect(footer.top).toBeGreaterThan(text.bottom);
});
