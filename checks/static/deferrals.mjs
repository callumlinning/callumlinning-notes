// T6 in _specs/comment-audit.md: a comment mustn't put off work ("for now",
// "TODO", "links later") unless it points to where that work is tracked: a
// spec in _specs/ or an issue (#12).

import { files, comments } from "./lib.mjs";

const LEVEL = "error";

const DEFERRAL =
  /\bfor now\b|\btodo\b|\bfixme\b|\bxxx\b|\bhack\b|\btemporar(?:y|ily)\b|\b(?:add|fix|make|handle|link|links|do)\b[^.;]{0,30}\blater\b/i;
const TRACKED = /_specs\/|#\d+\b|issues\/\d+/;

const CODE = [
  "_includes",
  "_layouts",
  "_plugins",
  "assets/css",
  "404.html",
  "index.html",
  "Gemfile",
  "_config.yml",
  ".github/workflows",
];

export default function check() {
  const found = [];
  for (const path of files(CODE, [".html", ".css", ".rb", ".yml", "Gemfile"])) {
    for (const comment of comments(path)) {
      const m = comment.text.match(DEFERRAL);
      if (m && !TRACKED.test(comment.text)) {
        found.push(`${path}:${comment.line}: "${m[0]}" in a comment with nowhere it's tracked. Point it to a spec or issue, or do the work`);
      }
    }
  }
  return LEVEL === "error" ? { errors: found } : { warnings: found };
}
