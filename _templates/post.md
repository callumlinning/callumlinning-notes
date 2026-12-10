---
# The file name sets the address: _posts/YYYY-MM-DD-SLUG.md is published at
# /SLUG/. Keep the slug short: 2 or 3 words that say what the note is about,
# not the whole title ("calruns-numbers", not "how-calruns-works-it-out").
# Leave out filler words (how, a, the, it, my, i); lowercase, hyphens, no dates.
# Never change a published slug without keeping the old address working:
# redirect_from: /old-slug/
layout: post
title: "Post title"
description: "A short description that appears beneath the title on the homepage."
date: YYYY-MM-DD
tags: [design, ai, vibe-coding]
# social_image: "/assets/images/POST-SLUG/image.png"  # optional; omit for no share preview
---

<!--
  How to use this template: copy it to _posts/YYYY-MM-DD-SLUG.md and replace
  the examples. Every kind of visual the site has is below, each with a note
  on when to use it. Notes in HTML comments like this one don't show on the
  site, but delete
  them along with the sections you don't use.

  The house style for visuals: plain and typographic. Hairlines, muted
  secondary text, a short caption instead of a title. No coloured accents,
  icons, cards or numbered circles. Everything must work in light and dark
  (try `theme` in the terminal).
-->

Opening paragraph. Keep this relatively short and introduce the idea behind the note.

## First section

<!-- Use it when: always. Short sections with plain headings; ## for
     sections, ### only inside a long one. Headings get a link icon. -->

Write normally using Markdown.

You can use **bold text**, *italics*, and [links](https://example.com).

## Code

<!-- Use it when: code, commands or config someone might copy or read
     closely. Name the language for highlighting. Not for prompts (below)
     or for one word, which is inline code. -->

```python
def example():
    return "Hello"
```

Inline code works like `bundle exec jekyll serve`.

## Prompt

<!-- Use it when: the words you gave an AI, so readers can see them and copy
     them. One prompt per block, word for word. It shows under a "Prompt"
     label with a copy button, exactly as typed: Markdown inside it isn't
     formatted. Styles: "Prompts" in main.css -->

```prompt
The prompt, word for word.

Blank lines between paragraphs are kept.
```

## Callout

<!-- Use it when: one thing the reader mustn't miss, like a warning or the
     one line to remember. At most one or two in a note; if everything is
     called out, nothing is. -->

<div class="callout">
  <strong>Worth noting</strong>
  <p>
    Use callouts sparingly for information that is genuinely worth drawing attention to.
  </p>
</div>

## Table

<!-- Use it when: a few things compared on the same few points, where the
     reader reads across rows and down columns. Real values only. More than
     about four columns won't fit a phone; use a figure instead. -->

| Option | Reads as | Copy button |
| --- | --- | --- |
| Code block | code | yes |
| Box with a label | a prompt | yes |
| Hairlines | part of the note | yes |

## Figures

<!--
  Diagrams made of text, styled by main.css (.fig). Each is a div with
  role="figure" and an aria-label that says what it shows, in words, with
  its numbers. Add a caption (.cap) instead of a title when it needs one.
-->

### Steps

<!-- Use it when: a process in order, like a workflow or a loop. A number,
     the step, and a muted line on what happens in it. -->

<div class="fig steps" role="figure" aria-label="The three steps: write it, check it, publish it">
  <div class="row"><span class="n">1</span><span>write it <small>one Markdown file per note</small></span></div>
  <div class="row"><span class="n">2</span><span>check it <small>run the checks and read it in both themes</small></span></div>
  <div class="row"><span class="n">3</span><span>publish it <small>push to main, and it's live a minute later</small></span></div>
</div>

### Pairs

<!-- Use it when: a list of things and what each one is or does, like the
     parts of a prompt or the fields in a form. The name on the left, its
     explanation beside it (under it on a phone). -->

<div class="fig pairs" role="figure" aria-label="What each part of a note is for: the title, the description and the tags">
  <div class="row"><span>title</span><span class="side">what the note is about, in a few words</span></div>
  <div class="row"><span>description</span><span class="side">one sentence, shown under the title on the home page</span></div>
  <div class="row"><span>tags</span><span class="side">two or three, which the terminal's tags command lists</span></div>
</div>

### Files

<!-- Use it when: a numbered set of things, each with a name and when it's
     used, like a set of files or documents. -->

<div class="fig files" role="figure" aria-label="The files and when each is read">
  <div class="row"><span class="n">01</span><span>start here</span><span class="side">always read first</span></div>
  <div class="row"><span class="n">02</span><span>decisions</span><span class="side">before changing scope</span></div>
  <div class="row"><span class="n">03</span><span>design system</span><span class="side">any change to how it looks</span></div>
</div>

### Bars

<!-- Use it when: comparing the size of a few numbers, where the gap between
     them is the point. Each bar's width is its value as a percentage of the
     largest. Give one bar the class "on" to pick it out. The values go in
     the aria-label too. -->

<div class="fig bars" role="figure" aria-label="Words in each note: the first 1,200, the second 2,400, this one 600">
  <div class="row"><span>the first note</span><span class="side">1,200</span><div class="bar"><i style="width:50%"></i></div></div>
  <div class="row"><span>the second note</span><span class="side">2,400</span><div class="bar"><i style="width:100%"></i></div></div>
  <div class="row"><span>this note</span><span class="side">600</span><div class="bar on"><i style="width:25%"></i></div></div>
  <div class="cap">A short caption: what the numbers are, and where they come from.</div>
</div>

### Tree

<!-- Use it when: parts inside parts, like an app's architecture or a
     folder. Each level is a .sub inside the one above. The small grey label
     on the right (.pill) is optional: what a part is built with. -->

<div class="fig tree" role="figure" aria-label="The site's parts: the pages, which contain the notes and the terminal">
  <div class="line"><b>pages</b><span class="d">plain HTML, built by Jekyll</span></div>
  <div class="sub">
    <div class="line"><b>notes</b><span class="pill">Markdown</span><span class="d">one file each</span></div>
    <div class="line"><b>terminal</b><span class="pill">JavaScript</span><span class="d">one file per command</span></div>
  </div>
</div>

### Shapes

<!-- Use it when: a before and after whose point is its shape, like a
     tangle against a tidy layout. Plain boxes and lines only, no labels
     inside the drawing: say what each side is in the line under it. Class
     "link" for a connecting line, "unused" for a dashed box. -->

<div class="fig shapes" role="figure" aria-label="Before: a few boxes joined by lines that cross. After: the same boxes in a row, each joined once to a line under them">
  <div>
    <svg viewBox="0 0 200 100" aria-hidden="true">
      <g class="link">
        <line x1="40" y1="30" x2="150" y2="75"/>
        <line x1="140" y1="25" x2="60" y2="75"/>
      </g>
      <rect x="20" y="15" width="40" height="25" rx="2"/>
      <rect x="120" y="12" width="44" height="26" rx="2"/>
      <rect x="40" y="62" width="40" height="25" rx="2"/>
      <rect class="unused" x="130" y="62" width="40" height="25" rx="2"/>
    </svg>
    <small>before: what's wrong with it</small>
  </div>
  <div>
    <svg viewBox="0 0 200 100" aria-hidden="true">
      <g class="link">
        <line x1="20" y1="80" x2="180" y2="80"/>
        <line x1="45" y1="50" x2="45" y2="80"/>
        <line x1="100" y1="50" x2="100" y2="80"/>
        <line x1="155" y1="50" x2="155" y2="80"/>
      </g>
      <rect x="25" y="20" width="40" height="30" rx="2"/>
      <rect x="80" y="20" width="40" height="30" rx="2"/>
      <rect x="135" y="20" width="40" height="30" rx="2"/>
    </svg>
    <small>after: what changed</small>
  </div>
</div>

### Flow

<!-- Use it when: something moves through a system, like a question
     through an app, and a before and after shows what changed. One .lane
     per version, top to bottom. A .split step fans out to one box per
     path: set --n to how many. Mark the new part with .on. -->

<div class="fig flow" role="figure" aria-label="Before: a note goes straight to the site. After: a note goes through a check, then to the site or back to me">
  <div class="lane">
    <span class="name">before</span>
    <div class="step"><span class="box">note</span></div>
    <div class="step"><span class="box">site</span></div>
  </div>
  <div class="lane">
    <span class="name">after</span>
    <div class="step"><span class="box">note</span></div>
    <div class="step"><span class="box on">check <small>npm run check</small></span></div>
    <div class="step split" style="--n:2"><span class="box">site <small>it passes</small></span><span class="box">me <small>it fails</small></span></div>
  </div>
</div>

### Line

<!-- Use it when: a few values change over time, like runs or weeks. One
     small chart per measure, side by side, never two scales on one chart.
     Give each point --x and --y in percent of the plot (0 is the top), and
     the polyline the same numbers. Label every point if there are only a
     few, and say in the caption when a chart doesn't start at zero. -->

<div class="fig line" role="figure" aria-label="Words per note over three notes: 1,200, then 2,400, then 600">
  <div>
    <span>words per note <small>the last three notes</small></span>
    <div class="plot">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="16.7,52 50,4 83.3,76"/></svg>
      <span class="pt" style="--x:16.7;--y:52"><b>1,200</b></span>
      <span class="pt" style="--x:50;--y:4"><b>2,400</b></span>
      <span class="pt on" style="--x:83.3;--y:76"><b>600</b></span>
    </div>
    <div class="x" style="--n:3"><span>first</span><span>second</span><span>this one</span></div>
  </div>
</div>

### Trace

<!-- Use it when: one real example is worth reading in full, like a
     question an app answered, shown as a record of what happened to it.
     Leave out any part it doesn't need. Mark the option it chose with .on. -->

<div class="fig trace" role="figure" aria-label="One example: it chose the first option, 80% sure, and the answer took 1.2 seconds">
  <span class="meta">an id or where it's from</span>
  <p class="q">The example itself</p>
  <span class="label">the options</span>
  <div class="probs">
    <div class="row on"><span>first</span><div class="bar"><i style="width:80%"></i></div><span class="side">80%</span></div>
    <div class="row"><span>second</span><div class="bar"><i style="width:20%"></i></div><span class="side">20%</span></div>
  </div>
  <span class="label">what happened</span>
  <dl class="kv">
    <div><dt>chose</dt><dd>first</dd></div>
    <div><dt>time</dt><dd>1.2 s</dd></div>
  </dl>
  <p class="note">A short note on how it went.</p>
  <span class="label">answer given</span>
  <div class="answer"><p>The answer it got.</p></div>
</div>

### Swatches

<!-- Use it when: showing colours, like a palette or a design system. The
     chip's colour is inline on purpose: it shows the same value in both
     themes. Name each colour and give its value. -->

<div class="fig swatches" role="figure" aria-label="The site's light colours: background #fafafa, text #333333, muted #6f6f6f, lines #e8e8e8">
  <div class="sw"><div class="chip" style="background:#fafafa"></div><span>background <small>#fafafa</small></span></div>
  <div class="sw"><div class="chip" style="background:#333333"></div><span>text <small>#333333</small></span></div>
  <div class="sw"><div class="chip" style="background:#6f6f6f"></div><span>muted <small>#6f6f6f</small></span></div>
  <div class="sw"><div class="chip" style="background:#e8e8e8"></div><span>lines <small>#e8e8e8</small></span></div>
</div>

## Image

<!-- Use it when: a screenshot or photo shows something words and figures
     can't. Images open full screen when tapped. Alt text says what the
     image shows; use a figure when it needs a caption. -->

A normal image:

![Descriptive alt text](/assets/images/POST-SLUG/image.webp)

Or use a figure when you need a caption:

<!-- Save images as WebP, about a third the size of PNG for a
     screenshot. Give a figure's image its width and height in pixels, so
     the text below doesn't jump when it loads. Keep a PNG only for
     social_image, which some sites can't show as WebP. -->

<figure>
  <img
    src="/assets/images/POST-SLUG/image.webp"
    alt="Descriptive alt text"
    width="1600"
    height="900"
  >
  <figcaption>
    A short description of what the image shows.
  </figcaption>
</figure>

## Video

<!-- Use it when: something moves and the movement is the point, like an
     animation or a walkthrough. It loads from YouTube, so it's the one
     thing on a note that isn't from this site: use it sparingly. -->

<div class="video">
  <iframe
    src="https://www.youtube.com/embed/VIDEO_ID"
    title="Video title"
    allowfullscreen>
  </iframe>
</div>

## App visual

<!--
  Use it when: the note is about an app you built and a screen says it
  better than words (a card, a chart, a settings panel). It's a coded copy,
  not a screenshot: sharper, smaller, and it follows the site's theme.
  Keep it lean: a few entries, no buttons that do nothing.

  A coded copy of an app screen (like the calruns cards) must work in the
  site's light and dark themes:
  - declare every colour as a custom property on the figure's class, using
    the app's light tokens
  - add a [data-theme="dark"] block that gives each property the app's own
    dark value (from the app's tokens.css), never a guess
  - no hex colours anywhere else: not in other rules, not in inline style=""
  - the only exception is a colour swatch, which shows a fixed value on purpose
  - check it with `theme` in the terminal before publishing
  Plain diagrams don't need this: they use the site's own tokens
  (var(--text), var(--muted), var(--border)), which already switch.
-->

<style>
.appfig{--ground:#f5f3ee;--surface:#ffffff;--border:#dbd6cc;--text:#1c1b19;--muted:#66615a;margin:32px 0}
[data-theme="dark"] .appfig{--ground:#0b0b0c;--surface:#17171a;--border:#2a2a2e;--text:#f2efea;--muted:#a09c94}
.appfig .frame{padding:24px;background:var(--ground);border:1px solid var(--border);border-radius:20px}
.appfig .card{padding:28px;background:var(--surface);color:var(--text);border-radius:20px}
.appfig .label{font-size:12px;color:var(--muted)}
@media (max-width:640px){.appfig .frame{padding:12px}.appfig .card{padding:20px 16px}}
</style>

<figure class="appfig" role="figure" aria-label="Describe what the screen shows, with its numbers">
  <div class="frame">
    <div class="card">
      <div class="label">Card label</div>
      <div>Card content</div>
    </div>
  </div>
  <figcaption>A short description of what the screen shows.</figcaption>
</figure>

## Final section

Finish the note naturally. You don't need a formal conclusion for every post.
