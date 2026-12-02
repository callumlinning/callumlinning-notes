# callumlinning-notes

A Jekyll site of notes, published to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main` and daily at 06:00.
Specs for its parts live in `_specs/`; read the relevant one before changing
a part, and keep it in step with the change.

## Checks

`npm run check` runs every check in `checks/` (static checks with Node, then
browser checks with Playwright against a local build). The deploy runs it
first, and a failure stops the deploy, so run it before pushing.

- Node comes from fnm on this machine: run `fnm env | Out-String | Invoke-Expression`
  in PowerShell first.
- The browser checks build the site with `F1_FIXTURE=checks/fixtures/f1.json`,
  so they never depend on OpenF1.
- Why each check exists: `_specs/comment-audit.md` (T1–T6) and
  `_specs/cleanup-plan.md`.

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
