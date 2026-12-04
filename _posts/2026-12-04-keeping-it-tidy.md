---
layout: post
title: "how i keep an ai-built codebase tidy"
description: "specs, checks and a codebase that sets Claude up to do good work"
date: 2026-12-04
tags: [ai, vibe-coding]
---
This is about how I keep the code behind this site in good shape, when I don't write it myself. I'm not a developer. I work with Claude more like a product manager with a developer. I decide what to build, and Claude writes the code.

That split works well for getting things built. What it doesn't give me is a way to know the code is right, or that it'll still be easy to change in a few months. That became my job, and this note is about how I do that.

## the problem with not reading the code

When I first started building with Claude, it felt easy. I'd describe what I wanted, and a few minutes later it worked. I was making personal software and small utilities, things only I would use, so I judged them by whether they did the job. I never looked at the code behind them.

That held up for a while. Then changes started taking longer, and fixing one thing would break another. When I did start looking, the reasons were small. A workaround for a problem that had since been fixed. Something marked "for now" that nobody had come back to. None of it mattered on its own, but after a few weeks it had added up.

Over time I understood that how the code is organised matters as much as what it does. A developer would spot most of this in review, but I don't read every line.

## learning what good looks like

Knowing that structure mattered didn't tell me what good structure was. I could tell when an app had become hard to change, but not why, or what it should look like instead. Without that, the best I could ask Claude for was "tidy this up".

So I started learning it, the way a product manager learns enough about engineering to ask the right questions. I'd ask Claude why the code was laid out the way it was, what a developer would change, and what that change would make easier. I didn't need to be able to write it. I needed to recognise bad patterns, and what good looks like: small files that each do one thing, a written reason for anything unusual, and a way to prove a change hasn't broken something.

<div class="fig shapes" role="figure" aria-label="Two codebases drawn as boxes and lines. Tangled: parts of different sizes, joined by lines that cross each other, one of them no longer used. Tidy: six parts the same size in two rows, each joined once to a single line between them">
  <div>
    <svg viewBox="0 0 200 140" aria-hidden="true">
      <g class="link">
        <line x1="44" y1="33" x2="112" y2="85"/>
        <line x1="128" y1="31" x2="55" y2="72"/>
        <line x1="128" y1="31" x2="58" y2="110"/>
        <line x1="55" y1="72" x2="153" y2="113"/>
        <line x1="112" y1="85" x2="165" y2="73"/>
        <line x1="44" y1="33" x2="153" y2="113"/>
        <line x1="58" y1="110" x2="112" y2="85"/>
        <line x1="55" y1="72" x2="165" y2="73"/>
      </g>
      <rect x="24" y="22" width="40" height="22" rx="2"/>
      <rect x="100" y="18" width="56" height="26" rx="2"/>
      <rect x="30" y="62" width="50" height="20" rx="2"/>
      <rect x="92" y="72" width="40" height="26" rx="2"/>
      <rect x="40" y="100" width="36" height="20" rx="2"/>
      <rect x="130" y="104" width="46" height="18" rx="2"/>
      <rect class="unused" x="150" y="58" width="30" height="30" rx="2"/>
    </svg>
    <small>one large file, parts reaching into each other, some unused</small>
  </div>
  <div>
    <svg viewBox="0 0 200 140" aria-hidden="true">
      <g class="link">
        <line x1="24" y1="70" x2="176" y2="70"/>
        <line x1="42" y1="50" x2="42" y2="90"/>
        <line x1="100" y1="50" x2="100" y2="90"/>
        <line x1="158" y1="50" x2="158" y2="90"/>
      </g>
      <rect x="24" y="20" width="36" height="30" rx="2"/>
      <rect x="82" y="20" width="36" height="30" rx="2"/>
      <rect x="140" y="20" width="36" height="30" rx="2"/>
      <rect x="24" y="90" width="36" height="30" rx="2"/>
      <rect x="82" y="90" width="36" height="30" rx="2"/>
      <rect x="140" y="90" width="36" height="30" rx="2"/>
    </svg>
    <small>small files that each do one thing, joined in one place</small>
  </div>
</div>

Once I knew what I was aiming for, I could ask for it. The first thing I learned was that Claude wouldn't aim for it by itself.

## the codebase is the agent's workplace

Claude is good at the task in front of it. Ask for a feature and it builds the feature. What it doesn't do is plan for the codebase a few months from now. It won't ask whether a new file fits the ones around it, or remove code it no longer uses, unless it's asked to. Each session starts fresh, and the code it finds is all it has to go on.

That's why I stepped in. Claude learns how to work on a project by reading it. Dead code is a pattern waiting to be copied. A comment that explains **why** a workaround exists stops Claude from "fixing" something deliberate. A clear pattern, repeated, means new work follows it without being asked. A messy codebase doesn't stay as it is. It gets messier with every change.

So I started looking after the codebase like a workplace for the agent. I wrote down how the code should be written, had Claude tidy up what was already there, and added checks so the rules don't rely on anyone remembering them. The better the workplace, the better the work that comes out of it.

## the working agreement

The comments were where mess built up fastest. Some repeated the line below. Some explained a workaround but not what it guarded against. Others promised a fix "for now" that never came. Claude reads comments as much as code, so each one taught it what was normal here.

The rules live in `CLAUDE.md`, a file Claude reads at the start of every session. Most of them are about comments:

```prompt
- Say why, not what. If a selector, name or line of code already says it, leave the comment out.
- No sums in comments. If a number is worked out from others, write the sum where it's used, not in a comment.
- A workaround names its check. A comment explaining a workaround ends with the check that guards it. If there's no check, add one or fix the cause instead.
- Nothing put off without a pointer. "For now", "later" and "TODO" must point to a spec or an issue.
```

A rule written down isn't a rule followed, so the last one isn't left to Claude's memory. A check fails the deploy if it finds a "for now" with nothing to point to.

## the tickets

Rules cover how the code is written, not what each part should do. That used to live only in the conversation where I asked for it, and the next session started without it. Claude could change a part without knowing what I'd decided about it weeks before.

So the bigger parts of the site, like the terminal and the dark theme, now each have a spec. A spec is close to a ticket: what the part is, how it behaves, how it's built, what it deliberately doesn't do, and a list called *done when*.

The *done when* list works like acceptance criteria. Each line is one promise, and ends with how it's known to be true:

<div class="fig pairs" role="figure" aria-label="Two lines from the terminal's done when list: one proved by a check, one checked by hand">
  <div class="row"><span>proved by a check</span><span class="side">a list's highlighted rows fit inside the output, which never scrolls sideways (checks/browser/bleed)</span></div>
  <div class="row"><span>checked by hand</span><span class="side">five taps on the name open it on an iPhone and an Android phone (by hand)</span></div>
</div>

The lines marked *by hand* are the useful ones. They show exactly which promises nothing is guarding, and each one is a candidate for a check.

## built to change

Left to itself, Claude adds to what's there. The site has a small terminal with 19 commands, and it grew one command at a time into one large file. Every change meant reading the whole thing.

Some of the most useful changes didn't add anything. They made the next change smaller. Now each command is its own file, holding everything it needs. Adding a command means copying a small one and adding a line. Removing one means deleting its file and its line. There's very little for Claude to get wrong, because there's very little to touch.

I also had Claude find code nothing used any more, and remove it. Less code means less for Claude to read, and nothing stale for it to copy.

## checks that don't depend on luck

Rules shape what Claude writes, but they don't prove it's right. At first, checking the work meant Claude checking its own. It would make a change, look at the page, and tell me it worked. When it didn't, I found out on my phone, days later. The agent that wrote the code can miss the same thing twice.

So I moved checking out of the conversation and into code that runs the same way every time. One command, `npm run check`, runs two kinds of check. The deploy runs it first, and if anything fails, nothing is published.

<div class="fig pairs" role="figure" aria-label="The two kinds of check: static checks that read the code, and browser checks that use the built site">
  <div class="row"><span>static checks</span><span class="side">read the code without running it, like a spell checker for the rules in CLAUDE.md. Four of them: no "for now" without a pointer, no timer guessing how long an animation takes, theme colours that match, and every spec in the right shape</span></div>
  <div class="row"><span>browser checks</span><span class="side">build the site and use it in a real browser with <a href="https://playwright.dev">Playwright</a>, on a computer-sized and a phone-sized screen. Nine of them, for things like scrolling, dragging and closing the terminal</span></div>
</div>

The difference is what a pass means. Claude saying "it works" is its view of one moment. A check passing means a specific promise held, and it gives the same answer every run. If a check passed on one run and failed the next, I'd stop trusting it. Three things keep them steady:

<div class="fig pairs" role="figure" aria-label="What keeps the checks the same every run: no outside data, no timing luck, and a check for every workaround">
  <div class="row"><span>no outside data</span><span class="side">the terminal's f1 command shows the latest Formula 1 podium, fetched when the site builds. The checks use a saved copy, so a race weekend can't break a deploy</span></div>
  <div class="row"><span>no timing luck</span><span class="side">animations are switched off in the checks, and one check makes sure no code waits a fixed time for an animation to finish</span></div>
  <div class="row"><span>a check for every workaround</span><span class="side">if something in the code only exists to get around a browser quirk, a check proves the quirk is still handled</span></div>
</div>

## breaking things on purpose

A check that never fails could be checking nothing. Claude writes the checks as well as the code, so the same misunderstanding can end up in both. So when I add one, Claude breaks the thing it guards on purpose, confirms the check fails, then puts it back.

A recent bug on my phone shows how this works. With the keyboard up, dragging inside the terminal moved the page behind it. I sent Claude a screen recording. It found two causes: iOS ignores the usual way of locking the page once the keyboard is open, and an invisible tap area around a button made the terminal's output scrollable by **8 pixels**, so even a short drag slipped through.

Claude fixed both and added a check for drags. With the fix taken out, the check failed. With it back in, it passed. That check now runs before every deploy, so the bug can't quietly come back.

The same idea works for bigger changes. When Claude split the terminal into one file per command, it saved the output of every command before and after, and compared them. When it changed spacing, it compared screenshots pixel by pixel. In each case the proof is something I can run again, not Claude's word that it's done.

## what it adds up to

None of this changed how the site looks. The terminal is easier to change, and pages are between a tenth and a quarter of their old size, because the terminal's code is now a file the browser keeps instead of part of every page. And I can ask for a change and know whether it worked without reading the code.

Some things are still checked by hand, like how it behaves on a real iPhone, or in Safari and Firefox. The specs say which, so I know where to look.

Building with Claude is still as easy as when I started. I still judge the site by how it works. The difference is that I now spend as much time on the place Claude works in as on what it builds there.
