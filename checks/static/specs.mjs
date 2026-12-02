// Every spec in _specs/ follows the skeleton in CLAUDE.md, and each line of
// its "Done when" says how it's known to be true: a check that exists, or
// "(by hand)". So a promise in a spec is either guarded or plainly not.

import { files, read, lineAt } from "./lib.mjs";
import { existsSync } from "node:fs";
import { join } from "node:path";

const SECTIONS = ["## How it's built", "## Out of scope", "## Done when"];

// checks/browser/close -> checks/browser/close.spec.mjs, and so on
const checkExists = (name) =>
  ["", ".mjs", ".spec.mjs"].some((ext) => existsSync(join(import.meta.dirname, "..", "..", name + ext)));

export default function check() {
  const errors = [];
  for (const path of files(["_specs"], [".md"])) {
    const text = read(path).replace(/\r\n/g, "\n");
    if (!text.startsWith("# ")) errors.push(`${path}:1: a spec starts with its title, "# Name"`);

    let last = -1;
    for (const heading of SECTIONS) {
      const at = text.search(new RegExp(`^${heading}$`, "m"));
      if (at === -1) errors.push(`${path}: no "${heading}" section`);
      else if (at < last) errors.push(`${path}:${lineAt(text, at)}: "${heading}" is out of order (${SECTIONS.join(", ")})`);
      else last = at;
    }

    const done = text.search(/^## Done when$/m);
    if (done === -1) continue;
    const after = text.slice(done).split("\n").slice(1);
    const end = after.findIndex((l) => /^#{1,2} /.test(l));
    const items = after.slice(0, end === -1 ? undefined : end).join("\n").split(/\n(?=- )/).filter((i) => i.startsWith("- "));
    if (!items.length) errors.push(`${path}:${lineAt(text, done)}: "Done when" has no items`);

    for (const item of items) {
      const line = lineAt(text, text.indexOf(item.split("\n")[0], done));
      const named = [...item.matchAll(/checks\/(?:browser|static)\/[\w-]+/g)].map((m) => m[0]);
      if (!named.length && !/\(by hand\b/.test(item)) {
        errors.push(`${path}:${line}: say how this is known to be true: end it with the check that proves it, like (checks/browser/close), or (by hand)`);
      }
      for (const name of named) {
        if (!checkExists(name)) errors.push(`${path}:${line}: ${name} doesn't exist`);
      }
    }
  }
  return { errors };
}
