// Nothing waits for a CSS transition with a
// duration typed into the JS, which goes wrong as soon as the CSS changes.
// Waits for transitions use the element's own animations instead
// (afterTransitions in the terminal, getAnimations in the lightbox).
//
// So every setTimeout and setInterval in the site must be one of those
// listed here, with the reason it isn't waiting on CSS. A new one fails
// until it's added, which is the point: decide first whether it should be
// a timer at all.

import { files, read, lineAt } from "./lib.mjs";

const ALLOWED = [
  {
    file: "_includes/terminal/commands/run.html",
    match: /runTimer = setInterval\(/,
    why: "run's clock: redraws the progress bar every 100ms while it runs",
  },
  {
    file: "_includes/terminal/commands/coffee.html",
    match: /coffeeTimer = setInterval\(draw, COFFEE_TICK\)/,
    why: "coffee's frames: one every COFFEE_TICK while the cup fills",
  },
  {
    file: "_includes/terminal/commands/f1.html",
    match: /raceTimer = setInterval\(/,
    why: "f1's race: grows the dots every FRAME_MS until they reach their places",
  },
  {
    file: "assets/js/post.js",
    match: /setTimeout\(\(\) => \{\s*button\.innerHTML = copyIcon;/,
    why: "how long a code block's Copy button shows its tick after copying",
  },
];

const SCRIPTS = ["_includes", "_layouts", "assets/js", "404.html", "index.html"];

export default function check() {
  const errors = [];
  const seen = new Set();
  for (const path of files(SCRIPTS, [".html", ".js"])) {
    const text = read(path);
    for (const m of text.matchAll(/\b(setTimeout|setInterval)\s*\(/g)) {
      const line = lineAt(text, m.index);
      const from = text.slice(Math.max(0, text.lastIndexOf("\n", m.index - 1)), m.index + 200);
      const allowed = ALLOWED.find((a) => a.file === path && a.match.test(from));
      if (allowed) seen.add(allowed);
      else errors.push(`${path}:${line}: ${m[1]} isn't in checks/static/timers.mjs. If it waits for a CSS transition, wait for the element's animations instead; otherwise add it with its reason`);
    }
  }
  for (const a of ALLOWED) {
    if (!seen.has(a)) errors.push(`${a.file}: the timer for "${a.why}" is gone. Remove it from checks/static/timers.mjs`);
  }
  return { errors };
}
