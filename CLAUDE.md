# callumlinning-notes

A Jekyll site of notes, published to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main` and daily at 06:00.
Specs for its bigger parts (the terminal, the dark theme) live in
`_specs/`; read the relevant one before changing a part, and keep it in
step with the change. Small parts don't need one: their comments, and the
examples in `_templates/post.md`, are enough.

## Notes

Drafting a note means following `_templates/voice.md`, so it sounds like
me, and starting from `_templates/post.md`. Drafts go in `_drafts/`, which
isn't published, until I move them into `_posts/`.

## Specs

A spec is for a part with behaviour worth pinning down. Each one has the
same shape, in this order (`checks/static/specs.mjs` fails the deploy
otherwise):

1. `# Name`, then a paragraph on what it is and why it exists.
2. How it behaves, in whatever sections it needs (`## Commands`,
   `## Look`…): what someone sees and does, not how it's coded.
3. `## How it's built`: the files, where the data comes from, and anything
   the code can't say for itself.
4. `## Out of scope`: what it deliberately doesn't do.
5. `## Done when`: one line per promise, each ending with how it's known
   to be true: the check that proves it, like `(checks/browser/close)`, or
   `(by hand)`. A line that's by hand is a candidate for a check.

## Checks

`npm run check` runs every check in `checks/` (static checks with Node, then
browser checks with Playwright against a local build). The deploy runs it
first, and a failure stops the deploy, so run it before pushing.

- Node comes from fnm on this machine: run `fnm env | Out-String | Invoke-Expression`
  in PowerShell first.
- The browser checks build the site with `F1_FIXTURE=checks/fixtures/f1.json`
  and `CHELSEA_FIXTURE=checks/fixtures/chelsea.json`, so they never depend
  on OpenF1 or football-data.org.
- Each check's opening comment says what it guards and why.

## Comments

- **Say why, not what.** If a selector, name or line of code already says
  it, leave the comment out.
- **No sums in comments.** If a number is worked out from others, write the
  sum where it's used (`calc()`, custom properties, or JS), not in a comment.
- **A workaround names its check.** A comment explaining a workaround ends
  with the check that guards it, like `(checked by checks/browser/scroll)`.
  If there's no check, add one or fix the cause instead.
- **Nothing put off without a pointer.** "For now", "later" and "TODO" must
  point to a spec in `_specs/` or an issue. `checks/static/deferrals.mjs`
  fails the deploy otherwise.
