# Terminal

A small terminal that slides up from the bottom of the page. It started as a
hidden easter egg and is now part of the site, opened from a button in the
footer (on every page) as well as by its shortcut. Nothing on the site depends on
it: every note is still on the home page, and the site works the same if it
never loads. LinkedIn, which used to be a text link in the footer, is now a
footer button too. The footer reads terminal, theme (`_specs/dark-theme.md`),
LinkedIn.

(`_specs/` starts with an underscore, so Jekyll leaves it out of the built site.)

## Opening and closing

| Action | Result |
| --- | --- |
| Press <kbd>`</kbd> (backtick) | Toggle the terminal |
| Click the terminal button in the footer | Toggle the terminal |
| Press <kbd>Esc</kbd>, type `exit`, or click the × | Close it |
| Click anywhere outside it | Close it |

- **Not Ctrl+T.** Chrome, Edge, Firefox and Safari reserve Ctrl/Cmd+T for "new
  tab" and never pass it to the page. The backtick is the console key in a lot
  of games and is free in every browser.
- Ignore the key when focus is in an input, textarea or `contenteditable`, and
  when Ctrl, Alt or Meta is held, so it never eats real typing.
- **Phones:** there is no keyboard shortcut, so the footer button is the way
  in. Tapping the `h1` (your name) five times within two seconds also opens
  it, as a hidden extra; nothing about the heading changes.
- **Scroll lock on touch screens:** while the terminal is open, the page
  behind it doesn't scroll or pan; only the terminal's output scrolls, up
  and down. Pinch-zoom still works. Closing it unlocks the page where it
  was. With a mouse the page scrolls as normal behind the panel.

### The footer button

It replaces "Find me on LinkedIn" in the home page footer, with a LinkedIn
button beside it (below).

- A real `<button aria-label="Open terminal" aria-controls="term">` holding a
  16px `>_` prompt icon (inline SVG, 1.5px stroke) in `var(--muted)`. No text
  on the button.
- At rest it sits on a `var(--hover)` square, 32×32px with a 6px radius, so
  it reads as a button. Its left edge lines up with the text column.
- On hover (mouse only) the square goes a step darker (`#ebebe9`), the icon
  goes to `var(--text)`. There is no hover text: the icon says what it does.
- While the terminal is open the button keeps the darker square and
  `aria-expanded="true"`; clicking it again closes the terminal.
- On touch screens it is 44×44px with an 8px radius.
- It is rendered `hidden` and only shown by the terminal's script, so there is
  never a button that does nothing without JavaScript.

### The LinkedIn button

- An `<a>` to the LinkedIn profile, 8px to the right of
  the terminal button, on the same grey square with the same hover, active
  and touch sizes. No hover text.
- The icon is the LinkedIn mark (rounded square with the "in" cut out), 14px.
  Being a solid shape, it rests a step lighter (`#8f8f8d`) than the
  terminal's line icon so the pair carries the same weight; on hover it goes
  to `var(--text)` like the other.
- It opens the profile in a new tab (`target="_blank" rel="noopener"`), and its
  label says so: "LinkedIn (opens in a new tab)".
- It is a plain link, so it shows with or without JavaScript.
- Opening focuses the input. Closing returns focus to whatever had it.
- Every open starts from a clean slate, as if for the first time: the output
  is emptied, the command history is forgotten, and only the hint line shows.
  The reset happens on open, not on close, so the old output stays visible
  while the close animation plays.

## Look

A quiet panel that floats over the page, not a dark IDE window.

- Floats 24px above the bottom of the viewport (plus
  `env(safe-area-inset-bottom)`), centred, the same 680px width as `main`.
- Background `#ffffff`, just lighter than the page, a 1px `var(--border)`
  border, 10px rounded corners and one very soft shadow:
  `0 8px 24px rgba(0, 0, 0, 0.05)`. No title bar, no traffic-light dots, no
  colour.
- Padding: the close button's band plus 4px on top, so text never scrolls
  under it; 24px at the bottom; and at the sides, the page's gutter less the
  1px border, so `~ $` lines up with the left edge of the heading and notes.
  The sizes behind this are named once (`--column`, `--gutter` in
  `main.css`; `--close-inset`, `--close-size`, `--term-inset` on `.term`),
  and the padding is worked out from them.
- Height 280px on desktop. Output scrolls inside it; the newest line stays at
  the bottom.
- Type: `var(--mono)` at 13px, line-height 1.6. Commands and output in
  `var(--text)`, the prompt and hints in `var(--muted)`.
- Prompt: where you are, then `$`, in muted, then the input. Each note is
  treated as a folder named by its slug, so on a note it reads
  `~/calruns-numbers $`; everywhere else (the home page, the 404 page) it is
  `~ $`. Lines echoed into the output use the same prompt.
- Cursor, on computers (`(hover: hover) and (pointer: fine)`): a block the
  width of one character, in `var(--text)`, over the character it sits
  before, which shows through in `var(--surface)`. It blinks (1.06s, on/off,
  no fade), goes solid again whenever it moves, and stays solid under
  reduced motion. It hides while text is selected and when the input
  doesn't have focus. The browser's caret is made transparent. On phones
  and tablets there is no block: the browser's own thin caret, which the
  keyboard and text selection are built around.
- One muted hint line at the top on every open, the same on every device:
  `type help to see what it can do`. The word `help` is a `<button>` styled like
  inline code: `var(--text)`, a 1px `var(--border)` box with a 4px radius
  and an off-white (`#fafafa`) fill, which goes to `--term-hover` on hover
  (mouse only) and press. Clicking it runs `help` exactly as if typed; it
  doesn't take focus from the input, so the list's arrows and Enter still
  work and a phone keyboard doesn't open or close. The hint doesn't mention
  the backtick or Esc: the footer button is how people find the terminal,
  and both keys still work.
- Close button: a real `<button aria-label="Close terminal">` in the top
  right, 8px from the corner, 32×32px (44×44px on touch screens, 4px from the
  corner). It holds a 12px × drawn as an inline SVG with a 1.25px stroke in
  `var(--muted)`. No border or background until hover (`var(--hover)` behind
  it, the × goes to `var(--text)`) or press on touch.

### Motion

Opening should feel soft and springy and closing should get out of the way.
`transform-origin` is the bottom centre of the panel, so it grows up out of
the bottom of the screen.

| | Open | Close |
| --- | --- | --- |
| Panel opacity | 0 → 1, 260ms | 1 → 0, 160ms |
| Panel transform | `translateY(14px) scale(0.97)` → none, 460ms | the reverse, 200ms |
| Panel blur | `blur(4px)` → none, 260ms | the reverse, 160ms |
| Contents | fade and rise 4px, 240ms, starting 90ms after the panel | fade out, 100ms, at once |
| Easing | `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) | `cubic-bezier(0.4, 0, 1, 1)` (ease in) |

- Animate only `opacity`, `transform` and `filter`, so it stays on the GPU and
  never moves the layout.
- Keep the panel rendered while the close transition plays and set `hidden`
  on `transitionend`, so it doesn't vanish mid-animation.
- If it is reopened during the close, it reverses from where it is rather
  than jumping (CSS transitions do this when you toggle a class).
- Under `prefers-reduced-motion`: a 150ms opacity fade only, no movement,
  scale or blur.

### Phones

- All terminal text is 16px (line-height 1.5), output as well as the input,
  so iOS does not zoom the page and the typed line matches the lines above it.
- Once the window is narrower than the page's 680px column, the panel sits
  8px in from each side and 24px up from the bottom, and its side padding
  brings its text back out to the page's gutter: 24px, or 20px at 640px and
  below. It lines up at every width, including the few pixels where the
  panel has started to narrow but the page hasn't.
- Height 400px when the keyboard is down. When the keyboard is up, the
  terminal fills the visible space above it: size it from
  `window.visualViewport.height` and update on the `visualViewport` `resize`
  event, so the prompt is never hidden behind the keyboard. Fit it again on
  the `visualViewport` `scroll` event too, since iOS shifts the visible
  area to keep the input in view.
- The page behind never moves while it's open, keyboard up or down. A
  one-finger drag scrolls the output while it has further to go that way,
  and does nothing anywhere else; pinch zoom still works.

## Commands

A handful, all lower case, in three kinds:

- **Listed:** everything worth using, shown by `help` in four groups, each
  with a job. Tab completes them.
  - `notes`: finding and reading the notes.
  - `me`: who I am and what I do, for anyone looking at me for work. Kept
    general, nothing personal.
  - `fun`: things to play with.
  - `site`: about the site itself and the page you're on.
- **Shell basics** (`cd`, `clear`, `exit`): not listed, since anyone who
  knows a terminal types them anyway, but Tab completes them.
- **Secrets** (`hello`, `sudo`): not listed and not completed. They are
  there to be found.

A new group is a new name in a command file and in `help`'s list of
groups, with a line here on what it's for.

Anything else prints `command not found: <word>`, then a muted
`did you mean <command>?` when a command is close, with the guess as a
button (styled like `help` in the hint) that runs it with the same
arguments. Close means the start of exactly one command (`colo`), or one
edit away for words of up to 4 letters and two for longer ones, where
swapping two neighbouring letters (`tgas`) counts as one edit. Secrets
count, since whoever typed `helo` was already looking for one. The 404 page
guesses the note you meant with the same edit distance
(`_includes/edit-distance.js.html`), so it forgives the same typos. With no
close command it prints a muted `try help`.

| Command | Kind | Output |
| --- | --- | --- |
| `help` | | The listed commands, a group at a time: the group's name on a muted line of its own, then each command's name in text colour and what it does in muted. The list can be moved through and run (below). `?` does the same |
| `ls` | notes | The notes, newest first: the title, then the date in muted. The list can be moved through and opened (below) |
| `tags [tag]` | notes | On its own: every tag used on a note, most used first (then a to z), with how many notes use it in muted (`2 notes`). Choosing a tag runs `tags <tag>`. With a tag: the notes with that tag, laid out and opened like `ls`. `tags vibe coding` and `tags vibe-coding` both work; tags show as words, as on a note. An unknown tag prints `no notes tagged <tag>` and a muted `try tags`. Tags come from each note's front matter when the site builds |
| `latest` | notes | Prints `opening <title>` and opens the newest note |
| `random` | notes | Prints `opening <title>` and opens a random note, never the one you are on (unless it is the only note) |
| `whoami` | me | A short introduction: name and role, a paragraph on the work, then `focus`, `approach` and `outside` as label/value rows. Starts reading from the command, like `colophon` |
| `certs` | me | My certifications, newest first: the name in text colour with the issuer muted under it, and the month earned (`Nov 2026`) muted on the right, like `ls`. Starts reading from the command, like `colophon`. Read at build time from `_data/certifications.csv`: LinkedIn's Certifications export trimmed to its `Name`, `Authority` and `Started On` columns (links and licence numbers stay out of the repo). To update it, replace the rows with a fresh export's, keeping those three columns |
| `run` | fun | Runs a 5K in the console (below) |
| `coffee` | fun | Prints a muted `brewing…`, then a small text cup that fills with `~` from the bottom, one row at a time, then steams for a couple of seconds (the steam sways), then `enjoy.`. About 3.5 seconds in all, 150ms a frame. The cup is `aria-hidden`; the two lines of text are what a screen reader hears. With reduced motion it shows the full, steaming cup at once. While it brews the terminal is busy, as during `run`: the prompt hides and typing does nothing; Ctrl+C or closing the terminal stops it |
| `f1` | fun | The podium of the last Formula 1 race that has finished, from [OpenF1](https://openf1.org), fetched when the site builds, run as a short race to the finish line (below) |
| `chelsea` | fun | Chelsea's last result, from [football-data.org](https://www.football-data.org), fetched when the site builds (below) |
| `stats` | site | Numbers about the notes as label/value rows: how many notes, total words, roughly how long they take to read (`≈ 15 minutes for everything`, at 230 words a minute), and the dates the first and latest notes went up. All counted when the site builds |
| `colophon` | site | How the site is made: an intro line, then type and build as label/value rows (label in muted), then a line on scripts. This replaced the old `/colophon/` page, so it is the only place this lives |
| `share` | site | Copies the current page's link (no `?query`, `#section` or trailing slash) and prints a muted `copied` and the link. If the clipboard can't be used, it prints just the link to copy by hand |
| `cd [note]` | basic | Opens a note by its slug, as if it were a folder: `cd calruns-numbers`. `./`, `~/` and slashes around the name are fine. `cd` on its own, `cd ~`, `cd /` and `cd ..` go to the home page. Going where you already are, or `cd .`, does nothing, as in a shell. An unknown name prints `cd: no such note: <name>`, then `did you mean cd <slug>?` when one is close, or a muted `try ls`. Tab completes the note's name |
| `clear` | basic | Empties the output |
| `exit` | basic | Closes the terminal; the close button, Esc and the footer button close it too |
| `hello` | secret | Prints `hello.` and a muted `thanks for finding the terminal.`, matching the hello in the browser console |
| `sudo …` | secret | Any `sudo` command prints `nice try.` |

Commands are matched on their first word, so `cd calruns-numbers` runs `cd`
with `calruns-numbers` as its argument. `help` shows the groups in the order `notes`, `me`,
`fun`, `site`, and the commands in each in the order of the table above.

### `f1`

```
~ $ f1
Qatar Grand Prix                    29 Nov 2026
ANT  ································ |  1:23:58
RUS  ················                 |  +31.476s
PIA  ···············                  |  +33.017s
```

- The podium is fetched when the site builds, not when `f1` is run, so the
  command prints straight away and visitors' browsers make no requests.
  `_plugins/f1.rb`, a Jekyll generator, puts it in `site.data.f1`, and
  `_includes/terminal/commands/f1.html` writes that into the script as `F1`. The site rebuilds on
  every push and daily at 06:00, so it is at most a day old: a race that
  ends on a Sunday shows from the Monday morning rebuild.
- Data comes from the OpenF1 API (`api.openf1.org/v1`), which is free and
  needs no key, except while any F1 session (practice, qualifying or a
  race) is live: then it turns away everyone without a paid key, past
  races included.
  1. `sessions?session_name=Race&year=<this year>`, and last year's too
     only when fewer than two races have finished this year (so it still
     works before the first race of a season). The newest race whose
     `date_end` has passed and isn't cancelled is the one shown.
  2. `session_result?session_key=…&position<=3` for the podium. If the
     newest race has no results yet, it uses the one before it.
  3. `drivers?session_key=…` for names and teams, and
     `meetings?meeting_key=…` for the Grand Prix's name.
- The free tier allows about 3 requests a second, so the requests go one
  at a time, and a `429` waits a second and tries again (three tries in
  all). Under `jekyll serve` the result is reused for an hour rather than
  fetched on every rebuild.
- The heading is the Grand Prix's name, with the race date in muted on
  the right, lined up with the end of the times below (as `ls` puts its
  dates). Then one row per car on the podium, winner first: the driver's
  three-letter code, a track, and their time. The code is the first three
  letters of the surname, without accents, which is how F1 writes them.
- **The track** shows the podium as a finish: a line of muted `·` dots
  from the name, then a muted `|` finish line, lined up on every row. No
  cars: the dots alone show the gaps. The winner's dots stop just short of
  the line; the others stop behind it by their gap to the winner, scaled so
  the one furthest back is a little over half a track behind. Any gap, to
  the winner or to the car ahead, shows as at least one character, so the
  order always reads, even on a phone.
  A car that was lapped (a gap like `+1 LAP`) sits furthest back.
- The track is as long as the row has room for, so it is shorter on a
  phone, keeping its proportions. It never wraps.
- **The race:** the codes show first, then the three lines of dots grow
  from the left together and all stop at their places at the same moment,
  the winner's growing fastest. They slow as they
  arrive. It takes about 1.5 seconds. Then the times show: the winner's
  race time in text colour, the others' gaps in muted. While it runs the
  terminal is busy, as during `coffee`; Ctrl+C or closing stops it. With
  reduced motion the finished race and the times show at once.
- The track is `aria-hidden`; a screen reader hears each code and time.
  Hovering a code shows the driver's full name. No team colours, and
  teams aren't shown.
- **The last podium is kept.** Each podium the build gets is saved in
  `.f1/podium.json` with when its race ended, and only a newer race
  replaces it. When OpenF1 can't be reached or turns the build away, the
  build still succeeds (with a warning in its log) and uses the saved
  podium, so `f1` never goes blank because of when a build ran. The deploy
  keeps `.f1/` between runs in the GitHub Actions cache; it isn't in the
  repo. Only with nothing saved (the first build, or after the cache has
  gone unused for 7 days) does `f1` print `no results right now` and a
  muted `try again tomorrow`.

Up/down arrows step through this session's history, except while a list
from `help` or `ls` is active (below). History lasts only until the terminal
is closed and is not saved anywhere.

### `chelsea`

```
~ $ chelsea
Chelsea 2–1 Crystal Palace           2 Dec 2026
Premier League · Stamford Bridge
```

- The score line names both teams, home team first, as football writes
  it, with the date in muted on the right (as `f1` and `ls` do). Under it,
  in muted, the competition and where it was played: `Stamford Bridge`
  for a home match, `away` otherwise. A
  match settled on penalties shows the score after extra time and adds
  `· won 4–3 on penalties` (or `lost`). No badges or club colours.
- Like `f1`, the result is fetched when the site builds, so the command
  prints straight away and makes no requests. `_plugins/chelsea.rb` puts
  it in `site.data.chelsea`, and `_includes/terminal/commands/chelsea.html`
  writes it into the script. A match played on a Saturday shows from the
  Sunday morning rebuild.
- Data comes from football-data.org's v4 API: one request,
  `teams/61/matches?status=FINISHED` (61 is Chelsea), and the newest match
  in it is the one shown. It needs a free API key, sent as the
  `X-Auth-Token` header. The deploy reads it from the repository secret
  `FOOTBALL_DATA_KEY`; a local build reads the same environment variable.
  The free plan allows 10 requests a minute, so one a build is nowhere
  near it. It covers league competitions (the Premier League and the
  Champions League among them) but not the domestic cups, so after an FA
  Cup or League Cup tie it shows the last league match instead.
- **The last result is kept**, as `f1` keeps its podium: each result is
  saved in `.chelsea/result.json`, and only a newer match replaces it. A
  build without the key, or that football-data.org turns away, still
  succeeds (with a warning) and uses the saved result. The deploy keeps
  `.chelsea/` in the Actions cache. With nothing saved, `chelsea` prints
  `no result right now` and a muted `try again tomorrow`.

### Tab and shortcuts

- Tab completes as bash does. One match is filled in. Several fill in the
  part they all share (`cd ca` → `cd calruns-`), and a second Tab in a row
  prints the line and then the matches on one line, two spaces apart. It
  completes the listed commands, `help` and the shell basics (secrets stay
  secret), a note's slug after `cd`, and a tag after `tags`. Tab with nothing typed, or Shift+Tab,
  is left to the browser, so the keyboard can still leave the input.
- Ctrl+L clears the screen and keeps what's typed.
- Ctrl+U deletes from the cursor back to the start of the line.
- Ctrl+C abandons the line: it prints the prompt, what was typed and a muted
  `^C`, and empties the input. With text selected in the input it copies, as
  usual. While `run` or `coffee` is going it stops them (below).
- These are Ctrl, not Cmd, on a Mac as well, as in a real terminal.

### Choosing from `help`, `ls` and `tags`

`help`, `ls` and `tags` all print a list you can choose from, and all
work the same way (one shared piece of code drives them).

- The list takes over the terminal: the `~ $` prompt line hides, so the list
  is the last thing in the panel, and its first row is highlighted straight
  away (`ls` in `help`, the newest note in `ls`). In `help` the
  highlight moves straight from one group into the next, skipping the
  group names, and a group's first row brings its name into view with it.
- Up/down and Tab/Shift+Tab move the highlight. It stops at the ends rather
  than wrapping.
- Enter chooses the highlighted row:
  - in `help`, it runs that command as if it had been typed: `~ $ run` is
    echoed, added to the history, and the command runs;
  - in `ls`, it opens that note in the same tab.
- Clicking or tapping a row chooses it too (the only way on phones). On a
  fine pointer, rows show the hover background.
- The highlighted row has a `#ebebe9` background with a 4px radius (the
  page's `--hover` grey all but disappears on the white panel, so the
  terminal uses one step darker). No marker, arrow or colour change.
- The input keeps focus while hidden. Typing anything, Esc, or running
  another command leaves the list and brings the prompt back; if it was left
  by typing, the typed character is already in it. While a list is active,
  the first Esc only leaves it; the next one closes the terminal.
- Accessibility: the list is `role="listbox"` (labelled "Commands" or
  "Notes") with each row a `role="option"`. In `help` each group is a
  `role="group"` labelled with its name; the name shown above its
  commands is `aria-hidden`, so it isn't read twice. While a list is active
  the input is `role="combobox"` with `aria-controls` pointing at the list and
  `aria-activedescendant` at the highlighted row, so screen readers announce
  each row as it is reached.
- The highlighted row is scrolled into view if the output has scrolled.

## `run`

Everything happens inside the terminal; nothing is drawn on the page.

```
~ $ run
1 km    4:52    4:52
2 km    4:47    9:39
3 km    4:55    14:34
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  3.40 km
```

1. One progress bar line: up to 30 `━` characters, fewer when the panel is
   narrow (as many as fit beside `5.00 km`, never under 10), so it always
   stays on one line. The covered part is in `var(--text)`, the rest in
   `var(--rule-strong)`, followed by the distance in muted, to two decimals.
2. Each kilometre takes 1.2s, so the whole run is 6s. The bar and distance
   update every 100ms.
3. As each kilometre is passed, a split line appears above the bar: the
   kilometre in muted, the split time, then the running total in muted.
4. At 5K the bar is full and a summary prints under it:
   `5.00 km · 24:13 · 4:51 /km`.
5. The splits are random each run, between 4:30 and 6:00 per kilometre, so it
   reads differently every time. The total and the average pace are worked out
   from the splits, so they always add up.

Rules:

- While a run is going the terminal is busy: the `~ $` prompt hides and
  typing does nothing, so no other command can start and draw over it.
  Ctrl+C stops it and prints a muted `^C`; Esc or the close button closes
  the panel and stops it. The prompt comes back when it finishes.
- Under `prefers-reduced-motion`, print all five splits, the full bar and the
  summary straight away.
- The progress bar line is `aria-hidden`. Only the split lines and the summary
  go to the `aria-live` region, so screen readers hear six short lines, not
  sixty updates.

## How it's built

- `_includes/terminal.html`, added to `_layouts/default.html` before
  `</body>`, holds the markup, which is all of the terminal that's in the
  page. Its styles and code are in `_includes/terminal/code.html`, which
  Jekyll turns into `assets/css/terminal.css` and `assets/js/terminal.js`
  (through `_includes/tag-contents.html`), so a browser fetches them once
  rather than with every page. No libraries and no build step beyond
  Jekyll's own. The two plugins, `_plugins/f1.rb` and
  `_plugins/chelsea.rb`, run as part of the Jekyll build.
- The panel's parts, in `_includes/terminal/`: `style.css.html` (shared
  styles), `core.js.html` (where you are, output, lists, the command
  registry and the tools commands get), `panel.js.html` (opening, closing
  and the ways in) and `input.js.html` (keys, history, Tab and the block
  cursor). They share one script.
- **Commands are one file each** in `_includes/terminal/commands/`. A file
  holds everything the command needs: its own `<style>` if it has rows of
  its own, any data written in at build time, and a `<script>` that calls
  `terminal.add()`. The include lines at the end of `code.html` are the
  order `help` lists them in within each group; the order of the groups is
  `GROUPS` in `help.html`. Removing a command is deleting its file and its
  line; nothing else refers to it, except `scroll.spec.mjs`, which puts
  every command in a scroll group.
- The terminal markup is a `<div role="dialog" aria-label="Terminal"
  aria-modal="false" hidden>` with an `aria-label="Command"` on the input and
  an `aria-live="polite"` output region.
- The notes come from Liquid at build time (`site.posts`), written into
  the core as `NOTES`; commands that need their own data (`stats`, `certs`,
  `f1`, `chelsea`) write it in themselves.
- **Adding a command:** copy a small file in `commands/` (`sudo.html`), and
  add its include line where it should sit in its group. It returns
  `{ name, group, about, run(args) }`: `group` is the group `help` lists
  it under (and Tab completes it), or left out for a secret, with
  `tab: true` instead for a shell basic; `run` gets the words after the
  name. It can also give `aliases`, and `complete()` for what Tab fills in
  after the name. Print with `line(parts, className)`, where parts are
  strings or `[text, true]` for muted text, `labelled(label, value)` for
  label/value rows, or `showList(label, rows, choose)` for a list people can
  move through. A command that draws over time calls `hold(stop)` and then
  `release()`, so nothing else runs meanwhile and Ctrl+C, `clear` and
  closing can stop it. Everything it can use is in `tools` at the end of
  `core.js.html`.
- Until the first key press or click it does nothing except build its
  commands, attach a `keydown` listener and `click` listeners on the `h1`
  and the footer buttons.
- No analytics and no network requests (`f1`'s and `chelsea`'s data is
  fetched when the site builds). The only storage is the footer's theme button remembering
  dark (`_specs/dark-theme.md`).
- **Checks:** `npm run check` runs the checks in `checks/` before every
  deploy, and a failure stops the deploy. A new command file must go in a
  scroll group in `checks/browser/scroll.spec.mjs`, or that check fails.
- **Comments** follow the rules in `CLAUDE.md`: they say why, keep sums in
  the CSS, name the check that guards a workaround, and point to a spec or
  issue for anything put off.

## Out of scope

Navigation beyond opening notes and going home (no `open`, and no folders
inside notes), more themes than light and dark, sound,
and anything that would make the terminal a way to use the site.

## Done when

- Backtick opens and closes it on the home page and on a post
  (checks/browser/close in Chrome; by hand in Edge, Safari and Firefox).
- Closing plays its animation before the panel hides, and reopening it
  mid-close keeps it open (checks/browser/close).
- The × closes it with the same close animation as Esc, on desktop and on
  phones (by hand).
- The footer button opens and closes it and is 44px on a phone; the LinkedIn
  button beside it matches it and opens the profile (by hand).
- Five taps on the name open it on an iPhone and an Android phone, the page
  does not zoom when the input is focused, and the prompt stays visible above
  the keyboard (by hand).
- The prompt lines up with the page's text at every window width, and the
  output never runs under the close button (checks/browser/geometry).
- After a command, the output shows what it printed: the end, the command
  for `whoami`, `certs` and `colophon`, or a list's highlighted row; every command is
  in one of those groups (checks/browser/scroll).
- A list's highlighted rows fit inside the output, which never scrolls
  sideways (checks/browser/bleed).
- With a mouse only the block cursor shows; on a phone, the browser's own
  caret does (checks/browser/caret).
- On a phone, dragging while it's open never moves the page behind it: a
  drag only goes through where the output can scroll that way
  (checks/browser/drag; on an iPhone with the keyboard up, by hand).
- A build that OpenF1 turns away still has the last podium it got
  (by hand).
- `f1`'s dots finish in podium order, spaced by their gaps, on one line
  each with the finish lines lined up, on a computer and a phone
  (checks/browser/f1).
- `chelsea` prints the fixture's result: the score line with its date, and
  the competition and venue under it (checks/browser/chelsea).
- A build with no `FOOTBALL_DATA_KEY` still has the last result it got
  (by hand).
- `f1` shows its times only once the dots have stopped
  (checks/browser/f1).
- `run` shows five splits and a filling bar over about 6 seconds, the numbers
  change each time and always add up, and reduced motion prints the result
  straight away (by hand).
- After `help` or `ls`, the arrows and Tab/Shift+Tab move the highlight,
  Enter runs the command or opens the note, a click or tap does the same for
  any row, and after typing or Esc the arrows step through the history again
  (by hand).
- Nothing waits for an animation with a duration typed into the script
  (checks/static/timers).
- With JavaScript disabled the site works as before and the footer shows
  only the LinkedIn button (by hand).
- `help` lists every command that has a group, under its group's name,
  and none that hasn't (by hand).
