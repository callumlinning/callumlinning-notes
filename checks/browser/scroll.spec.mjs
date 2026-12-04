// After a command prints, the output shows
// what it printed. Most commands end scrolled to the bottom; whoami, certs
// and colophon scroll back so reading starts at the command; the lists
// (help, ls, tags) keep their highlighted row in view.
//
// Every command file has to be in one of the groups below, listed or not,
// so a new command fails this check until someone decides how it should
// scroll.

import { readdirSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { openTerminal, run, settle, outputScroll } from "./terminal.mjs";

// end scrolled to the bottom
const TO_END = [
  "stats", "f1", "chelsea", "hello", "sudo rm -rf",
  "share", "run", "coffee", "tags nothing-tagged-this", "cd nowhere", "notacommand",
];
// scroll back to the command (readFromCommand)
const FROM_COMMAND = ["whoami", "certs", "colophon"];
// a list you can choose from
const LISTS = ["help", "?", "ls", "tags"];
// change page, close the terminal or empty it, so there's nothing to scroll
const NOT_CHECKED = ["random", "latest", "cd", "exit", "clear"];

const GROUPED = new Set([...TO_END, ...FROM_COMMAND, ...LISTS, ...NOT_CHECKED].map((c) => c.split(" ")[0]));

// every command, by its file in _includes/terminal/commands/
const COMMANDS = readdirSync("_includes/terminal/commands").map((file) => file.replace(/\.html$/, ""));

test.beforeEach(async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  // enough output to be taller than the panel, so scrolling matters
  for (let i = 0; i < 3; i++) await run(page, "stats");
  expect((await outputScroll(page)).overflows).toBe(true);
});

test("every command is in a scroll group", async () => {
  const missing = COMMANDS.filter((name) => !GROUPED.has(name));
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
