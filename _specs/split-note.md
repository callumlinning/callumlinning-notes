# Split note

On a wide screen, a long note shows its back button, header and a list of
its sections in a column on the left that stays put, while the text scrolls
on the right. A long note is easier to find your way around when you can
see its sections and jump between them, and the title and description stay
in view all the way down. Short notes and phones keep the single column.

## Which notes

- A note is long when it has three or more `##` sections. Every note now
  has seven or more; a short note with fewer keeps the single column
  everywhere, because a contents list of one or two lines leaves the left
  column looking empty.
- The split starts at 960px wide. Narrower than that, including every
  phone, a long note looks like any other: back button, title,
  description, date and tags, then the text, with no contents list.

## Look

- **Left column** (280px), top to bottom: the back button, the title, the
  description, the date and tags on one row, the contents, then the
  footer's buttons (terminal, theme, LinkedIn), with no hairline of their
  own: the contents' last one already closes the list.
  Where the split gives way, the buttons go back below the text.
- The title is a step smaller than in the single column (1.875rem), so
  long titles still fit the narrower column.
- **Contents**: a lower-case "contents" label, set like the site's
  headings (`--heading`, weight 400), over a plain list of the
  sections, one per row between `--border` hairlines, in the site's
  hairline style. Rows are `--muted`; the section being read is `--text`
  and a touch heavier, and hover darkens a row on a computer.
- **Right column**: the text, the same width as a single-column note, 80px
  from the left column. Its first line starts level with the title: the
  tops of the letters line up, not the boxes, since the text's taller line
  spacing leaves more room above its letters. The note ends with its last
  paragraph, with no footer under it.
- The left column never moves if it fits the window. If it's taller (a
  note with many sections on a short laptop screen), it scrolls up with
  the page only until its foot, with the buttons, is in view, then stays
  there. It never gets a scrollbar of its own.
- The back bar doesn't stick or show its hairline in the split, since the
  whole column already stays put.
- The text keeps a gap at the top: as it scrolls, it fades out over a
  short stretch (24px) and is gone by the foot of the back button, rather
  than running to the window's edge or being cut off sharply. There's no
  line there, just page.

## The date

Every note's date is the month and year ("November 2026"), not the day,
in both layouts and in the home page's list. The terminal's `ls` and
`stats` keep the day, as a shell listing would.

## Following the reader

- Clicking a section in the contents scrolls smoothly down (or up) to it,
  landing its heading level with the title. With reduced motion turned on
  it jumps instead. The address changes to the section's, so Back returns,
  and Tab carries on from that heading.
- As the text scrolls, the section whose heading has reached that line is
  marked in the contents (`aria-current="true"`). The last sections can't
  scroll that far, so at the very bottom of the page the one picked from
  the contents is marked, or else the last.

## How it's built

- `_layouts/post.html` counts the note's sections by splitting the rendered
  content on kramdown's `<h2 id="`, and builds the contents from the same
  pieces, so the list always matches the headings with no plugin.
- The back button, header and contents sit in `.post-side`. Outside the
  split it is `display: contents`, so its children behave as if it weren't
  there and the back bar stays stuck for the whole note, as before.
- `main.css` widens `main` for a split note with
  `main:has(> .post--split)` and lays the article out as a two-column grid.
  The sizes are custom properties: `--side-column`, `--side-gap` and
  `--page-top` (the space above the back button) in `:root`, and
  `--title-drop` (from the back button's top to the title's) on the split
  note, which
  together place the text's first line and where a heading reached by its
  link lands.
- The footer is placed by `post.html` rather than `default.html`: in the
  side column for a long note, after the article otherwise. Below 960px
  the long note is a flex column and the footer is ordered after the
  text.
- The gap over the text is a sticky `::before` on `.post-content`, the
  page's background down to the back button's foot, then a gradient to
  transparent over `--strip-fade`, given back as negative margin so
  it takes no room.
- The column sticks at `--side-top`, `min(--page-top, 100vh -
  --side-height)`, and the strip over the text reaches the back button's
  foot from there. `post.js` keeps `--side-height` up to date on the
  article with a ResizeObserver.
- `assets/js/post.js` marks the current section on scroll and does the
  smooth scroll. It's only for the contents links: smooth scrolling for
  the whole page (`scroll-behavior` in CSS) would also animate the image
  viewer putting the page back where it was when it closes.

## Out of scope

Listing `###` subsections in the contents, moving the terminal to line up
with the text column (it stays centred in the window), a split layout on
the home page or the 404 page, and letting a note opt in or out by front
matter.

## Done when

- In a long note on a computer, the left column stays put while the text
  scrolls, and the text sits to its right (checks/browser/split).
- A column taller than the window keeps its buttons in view
  (checks/browser/split).
- The contents list every section in order and mark the one jumped to,
  the last one included (checks/browser/split).
- Picking a section scrolls smoothly to it rather than jumping
  (checks/browser/split).
- The first line of text lines up with the top of the title
  (checks/browser/split).
- A heading reached by its link lines up with the title in the split,
  and sits below the stuck bar in a single column (checks/browser/geometry).
- The footer's buttons sit under the contents (checks/browser/split).
- Scrolled text disappears just below the back button, and the
  image viewer still opens over that strip (checks/browser/split).
- On a phone, a long note is one column with no contents and the buttons
  below the text (checks/browser/split).
- A note with fewer than three sections keeps the single column (by hand).
- The split looks right in dark as well as light (by hand).
