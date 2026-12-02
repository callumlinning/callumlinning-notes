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

Opening paragraph. Keep this relatively short and introduce the idea behind the note.

## First section

Write normally using Markdown.

You can use **bold text**, *italics*, and [links](https://example.com).

## Code example

Use fenced code blocks and specify the language:

```python
def example():
    return "Hello"
```

Inline code works like `bundle exec jekyll serve`.

## Callout

<div class="callout">
  <strong>Worth noting</strong>
  <p>
    Use callouts sparingly for information that is genuinely worth drawing attention to.
  </p>
</div>

## Image

A normal image:

![Descriptive alt text](/assets/images/POST-SLUG/image.png)

Or use a figure when you need a caption:

<figure>
  <img
    src="/assets/images/POST-SLUG/image.png"
    alt="Descriptive alt text"
  >
  <figcaption>
    A short description of what the image shows.
  </figcaption>
</figure>

## Video

<div class="video">
  <iframe
    src="https://www.youtube.com/embed/VIDEO_ID"
    title="Video title"
    allowfullscreen>
  </iframe>
</div>

## App visual

<!--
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