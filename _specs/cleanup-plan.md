# Cleanup plan

Two plans, in order, based on `_specs/comment-audit.md`.

1. **Guardrails:** turn the 11 comments that excuse a workaround into checks,
   so whatever they describe can't break silently. Nothing about how the site
   behaves changes.
2. **Fixes:** remove the workarounds themselves, one at a time, each one
   proven by the checks from plan 1.

Guardrails come first because the fixes touch scrolling, timing and layout.
Those are easy to break and hard to notice by eye, and the checks are what
will notice.

(`_specs/` starts with an underscore, so Jekyll leaves it out of the built site.)

## Plan 1: guardrails

Done when every comment in the audit's third group is covered by a check that
runs before each deploy.

**Status: done** (2 December 2026). What changed from the plan while
building it:

- **stylelint was dropped.** Its `no-descending-specificity` rule only
  compares selectors inside the same `@media` block, so it can't see T5,
  which sits in a `(hover: hover)` block. It flagged 7 orderings in
  `main.css` that are correct as written. T5 is covered by `caret.spec.mjs`
  instead, which checks what the workaround is for.
- **The geometry check found a real bug.** On phones, the terminal's text sat
  4px right of the page's text: its padding assumed a 24px page gutter, but
  the gutter is 20px at 640px and below. Fixed. It also found an 8px
  misalignment between 696px and 720px, fixed by moving the terminal's
  narrow breakpoint from 720px to 680px. A 681–695px band was left for F3,
  which fixed it.
- **The back button's gap is 32px on phones,** by design, not 40px; the
  check uses each.
- **G6 is an error from the start,** because the tags comment pointed to
  F6 (and, since F6, says why tags are plain instead).
- **Every check was proven to catch its problem:** each workaround was broken
  on purpose, and its check failed.

### G1. A place for checks to live

- Add `package.json` (private, no runtime dependencies) with
  `@playwright/test` as its one dev dependency, pinned to an exact version,
  and `package-lock.json`.
- Static checks go in `checks/static/*.mjs` and browser checks in
  `checks/browser/*.spec.mjs`. `checks/` has no underscore, so add it,
  `package.json`, `package-lock.json` and `node_modules/` to `exclude:` in
  `_config.yml` to keep them out of the built site.
- `npm run check` runs everything: the static checks, then Playwright,
  which builds the site into `.check-site/` and serves it on port 4100.
- In `deploy.yml`, the build job sets up Node, runs `npm ci` and
  `npm run check`, and only then uploads. A failing check stops the deploy,
  which is the point, since pushes go straight to `main`.

### G2. Pinned data for browser checks

Browser checks must give the same result every run, so they mustn't depend
on OpenF1.

- `_plugins/f1.rb` reads `F1_FIXTURE` from the environment. When it's set,
  the podium is loaded from that JSON file instead of fetched.
- `checks/fixtures/f1.json` holds the Qatar podium. `npm run check` builds
  with it, and the deploy's real build afterwards runs without it.
- Browser checks run with `reducedMotion: "reduce"` and fixed viewports:
  1280×800 with a mouse, and 375×812 with touch.

### G3. Static checks (no browser)

| Check | Covers | Fails when |
| --- | --- | --- |
| `timers.mjs` | T2 | A hide timer (`hideTimer` in the terminal, `closeTimer` in the lightbox) is shorter than the longest closing `transition` of the element it waits for, in normal or reduced motion |
| `deferrals.mjs` | T6 | A comment says `for now`, `todo`, `fixme`, `hack`, `temporary`, or puts something off till `later`, without pointing to a spec or issue |
| `palette.mjs` | colophon | The `colophon` colour values don't match `main.css`'s light tokens, or the theme command's `theme-color` values don't match each theme's `--background` |

### G4. Browser checks

| Check | Covers | Passes when |
| --- | --- | --- |
| `scroll.spec.mjs` | T1 | After every command that prints and stays on the page, the output is scrolled to the end, or for `certs` and `colophon` the echoed command is at the top |
| `geometry.spec.mjs` | T3 | Output starts at least 4px below the close button; the prompt lines up with `main`'s text (±0.5px) at 1280, 700, 680, 660 and 375px; the back button lines up with the title, 40px above it (32px on phones); a heading reached by `#id` sits below the stuck back bar |
| `bleed.spec.mjs` | T4 | In `help`, `ls` and `tags`, every highlighted row sits inside the output with no sideways scroll |
| `caret.spec.mjs` | T5 | With a mouse, the input's `caret-color` is transparent while the terminal is open; on a phone it isn't |

### G5. Comment rules

A short section in `_specs/terminal.md`'s build notes, and the same rules in
a new `CLAUDE.md` at the root of the repo (there's none yet), so agents read
them before they touch the code:

- Comments say **why**, not what. A selector, name or line of code that says
  it already needs no comment.
- **No sums in comments.** If a number is worked out from others, write the
  sum in CSS (`calc()` and custom properties) or JS, not in the comment.
- **A workaround names its check.** A comment that explains a workaround ends
  with the check that guards it, such as `(checked by checks/browser/scroll)`.
  No check, no workaround: fix it instead.
- **No deferrals.** "For now" and "later" go in a spec or an issue, and the
  comment points to it.

Then rewrite the 11 comments to name their checks, and trim the redundant
ones that restate code (about 20, such as `Ctrl+L clears the screen` and
`closed state; .is-open below is the open one`). Section labels stay, since
they help find your way around the long files.

### G6. The one that starts red

`deferrals.mjs` would have failed on the tags comment in `main.css`. That
comment now points to F6, so the check is an error from the start.

## Plan 2: fixes

**Status: done, not committed** (2 December 2026). The full check passes
(75 browser checks, plus the static ones), and each fix was broken on
purpose afterwards to see its check fail: the 681–695px padding (geometry),
the caret rule's order (caret), the row bleed (bleed), hiding at once on
close (close), and a new `setTimeout` (timers). What changed from the plan
while building it:

- **F2 waits on `getAnimations()`,** not `transitionend` with a fallback
  timer. `afterTransitions()` waits for every animation running on the
  element, so no duration is read or typed, and a reopen cancels them. The
  lightbox does the same. `timers.mjs` became an allowlist: every
  `setTimeout` or `setInterval` must be listed with its reason (three are:
  `run`'s clock, `coffee`'s frames and the Copy button's tick).
  `close.spec.mjs` covers the terminal's close with motion on.
- **F3 named more than planned:** `--column`, `--gutter`,
  `--icon-button-size`, `--back-bar-pad` and `--back-gap` in `main.css`
  (phones and touch screens change them in one place), and `--term-inset`,
  `--close-inset` and `--close-size` on `.term`. The terminal's side padding
  is one formula, so the two narrow media rules went, and it lines up in
  the 681–695px band too; `geometry.spec.mjs` now checks 688px.
  `--back-bar-height` wasn't needed: headings keep `scroll-margin-top: 96px`,
  which the geometry check covers. `palette.mjs` now reads every top-level
  `:root` rule, since the sizes have their own.
- **F6:** tags stay plain. The comment says so and why.
- **F7:** only the edit distance was shared; the colophon palette and
  `duration()` stay as the plan said.

Each fix is one commit, with the checks from plan 1 passing before and after.
When a fix lands, its comment either goes or shrinks to the reason, and the
check stays. They're ordered smallest and safest first.

### F1. `line()` finishes rows before scrolling (T1)

- `line(parts, className, before)` also takes finished nodes, so `f1` and
  `certs` build each row whole and insert it once.
- Scrolling moves out of `line()` into one place: the end of `runCommand()`,
  unless the command asked to read from the top (`readFromCommand()`).
  `run` and `coffee`, which print over time, keep scrolling as they draw.
- Remove the second scroll in `f1` and its comment.

### F2. Wait for the animation, not a timer (T2)

- The terminal hides on `transitionend` for the panel's `transform` (its
  longest closing transition), with a fallback timer read from
  `getComputedStyle()` for when no transition runs. This is what the
  terminal spec already describes.
- The lightbox resets the image the same way, on the overlay's `opacity`
  `transitionend`.
- `timers.mjs` then checks there are no hand-typed durations left.

### F3. Sizes as sums in the CSS (T3)

Plan 1 already moved the sums out of the comments and into `calc()`
(`calc(8px + 32px + 4px)` and so on). This step names the parts, so they
change in one place. Also fix the terminal's text alignment between 681px
and 695px, where the panel is full width but `main` isn't yet narrower than
the window: up to 7.5px out today.

New custom properties in `main.css` and the terminal's styles:

- `--close-inset` and `--close-size` (8px and 32px, or 4px and 44px on
  touch), so the output's top padding is
  `calc(var(--close-inset) + var(--close-size) + 4px)`.
- `--gutter: 24px` for `main`, so the terminal's narrow padding is
  `calc(var(--gutter) - 8px - 1px)`.
- `--back-bar-height`, set from the back button's size and padding, used by
  both the bar and the headings' `scroll-margin-top`.

### F4. One `--row-bleed` (T4)

`.term-option` and `.term-out` both use `var(--row-bleed)` (6px) for their
negative margin and padding.

### F5. Put the caret rule in order (T5)

Move the `caret-color` rule below `.term-input`'s own rule, drop the extra
`.term-line`, and remove the comment.

### F6. Tags (T6)

Needs a decision. Either:

- **Make tags links.** Each tag links to a new tag page or to a filtered home
  page (`/?tag=vibe-coding`). This is a new feature with its own spec, or
- **Keep them plain** and drop "for now, links later".

Either way, `deferrals.mjs` becomes an error afterwards.

### F7. Remove the copies

- **Edit distance:** the 404 page and the terminal each have their own. The
  404 page should use the terminal's, which also counts swapped letters. The
  terminal spec says it adds no files to `assets/`, so the shared function
  goes in a small `_includes/edit-distance.js.html` that both include.
- **Colophon palette:** keep the literal values (they describe the light
  theme, and reading tokens at run time would show dark values in dark
  mode), and let `palette.mjs` keep them in step.
- **`duration()`:** the terminal's JS and `_plugins/f1.rb` both format
  seconds. Leave both, since one is Ruby and one is JS, and F1 output is
  already formatted at build.

### Not in this plan

- **Splitting `terminal.html` (1,430 lines).** Done after both plans, once
  the checks existed: the panel in four includes and each command in its own
  file under `_includes/terminal/commands/`, all still written into the page
  (see "Build notes" in `_specs/terminal.md`). Every command's output was
  compared before and after the split and matched.
- **Lightbox and iOS workarounds** in `default.html` and `main.css`, such as
  pinning the body and waiting a frame before moving focus. They work around
  real browser behaviour, so the audit counts them as informative, not as
  excuses.

## Order and size

| Step | What | Size |
| --- | --- | --- |
| G1–G2 | Check setup, fixture | Medium: new tooling, CI change |
| G3–G4 | Static and browser checks | Medium |
| G5–G6 | Comment rules, rewrite comments | Small |
| F1 | `line()` | Small–medium |
| F2 | `transitionend` | Small |
| F3–F5 | CSS custom properties, caret | Small |
| F6 | Tags | Depends on the decision |
| F7 | Shared edit distance | Small |

## Decisions needed

1. **Node in the repo.** Plan 1 adds `package.json`, `node_modules/` (ignored)
   and Node to the deploy. That's the simplest way to run Playwright and
   stylelint; the alternative, Ruby-only checks, can't drive a browser as
   well.
2. **Checks block the deploy.** Recommended, since there are no pull
   requests to catch problems first. The alternative is a separate workflow
   that only reports.
3. **Tags (F6):** links or plain. Decided: plain.
