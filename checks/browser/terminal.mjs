// Helpers shared by the browser checks: opening the terminal, running a
// command, and reading where things are.

import { expect } from "@playwright/test";

// whether this project is the phone (touch, no keyboard shortcut)
export const isPhone = (testInfo) => testInfo.project.name === "phone";

// open the terminal the way people do: the backtick on a computer, the
// footer button on a phone
export async function openTerminal(page, testInfo) {
  if (isPhone(testInfo)) await page.locator("#terminal-button").tap();
  else await page.keyboard.press("`");
  await expect(page.locator("#term")).toHaveClass(/is-open/);
  await expect(page.locator(".term-input")).toBeFocused();
}

// two frames, so anything scheduled with requestAnimationFrame has run
export const settle = (page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// type a command at the prompt and press Enter, then let it settle
export async function run(page, command) {
  await page.locator(".term-input").fill(command);
  await page.locator(".term-input").press("Enter");
  await settle(page);
}

// how the output is scrolled, and where the last echoed command sits
export const outputScroll = (page) =>
  page.evaluate(() => {
    const out = document.querySelector(".term-out");
    const echoes = [...out.children].filter((row) => row.textContent.trimStart().startsWith(document.querySelector(".term-prompt").textContent));
    const command = echoes.at(-1);
    return {
      top: out.scrollTop,
      bottomGap: out.scrollHeight - out.clientHeight - out.scrollTop,
      overflows: out.scrollHeight > out.clientHeight + 1,
      commandOffset: command ? command.getBoundingClientRect().top - out.getBoundingClientRect().top : null,
    };
  });
