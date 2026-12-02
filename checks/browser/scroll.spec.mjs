// T1 in _specs/comment-audit.md: after a command prints, the output shows
// what it printed. Most commands end scrolled to the bottom; certs and
// colophon scroll back so reading starts at the command; the lists (help,
// ls, tags) keep their highlighted row in view.
//
// Every command has to be in one of the groups below, so a new command
// fails this check until someone decides how it should scroll.

import { test, expect } from "@playwright/test";
import { openTerminal, run, settle, outputScroll } from "./terminal.mjs";

// end scrolled to the bottom
const TO_END = [
  "stats", "theme", "whoami", "pwd", "f1", "hello", "sudo rm -rf", "pace 25:00", "pace soon",
  "share", "run", "coffee", "tags nothing-tagged-this", "cd nowhere", "notacommand",
];
// scroll back to the command (readFromCommand)
const FROM_COMMAND = ["certs", "colophon"];
// a list you can choose from
const LISTS = ["help", "hidden", "ls", "tags", "start", "commands", "menu", "?"];
// change page, close the terminal or empty it, so there's nothing to scroll
const NOT_CHECKED = ["random", "latest", "home", "cd", "exit", "clear"];

const GROUPED = new Set([...TO_END, ...FROM_COMMAND, ...LISTS, ...NOT_CHECKED].map((c) => c.split(" ")[0]));

// the command names the help and hidden lists show
async function listedCommands(page) {
  const names = [];
  for (const list of ["help", "hidden"]) {
    await run(page, list);
    names.push(...(await page.locator('.term-out [role="listbox"]').last().locator('[role="option"] > :first-child').allTextContents()));
  }
  return names.map((n) => n.trim().split(" ")[0]);
}

test.beforeEach(async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  // enough output to be taller than the panel, so scrolling matters
  for (let i = 0; i < 3; i++) await run(page, "stats");
  expect((await outputScroll(page)).overflows).toBe(true);
});

test("every command is in a scroll group", async ({ page }) => {
  const missing = (await listedCommands(page)).filter((name) => !GROUPED.has(name));
  expect(missing, "add these to a group in checks/browser/scroll.spec.mjs").toEqual([]);
});

for (const command of TO_END) {
  test(`${command}: ends at the bottom`, async ({ page }) => {
    await run(page, command);
    await expect.poll(async () => (await outputScroll(page)).bottomGap).toBeLessThanOrEqual(1);
  });
}

for (const command of FROM_COMMAND) {
  test(`${command}: starts reading at the command`, async ({ page }) => {
    await run(page, command);
    await expect.poll(async () => Math.abs((await outputScroll(page)).commandOffset)).toBeLessThanOrEqual(1);
  });
}

for (const command of LISTS) {
  test(`${command}: the highlighted row is in view`, async ({ page }) => {
    await run(page, command);
    await settle(page);
    const box = await page.evaluate(() => {
      const out = document.querySelector(".term-out").getBoundingClientRect();
      const row = document.querySelector(".term-option.is-active").getBoundingClientRect();
      return { outTop: out.top, outBottom: out.bottom, rowTop: row.top, rowBottom: row.bottom };
    });
    expect(box.rowTop).toBeGreaterThanOrEqual(box.outTop - 1);
    expect(box.rowBottom).toBeLessThanOrEqual(box.outBottom + 1);
  });
}
