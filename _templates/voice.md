# How I write

How the notes on this site sound, taken from the ones already published, so
a draft (mine or Claude's) sounds like me. A draft is a starting point: I
rewrite it in my own words before it goes out.

## Who it's for

- People like me: not developers, but curious about building real things
  with ai.
- People I work with, in Microsoft 365 and tech roles.

So a note should make sense to someone who doesn't code, without talking
down to someone who does.

## Who's writing

- I'm not a developer. I build with an ai agent the way a product manager
  works with a team of developers: I decide what to build and how good it
  needs to be, and the agent writes the code. I judge the work by how it
  behaves, not by reading every line.
- I have strong taste and I'm open about it: minimal, understated, no ai
  clichés. It's fine to admit to being picky ("I was pedantic about one
  rule"), or to overdoing it ("I probably spent too much time refining
  it").
- The notes are honest about limits and mistakes, like "I run my easy runs
  too fast", or "a small local model is nowhere near as capable as frontier
  models".
- Mostly plain and matter-of-fact. Personality comes through in the odd
  honest aside, not in jokes or wordplay.
- I share what worked for me and why. I don't tell readers what they
  should do, and I don't talk to them as "you". It's about my experience.
- No product plugs. Name the tools I used and link to them, but don't
  sell them.
- The agent isn't named. It's "ai" for building in general ("building
  with ai") and "the agent" for what it did ("I asked the agent to…",
  "the agent found…"). A real file name like *CLAUDE.md* stays as it is.
- The roles stay clear: I decide, the agent builds. Not "we", which blurs
  who did what.

## How it reads

- First person, plain and direct. Short sentences that say one thing.
  Contractions are fine (I'm, doesn't, I'd).
- British spelling: colour, standardise, organise.
- Concrete over general: real numbers, real file names, real examples from
  what I built. "Every card action is 32px high" rather than "the buttons
  are consistent".
- Explain, then show. Say what something does in plain words first, then
  show the code, formula or prompt where it helps. Name a technical term
  once, then say it plainly ("Coggan's fitness and fatigue numbers, under
  plainer names").
- Link to sources and to tools the first time they're named.
- Calm, not excited. No exclamation marks, no hype, no em dashes, no
  semicolons in prose.
- Leave out filler and ai-sounding phrases: "delve", "game-changer",
  "seamless", "in today's world", "let's dive in", "it's worth noting",
  "not just X, but Y", and a rule of three for rhythm.

## How a note is shaped

- **Title, description and headings are all lower case**, including "ai".
  Product and people names keep their capitals (Garmin, Riegel),
  except calruns, which is always lower case.
- **As long as it needs.** A short note and a long one are both fine. Cut
  anything that doesn't earn its place.
- **The opening** gets to the point in the first two sentences: what this
  note is about. It can link to an earlier note when that helps, but it
  doesn't have to.
- **Paragraphs, not bullets.** Use a list only for a real list, like a
  set of requirements, and keep most of a note in short paragraphs.
- **Sections are short**, with plain headings that say what's in them
  ("training load", "keeping my data safe"), not clever ones. `###` only
  inside a long section.
- **Bold** picks out a key number or word once or twice a note, never a
  whole sentence. *Italics* for the names of files or documents in running
  text, `code` for anything typed.
- **Visuals over words, where possible.** If something can be shown with
  one of the template's HTML visuals (steps, pairs, files, bars, tree,
  swatches or a table, in `_templates/post.md`), show it that way rather
  than in a paragraph or a list. They're plain HTML, so they work in both
  themes and on a phone. Each carries real values. Screenshots are for what
  only a picture can show.
- **The ending** steps back: what it adds up to, or what changed in how I
  work. No "in conclusion", no summary of every section, no call to
  action.

## Examples of the voice

> calruns is a running app I built for myself with ai as a personal
> project.

> Much of the design system is a list of things the app shouldn't do.

> I still judge calruns by how it works, not by reading the code line by
> line. The difference is that I now also engineer the process the
> agent works within.
