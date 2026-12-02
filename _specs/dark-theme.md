# Dark theme

A dark version of the whole site, switched on and off from the terminal with
`theme`. The site always opens in light; dark is something you choose, and
once chosen it is remembered on that browser.

(`_specs/` starts with an underscore, so Jekyll leaves it out of the built site.)

## The command

| Command | Result |
| --- | --- |
| `theme` | Switches between light and dark and prints the theme it is now on: `dark` or `light` |

- Listed in `help` as `theme  switch themes`, after `stats`.
  Tab completes it.
- The terminal stays open, so you see the page change behind it. The whole
  page crossfades to the new theme over 300ms (`ease`), using the browser's
  View Transitions API: it snapshots the page before and after, so no
  element gets its own colour transition (a fade on every element at once
  looks muddy and costs frames). With reduced motion turned on, or in a
  browser without View Transitions, the switch is instant. Loading a page
  in dark never animates by itself; going from one page to another
  crossfades the same way, whatever the theme (the fade's timing lives in
  `main.css`, shared by both).
- Arguments are ignored (`theme dark` just switches). One word, one job.

## The footer button

A button in the footer (on every page), between the terminal and LinkedIn
buttons, does the same switch with the same crossfade. It's the same grey
`.icon-button` square with a sun icon (a circle with eight short rays, 1.5px
stroke like the `>_`). It is a toggle button: `aria-label="Dark theme"` and
`aria-pressed` true while dark. Like the terminal button it stays hidden
until the terminal's script runs, so it never shows without JavaScript.
Clicking it while the terminal is open closes the terminal, like any click
outside it.

## Default and memory

- **Light by default, on every device.** The site ignores the device's
  dark-mode setting; dark only happens when someone runs `theme`.
- The choice is saved in `localStorage` (`theme` = `dark`). Running `theme`
  again removes the key rather than saving `light`, so a light visitor
  stores nothing at all.
- Saving it never leaves the browser: still no cookies and no requests.
  If storage is blocked (private windows, some settings), `theme` still
  switches the page you are on; it just won't be remembered.
- **No flash.** A few lines of inline script at the very top of `<head>`,
  before the stylesheet, read the key and set `data-theme="dark"` on
  `<html>`. A dark page is dark from the first paint.

## How it's built

- `<html data-theme="dark">` switches everything. Every colour on the site
  comes from a CSS custom property, and `:root[data-theme="dark"]` gives
  each one its dark value.
- `<meta name="theme-color">` (the phone's status bar) and
  `<meta name="color-scheme">` (scrollbars, form controls) are updated by
  the same script so the browser chrome matches.

### The site's colours

The 7 existing tokens get dark values, and the colours currently written
straight into `main.css` and `terminal.html` (about 40) become tokens too,
so nothing is left light. The dark values come from calruns' own dark theme
(its `--ground`, `--surface`, `--raised` and so on), so the calruns cards in
the notes sit on the page exactly as they sit in the app: their frame is the
same near-black as the page.

| Token | Light | Dark | From calruns | Used for |
| --- | --- | --- | --- | --- |
| `--background` | `#fafafa` | `#0b0b0c` | `--ground` | Page |
| `--text` | `#333333` | `#e4e0da` | between `--text` and `--text-2` | Body text (14.8:1) |
| `--heading` | `#3f3f3f` | `#d6d2cb` | | Headings, a touch softer than text as in light |
| `--muted` | `#6f6f6f` | `#a09c94` | `--muted` | Dates, descriptions, labels (7.2:1, 6.5:1 on hover fills) |
| `--border` | `#e8e8e8` | `#2a2a2e` | `--border` | Rules and outlines |
| `--hairline` | `#eeeeec` | `#222226` | `--line-soft` | Softer rules |
| `--hover` | `#f3f3f2` | `#17171a` | `--surface` | Hover fills, footer buttons at rest |
| `--hover-strong` (new) | `#ebebe9` | `#1f1f23` | `--raised` | Footer buttons on hover, terminal highlights |
| `--surface` (new) | `#ffffff` | `#17171a` | `--surface` | The terminal panel: a step lighter than the page |
| `--shadow` (new) | `rgba(0,0,0,.05)` | `rgba(0,0,0,.45)` | `--shadow` | The terminal panel's shadow |

The rest of the hard-coded colours (link underlines, code backgrounds, the
image zoom overlay, the run bar, the LinkedIn mark, the `help` box) map onto
these or get their own token in the same way; the build lists each one.

### Code highlighting

`assets/css/syntax.css` is a light theme (GitHub light). It gets a dark set
under `[data-theme="dark"]`, based on GitHub's dark colours. Code blocks
use calruns' `--inset` (`#121214`), one step off the page as they are in
light.

### calruns app copies in the notes

The figures that copy calruns screens use the app's **real dark theme**, from
`calruns/frontend/src/styles/tokens.css`. They are currently written with the
app's light values, each of which has an exact dark match:

| calruns token | Light | Dark |
| --- | --- | --- |
| `--ground` (frame) | `#f5f3ee` | `#0b0b0c` |
| `--surface` (card) | `#ffffff` | `#17171a` |
| `--raised` (tiles, rows) | `#f4f1eb` | `#1f1f23` |
| `--border` | `#dbd6cc` | `#2a2a2e` |
| `--text` / `--text-2` / `--muted` | `#1c1b19` / `#46423c` / `#66615a` | `#f2efea` / `#cfcac1` / `#a09c94` |
| gold, gold text, gold fill, gold line | `#b8924f` / `#6f4f19` / `#f8f1e1` / `#e0c99c` | `#c9a96e` / `#e3cc9a` / `#1e1a13` / `#5a4a2e` |
| steel (fitness line) | `#4c7ca5` | `#7fa7c9` |
| sage / rose / copper | `#34784f` / `#ad5757` / `#9f5820` | `#8fb3a0` / `#c98a8a` / `#d4925e` |
| good text / fill / line | `#2e7350` / `#e6f2eb` / `#b7dbc6` | `#9fc4b0` / `#18241e` / `#2c4236` |
| copper fill | `#fbf0e4` | `#201c14` |

- `.pcal` already declares its colours as custom properties; it gets a
  `[data-theme="dark"] .pcal { … }` block with the dark values.
- The colours written straight into `.pchg`, `.psig`, `.psim` and `.pfit`
  rules, and inline `style="background:#34784f"` on dots and bars, become
  named properties on `.pcal` (`--sage`, `--copper`, `--steel` …) so they
  switch too.
- The design-system post's `.crds` figures get the same treatment, **except
  the colour swatches**: each shows a token's light value beside its dark
  value, so they stay exactly as they are in both themes.
- That post's line "The examples here are from light mode" becomes "The
  examples follow this site's theme."

### The terminal

It follows the site: `--surface` panel, `--border` outline, `--shadow`,
highlights in `--hover-strong`, the run bar's unfilled part and the `help`
box from tokens. Nothing about its layout or motion changes.

### Post header

Built alongside the dark theme, and the same in both:

- The `← Notes` text link above a post's title (and on the 404 page) is
  now an icon-only back button: the footer's grey square (`.icon-button`)
  with a left arrow, `aria-label="Back to notes"`.
- It sits in a bar that sticks to the top of the screen for the whole note
  (and the 404 page), just below the status bar's safe area. The bar is the
  page background, so text scrolls out of sight under it; a `--hairline`
  line shows under it only while it is stuck. At rest it sits exactly where
  the button did. Heading links land below it.
- The date and the tags share one row, date first. Each tag is a small
  grey box (`--hover` fill, `--muted` text, no border, 4px radius) in the
  site's font. They are plain text for now and will become links later.

### Images

Photos and screenshots in notes are left alone. If one has a white
background that glares on the dark page, it gets a thin `--border` outline
in both themes rather than a dark copy.

## Out of scope

Following the device's dark-mode setting, a toggle anywhere but the
terminal and the footer button, more than two themes, and dark versions of images.

## Done when

- The site opens light on a phone and a computer set to dark mode
  (by hand).
- `theme` switches to dark and back, prints the theme it is on, and is
  listed in `help` (by hand).
- After `theme`, going to another page or coming back tomorrow keeps dark,
  with no white flash while it loads, in Chrome, Edge, Safari and Firefox
  (by hand).
- Nothing on any page stays light in dark mode except colour swatches and
  photos (by hand).
- Body text, muted text, links and code all meet 4.5:1 contrast on
  `#0b0b0c` (by hand).
- The phone's status bar matches the page in both themes: the colours it's
  set to are each theme's background (checks/static/palette), and how it
  looks on a phone (by hand).
- On a note, the back button sits its usual gap above the title, and a
  heading reached by its link sits below the stuck bar
  (checks/browser/geometry).
- With storage blocked, `theme` still works for the current page
  (by hand).
