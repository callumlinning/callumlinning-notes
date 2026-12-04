// f1's race reads as the podium: the dots finish
// in order, spaced by their gaps, each on one line with the finish lines
// lined up, however wide the panel is; and the times only show once the
// dots have stopped, so they never sit beside a line still growing.
// Reads the fixture podium (checks/fixtures/f1.json): Antonelli wins,
// Russell is 31.476s back and Piastri 33.017s.

import { test, expect } from "@playwright/test";
import { openTerminal, run } from "./terminal.mjs";

// where each line of dots ends and where the finish line is, in
// characters, and whether any row wrapped or its time is hidden
const race = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".term-race")].map((row) => {
      const track = row.querySelector(".term-track");
      const lineHeight = parseFloat(getComputedStyle(track).lineHeight);
      return {
        code: row.firstChild.textContent,
        end: track.textContent.lastIndexOf("·"),
        finish: track.textContent.lastIndexOf("|"),
        oneLine: track.getBoundingClientRect().height <= lineHeight + 1 && track.scrollWidth <= track.clientWidth,
        timeShown: getComputedStyle(row.lastChild).visibility === "visible",
      };
    }),
  );

test("the dots finish in podium order, spaced by their gaps", async ({ page }, testInfo) => {
  await page.goto("/");
  await openTerminal(page, testInfo);
  await run(page, "f1");

  const rows = await race(page);
  expect(rows.map((row) => row.code)).toEqual(["ANT", "RUS", "PIA"]);
  for (const row of rows) {
    expect(row.oneLine, `${row.code}'s track wrapped or overflowed`).toBe(true);
    expect(row.finish, "the finish lines should line up").toBe(rows[0].finish);
    expect(row.timeShown, `${row.code}'s time should show once the race is over`).toBe(true);
  }

  const [ant, rus, pia] = rows.map((row) => row.end);
  expect(ant, "the winner stops just short of the line").toBe(rows[0].finish - 2);
  expect(rus, "Russell is behind Antonelli").toBeLessThan(ant);
  expect(pia, "Piastri is behind Russell").toBeLessThan(rus);
  // Russell is 31.5s back and Piastri 1.5s behind him, so the gap behind
  // the winner is the big one
  expect(ant - rus).toBeGreaterThan(5 * (rus - pia));
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the times show only once the dots have stopped", async ({ page }, testInfo) => {
    await page.goto("/");
    await openTerminal(page, testInfo);
    await run(page, "f1");

    const during = await race(page);
    expect(during.some((row) => row.timeShown), "times showed while the dots were moving").toBe(false);
    expect(during[0].end, "the winner should still be on its way").toBeLessThan(during[0].finish - 2);

    await expect.poll(async () => (await race(page)).every((row) => row.timeShown)).toBe(true);
    const after = await race(page);
    expect(after[0].end).toBe(after[0].finish - 2);
  });
});
