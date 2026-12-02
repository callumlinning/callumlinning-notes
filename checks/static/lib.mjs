// Shared helpers for the static checks: reading the site's files, its CSS
// rules and its comments. No dependencies, so it runs on plain Node.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

export const ROOT = join(import.meta.dirname, "..", "..");

export const read = (path) => readFileSync(join(ROOT, path), "utf8");

// 1-based line number of a character offset
export const lineAt = (text, index) => text.slice(0, index).split("\n").length;

// every file under the given folders (and the given single files) whose
// name ends in one of the extensions
export function files(entries, extensions) {
  const found = [];
  const walk = (path) => {
    let names;
    try {
      names = readdirSync(join(ROOT, path), { withFileTypes: true });
    } catch {
      if (extensions.some((ext) => path.endsWith(ext))) found.push(path);
      return;
    }
    for (const entry of names) walk(relative(ROOT, join(ROOT, path, entry.name)).replaceAll("\\", "/"));
  };
  entries.forEach(walk);
  return found.sort();
}

/* ---- CSS -------------------------------------------------------------- */

// the CSS in a file: the whole file for .css, the <style> blocks for .html.
// Returns [{ css, offset }] so line numbers can point back into the file
export function styleBlocks(path) {
  const text = read(path);
  if (path.endsWith(".css")) return [{ css: text, offset: 0 }];
  return [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({
    css: m[1],
    offset: m.index + m[0].indexOf(m[1]),
  }));
}

// the plain style rules in a file, each with its selectors, declarations
// and the at-rules it sits inside (`@media (prefers-reduced-motion: reduce)`)
export function rules(path) {
  const text = read(path);
  const found = [];
  for (const { css, offset } of styleBlocks(path)) {
    // blank out comments, keeping offsets so line numbers stay right
    const src = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
    const stack = [];
    let start = 0;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === "{") {
        const prelude = src.slice(start, i).trim();
        if (prelude.startsWith("@")) {
          stack.push(prelude);
          start = i + 1;
          continue;
        }
        const end = src.indexOf("}", i);
        found.push({
          selectors: prelude.split(",").map((s) => s.trim().replace(/\s+/g, " ")),
          body: src.slice(i + 1, end),
          at: [...stack],
          line: lineAt(text, offset + start + (src.slice(start, i).length - src.slice(start, i).trimStart().length)),
        });
        i = end;
        start = end + 1;
      } else if (ch === "}") {
        stack.pop();
        start = i + 1;
      } else if (ch === ";" && !stack.length) {
        start = i + 1;
      }
    }
  }
  return found;
}

// a declaration's value in a rule's body, or null
export function declaration(body, property) {
  const m = body.match(new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`));
  return m ? m[1].trim() : null;
}

// the longest duration + delay in a `transition` value, in ms; 0 for none
export function longestTransition(value) {
  if (!value || value === "none") return 0;
  let longest = 0;
  for (const part of value.split(/,(?![^(]*\))/)) {
    const times = [...part.matchAll(/(\d*\.?\d+)(ms|s)\b/g)].map(([, n, unit]) => Number(n) * (unit === "s" ? 1000 : 1));
    longest = Math.max(longest, (times[0] || 0) + (times[1] || 0));
  }
  return longest;
}

/* ---- comments --------------------------------------------------------- */

// every comment in a file: { line, text }. Runs of // or # lines are one
// comment. Knows HTML, CSS, JS (inline in HTML too), Ruby and YAML
export function comments(path) {
  const text = read(path);
  const hashy = /\.(rb|ya?ml)$/.test(path) || /(^|\/)Gemfile$/.test(path);
  const found = [];
  if (!hashy) {
    for (const m of text.matchAll(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g)) {
      found.push({ line: lineAt(text, m.index), text: m[0] });
    }
  }
  const single = hashy ? /(?:^|\s)#(?!\{)\s?(.*)$/ : /(?:^|[\s;{}(),])\/\/\s?(.*)$/;
  text.split("\n").forEach((source, i) => {
    const m = source.match(single);
    if (!m) return;
    const last = found.at(-1);
    if (last && last.end === i) {
      last.text += "\n" + m[1];
      last.end = i + 1;
    } else {
      found.push({ line: i + 1, end: i + 1, text: m[1] });
    }
  });
  return found.sort((a, b) => a.line - b.line);
}
