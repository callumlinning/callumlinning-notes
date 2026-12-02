# Comment audit

Every comment in the site's code, sorted into three groups, with
deterministic tests for the comments that let an agent skip a real fix.
Taken on 2 December 2026 at commit `45826f4`.

(`_specs/` starts with an underscore, so Jekyll leaves it out of the built site.)

## Summary

| Group | Count | What it means |
| --- | --- | --- |
| Genuinely informative | 173 | Says *why*, or something the code can't: a browser quirk, a platform limit, a design reason, a data source, an edge case |
| Redundant | 57 | Repeats what the code, a selector or a function name already says. Mostly section labels (`Typography`, `Footer`, `---- state ----`) and one-line restatements (`Ctrl+L clears the screen`) |
| Lets an agent skip a real fix | 11 | Explains a workaround, a hand-summed number or a deferral so convincingly that the next reader leaves it alone, while the thing it covers can quietly break |

Scope: `_includes/`, `_layouts/`, `_plugins/`, `assets/css/`, `404.html`,
`index.html`, `Gemfile`, `_config.yml` and the deploy workflow. Notes
(`_posts/`) and specs are prose, not code, and are left out. Runs of `//` or
`#` lines are counted as one comment; end-of-line comments on neighbouring
lines are joined with `·`.

Redundant comments do little harm; most are section labels that help find
your way around a 1,400-line file. They are listed so they can be trimmed if
wanted, not because they need to go.

## Comments that let an agent skip a real fix

Each of these reads as a finished explanation, so an agent that meets it
assumes the problem is handled. In each case the comment is true today, but
it holds two things in step by hand: a number with the thing it was worked
out from, a timer with a CSS transition, or a promise with a future change.
Nothing checks that they stay in step. The tests below are what would.

### T1. Scrolling again after `line()` (output scrolling)

| Where | Comment |
| --- | --- |
| `_includes/terminal.html:1128` | line() scrolled before each team went in under its driver, so scroll again now every row is complete |

`line()` scrolls the output to the bottom as soon as it inserts a row, but
`f1` and `certs` add more inside the row afterwards (the team, the issuer).
The comment justifies a second scroll in `f1` instead of fixing `line()`.
`certs` has the same shape and only works because `readFromCommand()`
scrolls it afterwards. The next command built this way will miss its last
line, as `f1` did.

**Real fix:** let `line()` take finished child nodes, or scroll once at the
end of `runCommand()` rather than inside `line()`.

**Test:** in a headless browser with reduced motion on, at 1280×800 and
375×812, open the terminal, run `stats` and `pwd` (so the output is taller
than the panel), then each command in `HELP` and `HIDDEN` that prints and
doesn't navigate or animate. After each one, the output must be scrolled to
the end, `out.scrollTop + out.clientHeight >= out.scrollHeight - 1`, except
for commands that call `readFromCommand()` (`certs`, `colophon`), where the
echoed command line must sit at the top of the output. Data comes from the
build, so the result is the same on every run.

### T2. Timers that wait for a CSS transition (timings)

| Where | Comment |
| --- | --- |
| `_includes/terminal.html:1174` | stay rendered until the close transition is done; a reopen before then just reverses it |
| `_layouts/default.html:152` | a swiped-away image keeps travelling while the overlay fades, so its inline transform has to outlive the close until the fade is done |

Both wait with `setTimeout` and a number typed by hand: 220ms (160ms with
reduced motion) for the terminal, 250ms for the lightbox. The CSS they wait
for is 200ms and 150ms for the terminal, and 220ms for the lightbox. The
terminal spec says to hide on `transitionend`, which the code doesn't do.
Slow a transition down in the CSS and the panel or image vanishes halfway
through, with nothing to say why.

**Real fix:** hide on `transitionend` (with the timer only as a fallback),
or read the duration from `getComputedStyle()`.

**Test (static, no browser):** a script reads each timer's delay from the
JS and the longest `transition` duration plus delay for the matching
selector's closed state in the CSS, in both the normal and the
`prefers-reduced-motion` blocks, and fails if a timer is shorter. Pairs:
`.term` / `hideTimer`, `.image-lightbox` / `closeTimer`.

### T3. Sizes worked out by hand (layout)

| Where | Comment |
| --- | --- |
| `_includes/terminal.html:54` | the output starts 4px below the button (8px + 32px), so text never scrolls up underneath it |
| `_includes/terminal.html:356` | the bigger close button needs a deeper band: 4px + 44px + 4px |
| `_includes/terminal.html:332` | the panel sits 8px in from the edges, so 15px + 1px border lines the text up with main's 24px gutter |
| `assets/css/main.css:249` | its 12px padding is taken back out of the margins, so at rest the button sits where it always did with the same 40px to the title |
| `assets/css/main.css:704` | jumping to a section lands it below the stuck back bar (up to 69px tall with the 44px touch button), with a little room to spare |

Each comment does a sum (8 + 32 + 4 = 44, 4 + 44 + 4 = 52, 24 − 8 − 1 = 15,
69 → 96) and the CSS holds only the answer. Change the close button, the
gutter or the back bar, and these go wrong without anything failing. The
comment makes the number look checked, so nobody checks it.

**Real fix:** where it's easy, `calc()` from custom properties
(`--close-size`, `--gutter`) so the sum lives in the CSS. Either way, test
the outcome.

**Test:** in a headless browser at 1280×800 (fine pointer) and 375×812
(touch, coarse pointer), measuring with `getBoundingClientRect()`:

- **Terminal band:** the top of `.term-out` is at least 4px below the
  bottom of `.term-close`.
- **Terminal gutter:** at 375px, the left edge of the prompt text equals the
  left edge of `main`'s text, to within 0.5px.
- **Back bar at rest:** on a note, the back button's position and its gap to
  the `h1` match a stored baseline.
- **Section links:** on a note with headings, after
  `location.hash = '#<id>'`, the heading's top is below the stuck back bar's
  bottom.

### T4. The `-6px` that keeps list highlights inside the output (layout)

| Where | Comment |
| --- | --- |
| `_includes/terminal.html:74` | the list rows' highlight reaches 6px past the text (.term-option); widening the scroll area by the same 6px keeps it inside, so the output never scrolls sideways |

Two rules in different places must use the same 6px. The comment names the
other rule, but nothing ties them together, and `overflow-x: hidden` would
hide a mismatch by clipping the highlight rather than showing it.

**Real fix:** one custom property (`--row-bleed: 6px`) used by both rules.

**Test:** in a headless browser at both sizes, run `help`, `ls` and `tags`
and move the highlight to each row. The highlighted row's left and right
edges must lie within `.term-out`'s box (nothing clipped), and
`out.scrollWidth <= out.clientWidth`.

### T5. A selector made heavier to win (CSS order)

| Where | Comment |
| --- | --- |
| `_includes/terminal.html:246` | .term-line for weight: .term-input's own rule comes later |

It adds `.term-line` only to beat a rule further down, instead of moving the
rule. The next person to reorder the stylesheet, or add a heavier selector,
silently brings the browser's caret back next to the block cursor.

**Real fix:** move the `caret-color` rule after `.term-input`'s rule and
drop the extra class.

**Test:** run `stylelint` with `no-descending-specificity` over the CSS in
`main.css` and in the `<style>` blocks of `_includes/` and `_layouts/`. Then,
in a headless browser with a fine pointer, check that the input's computed
`caret-color` is transparent while the terminal is open.

### T6. "For now, … later" (deferred work)

| Where | Comment |
| --- | --- |
| `assets/css/main.css:757` | Tags: grey boxes beside the date; plain text for now, links later |

A promise of future work in a comment, with nowhere it's tracked. An agent
reads "for now" as "decided" and builds around it. The terminal already
lists notes by tag (`tags <tag>`), so the links have somewhere to go.

**Real fix:** either make tags links, or move the plan into a spec (or an
issue) and drop "for now".

**Test (static):** fail on any comment that matches
`/\b(for now|later|todo|fixme|hack|temporary|workaround|xxx)\b/i` unless the
same comment points to a spec or issue (`_specs/`, `#123`). This fails today
on `main.css:757`.

## A test for all of them

Group T is about comments, so one more check keeps it from growing: a static
script that fails a change when a comment
- does arithmetic (`/\d+\s*px\s*[+−-]\s*\d+/`, or "N + N"), or
- names a duration or size that also appears as a bare number nearby,

unless the same commit adds or touches a test that covers it. That's a
heuristic, so it should warn rather than block.

## Suggested setup

- **Static checks (T2, T5's stylelint, T6, the warning):** one Node script
  in `scripts/` run with `node`, and `npx stylelint` as a job in
  `deploy.yml` before `jekyll build`, so a failing check stops the deploy.
- **Browser checks (T1, T3, T4, T5's caret):** Playwright against
  `bundle exec jekyll build` served from `_site/`, with reduced motion and a
  fixed viewport. Deterministic because every value they read is built into
  the page; `f1` reads the build's own data, and the test can pin it by
  writing `site.data.f1` from a fixture, or by building with OpenF1
  unreachable, which gives `F1 = null`.

Neither exists in the repo yet; both are new.

## In passing

- `404.html:34` and `terminal.html:604` each hold their own edit-distance
  function. The terminal's also counts swapped letters (`tgas`) as one
  edit; the 404 page's doesn't. That's two to keep in step.
- The terminal's `colophon` lists the light palette as literal hex values
  (`#fafafa`, `#333333`, `#6f6f6f`, `#e8e8e8`) that must match
  `main.css`'s tokens. They match today; a check like T2's would keep them
  that way.

## Appendix: every comment

### Lets an agent skip a real fix (11)

| Where | Comment | Test |
| --- | --- | --- |
| `_includes/terminal.html:54` | the top is the close button's band: the output starts 4px below the button (8px + 32px), so text never scrolls up underneath it | T3 |
| `_includes/terminal.html:74` | the list rows' highlight reaches 6px past the text (.term-option); widening the scroll area by the same 6px keeps it inside, so the output never scrolls sideways | T4 |
| `_includes/terminal.html:246` | .term-line for weight: .term-input's own rule comes later | T5 |
| `_includes/terminal.html:332` | the panel sits 8px in from the edges, so 15px + 1px border lines the text up with main's 24px gutter | T3 |
| `_includes/terminal.html:356` | the bigger close button needs a deeper band: 4px + 44px + 4px | T3 |
| `_includes/terminal.html:1128` | line() scrolled before each team went in under its driver, so scroll again now every row is complete | T1 |
| `_includes/terminal.html:1174` | stay rendered until the close transition is done; a reopen before then just reverses it | T2 |
| `_layouts/default.html:152` | a swiped-away image keeps travelling while the overlay fades, so its inline transform has to outlive the close until the fade is done | T2 |
| `assets/css/main.css:249` | the bar sticks below the status bar strip; its 12px padding is taken back out of the margins, so at rest the button sits where it always did with the same 40px to the title | T3 |
| `assets/css/main.css:704` | jumping to a section lands it below the stuck back bar (up to 69px tall with the 44px touch button), with a little room to spare | T3 |
| `assets/css/main.css:757` | Tags: grey boxes beside the date; plain text for now, links later | T6 |

### Redundant (57)

| Where | Comment |
| --- | --- |
| `404.html:7` | the same header as a post: back button, title and intro |
| `404.html:25` | show the path that was actually asked for |
| `404.html:28` | every post's url, baked in at build time |
| `404.html:34` | edit distance between two strings |
| `_includes/terminal.html:29` | closed state; .is-open below is the open one |
| `_includes/terminal.html:81` | a finger drag only ever scrolls up and down |
| `_includes/terminal.html:119` | ls: the title takes the room and the date sits after it |
| `_includes/terminal.html:125` | certs: the issuer sits under the name, muted |
| `_includes/terminal.html:199` | f1: position, driver (team under it), time |
| `_includes/terminal.html:510` | ---- where you are ----------------------------------------------------- |
| `_includes/terminal.html:522` | ---- state ----------------------------------------------------------- |
| `_includes/terminal.html:549` | ---- output ---------------------------------------------------------- |
| `_includes/terminal.html:579` | a command in an inline-code box that runs it when clicked |
| `_includes/terminal.html:642` | ---- commands -------------------------------------------------------- |
| `_includes/terminal.html:645` | in the help list, in its order |
| `_includes/terminal.html:707` | hidden: they work, but aren't listed |
| `_includes/terminal.html:826` | run a command as if it had been typed at the prompt |
| `_includes/terminal.html:850` | ---- lists you can choose from: help, ls and tags -------------------- |
| `_includes/terminal.html:958` | ---- pace: a race time and what it predicts --------------------------- |
| `_includes/terminal.html:980` | ---- run: a 5k in splits --------------------------------------------- |
| `_includes/terminal.html:1048` | ---- coffee: a cup fills, then steams --------------------------------- |
| `_includes/terminal.html:1104` | ---- f1: the last race's podium ------------------------------------- |
| `_includes/terminal.html:1133` | ---- opening and closing --------------------------------------------- |
| `_includes/terminal.html:1209` | ---- input ----------------------------------------------------------- |
| `_includes/terminal.html:1243` | in a list, up/down and Tab/Shift+Tab move the highlight |
| `_includes/terminal.html:1254` | Ctrl+L clears the screen and keeps what's typed |
| `_includes/terminal.html:1262` | Ctrl+U deletes from the cursor back to the start of the line |
| `_includes/terminal.html:1330` | sets the line, with the cursor at 'at' (the end by default) |
| `_layouts/default.html:7` | Mobile chrome |
| `_layouts/default.html:29` | Open Graph |
| `_layouts/default.html:40` | Favicon |
| `_layouts/default.html:47` | Fonts |
| `_layouts/default.html:56` | Styles |
| `_layouts/default.html:88` | whatever opened the lightbox, so focus can go back there on close |
| `_layouts/default.html:170` | ---- pinch, wheel, pan, double-tap zoom and swipe to dismiss ------ |
| `_layouts/default.html:578` | ------------------------------------------------------------------ |
| `assets/css/main.css:137` | Typography |
| `assets/css/main.css:199` | Writing |
| `assets/css/main.css:243` | Article |
| `assets/css/main.css:308` | Article links |
| `assets/css/main.css:323` | Code |
| `assets/css/main.css:344` | on phones, wrap long lines instead of scrolling sideways |
| `assets/css/main.css:372` | Copy code button |
| `assets/css/main.css:445` | Images |
| `assets/css/main.css:460` | Images open in the lightbox, so each one is wrapped in a real button: reachable with Tab, activates on Enter/Space, no extra key handling. |
| `assets/css/main.css:499` | Video |
| `assets/css/main.css:516` | Callout |
| `assets/css/main.css:542` | Tables |
| `assets/css/main.css:579` | Footer |
| `assets/css/main.css:645` | 404 |
| `assets/css/main.css:664` | Homepage sections |
| `assets/css/main.css:682` | Emphasis |
| `assets/css/main.css:689` | H3 |
| `assets/css/main.css:781` | Image lightbox |
| `assets/css/main.css:840` | the lightbox script handles pinch, pan and double-tap itself |
| `assets/css/main.css:932` | Mobile |
| `assets/css/main.css:991` | Reduced motion |

### Genuinely informative (173)

| Where | Comment |
| --- | --- |
| `.github/workflows/deploy.yml:7` | daily, so future-dated posts publish |
| `404.html:51` | 0–1, how alike the asked-for path is to a post's slug. a path that is part of a slug ("/calruns") counts as a strong match even though it's short |
| `404.html:60` | anything below this is a guess, not a suggestion |
| `404.html:78` | the log is decorative until it holds a real link |
| `Gemfile:6` | loaded by Jekyll on its own; lets a note keep its old address after its slug is shortened (redirect_from in the front matter) |
| `Gemfile:12` | Windows has no system timezone data for _config.yml's timezone |
| `_includes/back-button.html:1` | the back button, in a bar that sticks to the top of the screen while the page scrolls; a hairline shows under it once it is stuck |
| `_includes/back-button.html:14` | stuck when the bar sits at its sticky position rather than below it |
| `_includes/footer.html:2` | opens the terminal; hidden until terminal.html's script shows it, so there is never a button that does nothing without JavaScript |
| `_includes/footer.html:10` | switches light and dark, like the terminal's theme command; hidden until terminal.html's script shows it, for the same reason |
| `_includes/terminal.html:1` | The terminal: opened by the footer button, the ' key, or five taps on the page heading. Nothing on the site depends on it. Spec and how to add a command: _specs/terminal.md |
| `_includes/terminal.html:6` | the page's --hover is made for the page background and all but disappears on this panel, so highlights here are a step stronger |
| `_includes/terminal.html:83` | scrolling to the end of the output stops there instead of dragging the page behind the panel along |
| `_includes/terminal.html:95` | pushes the output to the bottom while there is little of it, without the scrolling problems justify-content: flex-end has |
| `_includes/terminal.html:130` | list rows: pulled out by their padding so the text stays on the column |
| `_includes/terminal.html:137` | rows are controls, not text: taps fire at once, and a long press doesn't select the title or open the callout |
| `_includes/terminal.html:156` | help in the opening hint: a word in an inline-code box that runs help |
| `_includes/terminal.html:181` | a bigger invisible hit area for fingers; the box itself stays the same |
| `_includes/terminal.html:216` | the run's progress bar: never wraps; startRun sizes it to fit |
| `_includes/terminal.html:239` | the block cursor: computers only. A phone keeps its own thin caret, which its keyboard and text selection are built around |
| `_includes/terminal.html:251` | placed over the character it sits on by placeCursor(), which also copies that character in so it shows through in the page colour |
| `_includes/terminal.html:272` | while the help or ls list is active the prompt is hidden, but the input keeps focus underneath so the arrows, Enter, Esc and typing still reach it. While run or coffee is going it hides too, like a shell busy with a command |
| `_includes/terminal.html:375` | five quick taps on the heading open the terminal; stop them being read as a double-tap zoom. Nothing visible changes. |
| `_includes/terminal.html:381` | touch screens: while the terminal is open the page behind it stays put. Drags anywhere but the output do nothing (pinch-zoom still works); the output keeps its own up-and-down scroll, since it is its own scroll container with touch-action: pan-y |
| `_includes/terminal.html:403` | the block cursor stays lit |
| `_includes/terminal.html:428` | ---- content, written in when the site builds ------------------------ |
| `_includes/terminal.html:435` | from _data/certifications.csv (LinkedIn's export, trimmed to three columns), newest first. Certs from the same month keep the file's later-first order |
| `_includes/terminal.html:448` | the help list, in order. A command in 'actions' but not here is hidden: it works, but help doesn't list it and Tab doesn't complete it. Hidden commands go in HIDDEN below instead, which the 'hidden' command lists. |
| `_includes/terminal.html:461` | the hidden list, in order, shown by 'hidden' (itself unlisted) |
| `_includes/terminal.html:487` | how the site is made; this used to be the /colophon/ page. Each entry is a heading with either a paragraph or label/value rows. |
| `_includes/terminal.html:512` | each note is treated as a folder under ~, named by its slug, so on a note the prompt reads ~/calruns-numbers $. Anywhere else (the home page, the 404 page) is ~ |
| `_includes/terminal.html:530` | the footer's terminal button; it starts hidden so it never shows without this script |
| `_includes/terminal.html:545` | the help or ls list while it has the arrow keys |
| `_includes/terminal.html:547` | the input at the last Tab, so a second Tab lists the matches |
| `_includes/terminal.html:551` | adds parts to an element: strings, or [text, true] for muted text |
| `_includes/terminal.html:563` | a row of output, at the end unless 'before' is given |
| `_includes/terminal.html:572` | a muted label and its value, lined up with the rows around it |
| `_includes/terminal.html:575` | the hint's help and the list rows keep focus in the input when clicked, so the list's keys keep working and a phone keyboard doesn't open or close |
| `_includes/terminal.html:590` | the first line on every open; help in it runs help as if typed |
| `_includes/terminal.html:597` | "did you mean tags?", with the guess as a button that runs it |
| `_includes/terminal.html:604` | edits between two words, where swapping two neighbouring letters ("tgas") counts as one |
| `_includes/terminal.html:620` | the name most like a mistyped word, or null when nothing is close: the start of exactly one name ("colo"), or one or two edits away (one for short words, where two would match almost anything) |
| `_includes/terminal.html:639` | every command a typo could have meant: the listed ones and the hidden ones |
| `_includes/terminal.html:653` | every tag, most used first; choosing one runs 'tags <tag>' |
| `_includes/terminal.html:664` | 'tags vibe coding' and 'tags vibe-coding' both work |
| `_includes/terminal.html:726` | newest first, as ls lists them |
| `_includes/terminal.html:731` | the page's own address, without any ?query or #section, and without the trailing slash (GitHub Pages sends /note on to /note/) |
| `_includes/terminal.html:738` | no clipboard access (an old browser, or permission refused): print it so it can be copied by hand |
| `_includes/terminal.html:747` | cd, cd ~, cd /, cd .. and cd ../ all go home; ./, ~/ and slashes around a note's name are dropped, so cd ~/calruns-numbers/ works too |
| `_includes/terminal.html:777` | other words people try for help; they show the same list |
| `_includes/terminal.html:787` | dark sets data-theme on <html>, which swaps the colour tokens; the head script in default.html reads the saved choice on the next page load flips the theme, then runs after(dark) as part of the same change. Crossfades where the browser can and motion is welcome; otherwise the switch is instant |
| `_includes/terminal.html:813` | storage blocked: the theme still changes, just for this page |
| `_includes/terminal.html:817` | for output taller than the panel: once it's printed, scroll back so reading starts at the command rather than landing on the last line |
| `_includes/terminal.html:828` | e.g. a click on an earlier help list mid-run |
| `_includes/terminal.html:845` | like cd in a shell: going where you already are does nothing |
| `_includes/terminal.html:852` | commands as help shows them: name, then what it does in muted; choosing one runs it as if it had been typed |
| `_includes/terminal.html:862` | notes as ls shows them: title, then the date in muted; choosing one opens it |
| `_includes/terminal.html:872` | tags are stored as slugs ("vibe-coding") and shown as words, like on a note |
| `_includes/terminal.html:875` | [tag, count] for every tag, most used first, then a to z |
| `_includes/terminal.html:882` | rows: one array of parts per row, in the shape fill() takes. choose(i) runs for Enter on the highlighted row or a click on any row. |
| `_includes/terminal.html:901` | show the whole list; pick(0) below then scrolls back up to the first row only when the list is taller than the panel |
| `_includes/terminal.html:905` | the list takes over: the prompt hides and the first row is highlighted, so the arrows, Tab and Enter clearly belong to the list |
| `_includes/terminal.html:939` | ---- times: shared by pace and run ------------------------------------ |
| `_includes/terminal.html:941` | "25:00" or "1:55:17" to seconds; NaN if it can't be read |
| `_includes/terminal.html:949` | seconds to "4:52" or "1:55:17" |
| `_includes/terminal.html:973` | Riegel: T2 = T1 × (D2 / D1)^1.06 |
| `_includes/terminal.html:975` | the distance that was given keeps its label in text colour |
| `_includes/terminal.html:983` | characters; fewer when the panel is narrow |
| `_includes/terminal.html:986` | whole seconds between 4:30 and 6:00 per km, so the totals always add up |
| `_includes/terminal.html:995` | as many bar characters as fit beside the widest distance, "5.00 km", so it stays on one line on a phone |
| `_includes/terminal.html:1037` | run and coffee each hold the terminal until they finish: the prompt hides and nothing can be typed, so two can't draw over each other |
| `_includes/terminal.html:1050` | ms per frame · rows of coffee, filled from the bottom |
| `_includes/terminal.html:1053` | after the cup is full; the steam sways every 2 |
| `_includes/terminal.html:1106` | fetched from OpenF1 when the site builds (_plugins/f1.rb), so running f1 makes no requests. null when OpenF1 couldn't be reached at the build |
| `_includes/terminal.html:1116` | the date sits on the right, over the times, as ls puts its dates |
| `_includes/terminal.html:1124` | the winner's race time in text colour, the others' gaps muted |
| `_includes/terminal.html:1143` | every open is a clean slate: no output, no history, just the hint. Done here rather than on close so the old output stays visible while the close animation plays. |
| `_includes/terminal.html:1156` | the closed styles have to be painted once before .is-open, or there is nothing to transition from |
| `_includes/terminal.html:1190` | phones: with the keyboard up, fill the visible space above it |
| `_includes/terminal.html:1221` | while run or coffee is going, typing does nothing (beforeinput catches phone keyboards too, which don't always send key events) |
| `_includes/terminal.html:1231` | Ctrl+C stops it, as in a real terminal; Esc still closes the panel |
| `_includes/terminal.html:1250` | shell shortcuts. Ctrl, not Cmd, as in a real terminal on a Mac too |
| `_includes/terminal.html:1269` | Ctrl+C abandons the line, unless there's a selection to copy |
| `_includes/terminal.html:1279` | otherwise up/down step through the commands typed since opening |
| `_includes/terminal.html:1293` | Tab, as in bash: one match is filled in; several fill in the part they share, and a second Tab lists them. It completes the listed commands (hidden ones stay hidden), note names after cd and tags after tags |
| `_includes/terminal.html:1337` | typing anything leaves the list, so the arrows go back to the history |
| `_includes/terminal.html:1343` | ---- the block cursor (computers only; see the CSS) ------------------ |
| `_includes/terminal.html:1347` | over the character the caret is before, or after the last one. Hidden while text is selected (the selection shows instead) and when the line doesn't have focus. The font is monospace, so every character is as wide as a 0 |
| `_includes/terminal.html:1368` | solid while it moves, blinking again once it settles |
| `_includes/terminal.html:1386` | in a list, the first Esc only leaves the list |
| `_includes/terminal.html:1401` | a click anywhere outside the panel closes it; the footer button is left out because it toggles on its own click |
| `_includes/terminal.html:1418` | phones: five taps on the page heading within two seconds |
| `_layouts/default.html:11` | the terminal's theme command saves "dark"; apply it before the stylesheet loads so a dark page never flashes white |
| `_layouts/default.html:84` | body is pinned with position:fixed while the lightbox is open, so the scroll offset has to be stashed and restored or the page jumps to the top. |
| `_layouts/default.html:91` | only true when the lightbox was opened with Enter/Space rather than a tap |
| `_layouts/default.html:94` | images are wrapped in a real button so they are reachable by Tab and activate on Enter/Space without any extra key handling |
| `_layouts/default.html:109` | keyboard activation of a button reports detail 0; a tap or click is >= 1 |
| `_layouts/default.html:129` | the close button gets focus on open; only show its ring for keyboard users |
| `_layouts/default.html:132` | the overlay transitions out of visibility:hidden, and a hidden element cannot take focus, so wait for the next frame before moving focus in |
| `_layouts/default.html:139` | set while a swiped-away image finishes flying off; cleared on reopen |
| `_layouts/default.html:160` | Only hand focus back when the lightbox was opened from the keyboard. Focus moved programmatically out of a :focus-visible element still counts as :focus-visible, so restoring it after a tap paints the focus ring and leaves a dark outline sitting around the image once the overlay is gone. |
| `_layouts/default.html:172` | where pinching starts to resist · what a double tap jumps to · max gap between the two taps · max px between them · past this a touch is a drag, not a tap · px of vertical drag that closes on release · px/ms flick that closes regardless |
| `_layouts/default.html:180` | A pan keeps gliding after the finger lifts. The curve's starting slope (0.5 / 0.25 = 2) means GLIDE_MS / 2 of travel begins at exactly the finger's speed, so letting go neither lurches nor stalls. |
| `_layouts/default.html:194` | "pan" \| "pinch" \| "dismiss" \| "none" \| null (undecided) |
| `_layouts/default.html:212` | how far a swipe-to-dismiss has got, 0–1; the CSS fades the backdrop |
| `_layouts/default.html:228` | clearing the inline styles hands the image back to the CSS, so the open/close animation still runs off .is-open |
| `_layouts/default.html:234` | the image's untransformed centre in viewport coordinates (the overlay is position:fixed at 0,0, so it is the offsetParent) |
| `_layouts/default.html:243` | the translate range that keeps the screen covered by the image, or pins it on any axis where the image is smaller than the screen |
| `_layouts/default.html:259` | past an edge, movement is damped the way native scroll views are, rather than stopping dead |
| `_layouts/default.html:268` | past the zoom limits, pinching meets resistance rather than a wall: never more than 1.5× over the ceiling, or half way under 1 |
| `_layouts/default.html:279` | change scale while keeping the point under (x, y) fixed on screen |
| `_layouts/default.html:295` | finger speed over the last ~100ms, in px/ms |
| `_layouts/default.html:300` | the finger stopped before lifting: nothing to glide on |
| `_layouts/default.html:306` | touching mid-animation picks the image up where it is on screen, not where the animation was heading |
| `_layouts/default.html:316` | bring scale and position back inside their limits, carrying on from any flick when 'glide' is set |
| `_layouts/default.html:362` | two fingers down is never a tap |
| `_layouts/default.html:367` | the point of the image under the fingers, relative to its centre |
| `_layouts/default.html:372` | decided once the finger moves past DRAG_SLOP |
| `_layouts/default.html:403` | scale follows the spread of the fingers and the image follows their midpoint, so a pinch can pan at the same time |
| `_layouts/default.html:429` | measure from here, so the image doesn't jump by the slop distance |
| `_layouts/default.html:457` | carry on the way it was thrown while the overlay fades out |
| `_layouts/default.html:480` | one finger lifted mid-pinch: settle any overshoot, then let the remaining finger pan if there is anything to pan |
| `_layouts/default.html:506` | a tap on the backdrop closes; a double tap on the image zooms |
| `_layouts/default.html:527` | listen on the whole overlay, not just the image, so a pinch or swipe that starts beside a short landscape image still lands |
| `_layouts/default.html:534` | the mouse wheel zooms around the pointer. A wheel notch is a big jump, so it eases; a trackpad pinch (which arrives as ctrl+wheel) or scroll sends a stream of small steps that are applied as they come. |
| `_layouts/default.html:540` | a drag or pinch is already in charge |
| `_layouts/default.html:543` | lines · pages |
| `_layouts/default.html:565` | otherwise a mouse drag picks up a ghost copy of the picture and the browser cancels the pan |
| `_layouts/default.html:569` | a zoomed image would otherwise be left hanging off-centre on rotate |
| `_layouts/default.html:588` | the close button is the only focusable thing in the dialog, so trapping Tab means simply keeping it there while the lightbox is open |
| `_layouts/default.html:600` | a note for anyone who opens the console |
| `_layouts/default.html:610` | a link icon after each section heading that links to it (kramdown gives them ids) |
| `_layouts/default.html:625` | a non-breaking space keeps the icon from wrapping onto a line of its own |
| `_layouts/post.html:7` | outside the header, so it can stay stuck for the whole note |
| `_plugins/f1.rb:1` | Fetches the last finished Formula 1 race's podium from OpenF1 while the site builds, so the terminal's f1 command can print it without visitors' browsers making any requests. It lands in site.data["f1"]; terminal.html writes it into the page.  The site rebuilds on every push and daily at 06:00, so the podium is at most a day old. If OpenF1 can't be reached, the build carries on and site.data["f1"] is nil, which f1 reports as "no results right now". |
| `_plugins/f1.rb:17` | 'jekyll serve' rebuilds on every change; reuse the result for an hour rather than asking OpenF1 again each time |
| `_plugins/f1.rb:31` | don't retry on every rebuild while it's down |
| `_plugins/f1.rb:35` | OpenF1's free tier allows about 3 requests a second, so these go one at a time, and a 429 (too many) waits a second and tries again, twice |
| `_plugins/f1.rb:51` | the races that have finished, newest first. Early in a season there may be fewer than two this year, so last year's are added then |
| `_plugins/f1.rb:68` | seconds to "4:52" or "1:23:58" |
| `_plugins/f1.rb:77` | the newest finished race can take a little while to get its results, so fall back to the one before it |
| `_plugins/f1.rb:97` | the winner's race time, then everyone else's gap to them |
| `assets/css/main.css:33` | the page background as rgb channels, for the lightbox's fading backdrop |
| `assets/css/main.css:39` | dark theme: set by the terminal's theme command, from the calruns app's dark palette. the inline script in the head applies it before first paint |
| `assets/css/main.css:76` | no grey flash on tap; press feedback is handled with :active below |
| `assets/css/main.css:78` | no font inflation when the phone rotates to landscape |
| `assets/css/main.css:82` | iPhone Safari draws the page under the status bar (time, wifi, battery). A fixed strip of the page background covers that band so text scrolls out of sight below it instead of behind the icons. Its height is the status bar's safe area, so it is 0 everywhere else; the terminal (900) and the image lightbox (1000) still sit above it |
| `assets/css/main.css:99` | taps fire immediately instead of waiting out a possible double-tap |
| `assets/css/main.css:105` | controls are not content: no long-press selection or callout |
| `assets/css/main.css:163` | no single word stranded on a heading's last line, and fewer one-word last lines in paragraphs; browsers without support simply ignore it |
| `assets/css/main.css:178` | the browser's blue would be the only colour on the site; inherit keeps each element's own text colour, so muted text does not jump when selected |
| `assets/css/main.css:189` | a drag that starts on a link selects text instead of dragging the link |
| `assets/css/main.css:221` | touch gets feedback the instant the finger lands |
| `assets/css/main.css:259` | the hairline is a shadow, so it takes no room at rest |
| `assets/css/main.css:338` | swiping a wide code block must not drag the page or trigger back-swipe |
| `assets/css/main.css:347` | keep text clear of the copy button |
| `assets/css/main.css:426` | nothing to hover on touch, so the button is always visible |
| `assets/css/main.css:432` | keep the 28px look, give it a 44px finger target |
| `assets/css/main.css:550` | numbers line up down a column |
| `assets/css/main.css:592` | icon-only grey squares: the footer's terminal and LinkedIn buttons, and the back button above a post's title |
| `assets/css/main.css:609` | the LinkedIn mark is a solid shape, so it rests a step lighter than the terminal's line icon to carry the same weight |
| `assets/css/main.css:649` | no line underneath: the footer's line comes next |
| `assets/css/main.css:700` | Heading links: a muted link icon after a section heading, shown on hover |
| `assets/css/main.css:745` | nothing to hover on touch; an invisible link would still catch taps at the end of a heading, so show it like the copy button |
| `assets/css/main.css:801` | the lightbox script handles every touch on the overlay itself |
| `assets/css/main.css:814` | --dismiss runs 0 to 1 as the image is swiped away |
| `assets/css/main.css:818` | while a finger is dragging, the backdrop tracks it with no lag |
| `assets/css/main.css:829` | dvh, not vh: the overlay must fit the area the browser chrome actually leaves |
| `assets/css/main.css:913` | focus lands here on open; a tap shouldn't leave a ring around the ×. Keyboard users still get one. |
| `assets/css/main.css:924` | iOS ignores overflow:hidden on body often enough to be a tell; pin it instead |
| `assets/css/main.css:981` | fits the screen at rest; detail comes from pinch or double-tap |
| `assets/css/main.css:993` | Crossfades: going from one page to another on the site, and the theme switch, fade the whole page from the old look to the new. The browser snapshots the page before and after, so no element needs its own transition. Browsers without view transitions just change at once |
| `assets/css/syntax.css:1` | code highlighting: GitHub's light colours, and GitHub's dark colours when the site is in its dark theme |
