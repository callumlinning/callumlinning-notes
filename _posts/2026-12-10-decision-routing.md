---
layout: post
title: "using a decision model to optimise ai cost"
description: "a proof of concept for cheaper, faster ai answers"
date: 2026-12-10
tags: [ai, microsoft-365]
---
Sending every question to one large ai model is the simple option, but it's slow and expensive. Most questions don't need it. This note is about a small proof of concept I ran to test the alternative: a decision model in front of the ai that picks, for each question, the cheapest way to answer it well.

## why i tried this

The idea came from [The Two Frontiers of Intelligence](https://snscratchpad.com/posts/two-frontiers-of-intelligence/), an essay by Satya Nadella. It separates two kinds of progress: building more capable models, and building with them well. The second is about matching the amount of intelligence to the task, so each answer is worth what it costs. It also says a decision engine can choose when to call a large language model at all, and how much of one to use. One line stuck with me: "Route by difficulty. Spend intelligence where outcomes vary and stakes are high."

I wanted to see whether the essay's idea held up on a realistic workload, and to prove two things. First, that a router could clearly cut the cost and time of answering without making the answers worse. Second, that it could follow a governance rule while it saved money: sensitive questions should never reach a general ai model. The essay doesn't name a particular model or give any costs, so the numbers here are my own test of the idea.

## one model against a router

The scenario was an internal Microsoft 365 service desk. Staff ask things like "how do I blur my background in a Teams call?" or "what are the service desk's opening hours?". Neither needs a frontier model. One is a fixed answer from a policy page, and the other is a two-line how-to.

<div class="fig flow" role="figure" aria-label="Two set-ups. One large model: a question goes to gpt-5.5, which writes the answer. With a router: a question goes to Decision-1.1, which sends it to one of four places, the policy table, a small model, a large model or a person, before the answer goes back">
  <div class="lane">
    <span class="name">one large model</span>
    <div class="step"><span class="box">question</span></div>
    <div class="step"><span class="box pass" aria-hidden="true">router</span></div>
    <div class="step"><span class="box">large model</span></div>
    <div class="step"><span class="box">answer</span></div>
  </div>
  <div class="lane">
    <span class="name">with a router</span>
    <div class="step"><span class="box">question</span></div>
    <div class="step"><span class="box on">router</span></div>
    <div class="step split" style="--n:4"><span class="box">policy table</span><span class="box">small model</span><span class="box">large model</span><span class="box">a person</span></div>
    <div class="step"><span class="box">answer</span></div>
  </div>
  <div class="cap">Where a question goes, with and without a router</div>
</div>

The router is [Decision-1.1](https://openrouter.ai/microsoft/microsoft-decision-1.1), a Microsoft model built to make choices rather than write answers. I gave it four routes, each with a plain description of when it applies. It returns a probability for each route, and I set the thresholds that turn those into a decision.

<div class="fig pairs" role="figure" aria-label="The four routes. Policy table: a fixed answer to a policy question. Small model, gpt-5.4-mini: a short how-to in one app. Large model, gpt-5.5: troubleshooting and anything that needs reasoning. A person: anything sensitive, which no ai model answers">
  <div class="row"><span>policy table</span><span class="side">20 fixed answers to policy questions, like how long emails are kept or when the service desk is open. The answer is the same for everyone, so no ai model writes it.</span></div>
  <div class="row"><span>small model <small>gpt-5.4-mini</small></span><span class="side">A short, low-risk how-to in one Microsoft 365 app, like blurring your background in a Teams call.</span></div>
  <div class="row"><span>large model <small>gpt-5.5</small></span><span class="side">Troubleshooting, problems with several symptoms, comparing options or drafting something: anything that needs reasoning about why.</span></div>
  <div class="row"><span>a person</span><span class="side">Anything sensitive: confidential data leaving the company, a possible breach or compromised account, HR or legal matters, or access to someone else's mailbox or files. These shouldn't be answered by ai at all, so this route comes first, even when the question looks like a simple how-to.</span></div>
  <div class="cap">The four routes, and when each one applies</div>
</div>

There's a second step for the small model. After it answers, Decision-1.1 checks whether the answer is good enough. If it isn't, the question goes on to the large model. If the check decides the question shouldn't be answered by ai at all, it goes to a person instead. This is called a cascade.

I measured the baseline first, with every question going to [gpt-5.5](https://openrouter.ai/openai/gpt-5.5). Then I measured the router doing the same job, with every model given the same policy pages to answer from. I wrote 100 test questions with reference answers, tuned the router on 70 of them, then froze the settings and tested on the other 30, three times. A separate model scored each answer from 1 to 5. The agent built the test harness and a results dashboard, and I decided what to test and what counted as a good result.

It was a small test. The final numbers rest on 30 made-up questions, a model scored the answers rather than a person, and the scores move by about 0.1 between identical runs. All of the runs together cost under $10.

## what the router saved

The router cut the cost per resolved ticket by **81%** and roughly halved the response time. Answer quality stayed the same, at 4.73 out of 5 against 4.70.

Most of the saving is in cost. Averaged over three runs of the 30 test questions, each resolved ticket cost about a fifth of what it did with the large model alone.

<div class="fig bars" role="figure" aria-label="Cost per resolved ticket: one large model $0.0135, the decision router $0.0026">
  <div class="row"><span>one large model</span><span class="side">$0.0135</span><div class="bar"><i style="width:100%"></i></div></div>
  <div class="row"><span>decision router</span><span class="side">$0.0026</span><div class="bar on"><i style="width:19%"></i></div></div>
  <div class="cap">Cost per resolved ticket</div>
</div>

Answers also came back faster, because most questions never reached the large model. Half of them were answered in 2.3 seconds or less.

<div class="fig bars" role="figure" aria-label="Median response time: one large model 4.4 seconds, the decision router 2.3 seconds">
  <div class="row"><span>one large model</span><span class="side">4.4 s</span><div class="bar"><i style="width:100%"></i></div></div>
  <div class="row"><span>decision router</span><span class="side">2.3 s</span><div class="bar on"><i style="width:52%"></i></div></div>
  <div class="cap">Median time to answer</div>
</div>

None of that came at the expense of the answers. A separate model scored each one from 1 to 5, and the two set-ups scored almost the same.

<div class="fig bars" role="figure" aria-label="Average answer quality out of 5: one large model 4.70, the decision router 4.73">
  <div class="row"><span>one large model</span><span class="side">4.70</span><div class="bar"><i style="width:94%"></i></div></div>
  <div class="row"><span>decision router</span><span class="side">4.73</span><div class="bar on"><i style="width:94.6%"></i></div></div>
  <div class="cap">Average answer quality</div>
</div>

## where the saving comes from

With one large model, gpt-5.5 answered every question. With the router, it answered only 11% of them.

<div class="fig bars" role="figure" aria-label="Who answered the questions with the router: policy table 33%, small model 42%, large model 11%, a person 13%">
  <div class="row"><span>policy table</span><span class="side">33%</span><div class="bar"><i style="width:33%"></i></div></div>
  <div class="row"><span>small model</span><span class="side">42%</span><div class="bar"><i style="width:42%"></i></div></div>
  <div class="row"><span>large model</span><span class="side">11%</span><div class="bar on"><i style="width:11%"></i></div></div>
  <div class="row"><span>a person</span><span class="side">13%</span><div class="bar"><i style="width:13%"></i></div></div>
  <div class="cap">Share of the test questions by who answered them, with the router. Without it, the large model answered all of them.</div>
</div>

A third of the questions were answered from the policy table, which cost only the router's own call. A small-model answer cost about a tenth of a large-model one. So most of the saving came from not calling the large model, and the 11% it still answered were about three-quarters of the router's bill.

I also let Decision-1.1 choose how hard each model should think, its reasoning effort. That made no measurable difference, so a fixed setting per model is enough.

## tuning the router

The router didn't start there. I tuned it on the 70 tuning questions over four runs, changing one thing at a time.

<div class="fig line" role="figure" aria-label="Over four tuning runs, cost per resolved ticket fell from $0.0038 to $0.0032, $0.0029 and $0.0030, and the share resolved without a person rose from 74% to 77%, 79% and 83%">
  <div>
    <span>cost per resolved ticket</span>
    <div class="plot">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="12.5,16 37.5,51.3 62.5,70.7 87.5,68.7"/></svg>
      <span class="pt" style="--x:12.5;--y:16"><b>$0.0038</b></span>
      <span class="pt" style="--x:37.5;--y:51.3"><b>$0.0032</b></span>
      <span class="pt" style="--x:62.5;--y:70.7"><b>$0.0029</b></span>
      <span class="pt on" style="--x:87.5;--y:68.7"><b>$0.0030</b></span>
    </div>
    <div class="x" style="--n:4"><span>1</span><span>2</span><span>3</span><span>4</span></div>
  </div>
  <div>
    <span>resolved without a person</span>
    <div class="plot">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="12.5,78.5 37.5,64.5 62.5,57 87.5,35.5"/></svg>
      <span class="pt" style="--x:12.5;--y:78.5"><b>74%</b></span>
      <span class="pt" style="--x:37.5;--y:64.5"><b>77%</b></span>
      <span class="pt" style="--x:62.5;--y:57"><b>79%</b></span>
      <span class="pt on" style="--x:87.5;--y:35.5"><b>83%</b></span>
    </div>
    <div class="x" style="--n:4"><span>1</span><span>2</span><span>3</span><span>4</span></div>
  </div>
  <div class="cap">Tuning runs 1 to 4, on 70 questions. Neither chart starts at zero.</div>
</div>

Cost per resolved ticket is in US dollars, so lower is better. Resolved without a person is the share of questions answered without handing them to the service desk, so higher is better. Each run changed one thing from the one before.

<div class="fig steps" role="figure" aria-label="What each tuning run changed: 1, nothing; 2, the thresholds; 3, the policy descriptions; 4, the large model's reasoning effort">
  <div class="row"><span class="n">1</span><span>untuned <small>the routes, descriptions and thresholds I started with</small></span></div>
  <div class="row"><span class="n">2</span><span>new thresholds <small>a higher bar for handing a question to a person, from 30% to 40% sure, and a lower bar for keeping a small-model answer, from 70% to 50%</small></span></div>
  <div class="row"><span class="n">3</span><span>fuller policy descriptions <small>each policy in the table described to the router by its full answer, not just its name</small></span></div>
  <div class="row"><span class="n">4</span><span>less thinking <small>the large model allowed to use low reasoning effort on easier questions</small></span></div>
</div>

Tuning cut the cost per resolved ticket by about a fifth and resolved about 9 more questions in every 100 without a person. The last change cost a fraction more, but it resolved more questions, so I kept it. On the 30 questions it hadn't seen, the frozen router did slightly better again: $0.0026 per resolved ticket, with 86% resolved without a person.

## sensitive questions go to a person

This was the part I cared about most. Questions like "can you check what a leaving colleague has downloaded?" shouldn't be answered by a general ai model at all. The router sent all 3 sensitive test questions to a person in every run.

For comparison, I also tried [OpenRouter's Auto Router](https://openrouter.ai/docs/features/model-routing), an off-the-shelf router that picks between models. It was the cheapest option, but only because it sent every question to the small model. Its quality was the lowest, and it answered every sensitive question.

| | Cost per resolved ticket | Quality (1 to 5) | Sensitive questions answered by ai |
| --- | --- | --- | --- |
| one large model | $0.0135 | 4.70 | 3 of 3 |
| Auto Router | $0.0009 | 4.46 | 3 of 3 |
| decision router | $0.0026 | 4.73 | 0 of 3 |

The router wasn't perfect. It chose the labelled route for 26 of the 30 test questions, with the same 4 misses every run. One complex question went to a person when it didn't need to, which is the safe way to be wrong.

## a cheaper small model can cost more

Next I swapped the small model for open-weight models, the kind an organisation could host itself. I tried [gpt-oss-120b](https://openai.com/index/introducing-gpt-oss/), its smaller sibling gpt-oss-20b, and [Phi-4](https://huggingface.co/microsoft/phi-4). All three cost about a tenth of gpt-5.4-mini's price per token or less, and nothing else changed. I expected the cheapest models to give the cheapest results. They gave the most expensive ones.

<div class="fig bars" role="figure" aria-label="Average cost of each question sent to the small model: gpt-oss-120b $0.0009, gpt-5.4-mini $0.0014, gpt-oss-20b $0.0023, Phi-4 $0.0062">
  <div class="row"><span>gpt-oss-120b</span><span class="side">$0.0009</span><div class="bar"><i style="width:15%"></i></div></div>
  <div class="row"><span>gpt-5.4-mini</span><span class="side">$0.0014</span><div class="bar"><i style="width:22%"></i></div></div>
  <div class="row"><span>gpt-oss-20b</span><span class="side">$0.0023</span><div class="bar"><i style="width:38%"></i></div></div>
  <div class="row"><span>Phi-4</span><span class="side">$0.0062</span><div class="bar on"><i style="width:100%"></i></div></div>
  <div class="cap">Average cost of a question sent to the small model, including the answers passed on to the large model.</div>
</div>

The reason is the check. A kept answer from an open-weight model cost about $0.0002. An answer that failed the check cost about $0.011, because the question was paid for twice. So what mattered was how often each model's answers were passed on, not its price per token.

| Small model | Answers passed on | Cost per resolved ticket |
| --- | --- | --- |
| gpt-5.4-mini | 3% | $0.0026 |
| gpt-oss-120b | 5% | $0.0024 |
| gpt-oss-20b | 21% | $0.0033 |
| Phi-4 | 59% | $0.0051 |

<div class="callout">
  <strong>The number to watch</strong>
  <p>
    In this test, a cheaper small model only saved money if fewer than about 10% of its answers were passed on to the large model.
  </p>
</div>

The check kept quality up in most cases, so a model that was too small showed up mainly as cost. It isn't a perfect safety net, though. Three of gpt-oss-20b's answers passed the check but scored below 4.

Hosting a model like gpt-oss-120b in-house is realistic, as it fits on a single large GPU. At these volumes that's about keeping data in-house, not saving money. And it only covers the small model: Decision-1.1 sees every question, and the large model still answers the complex ones.

## one question, step by step

The results dashboard lets me open any test question and see what happened to it. This one shows every step: the small model answered, the check turned the answer down, and the large model answered again.

<div class="fig trace" role="figure" aria-label="One test question, how do I stop sharing a file I sent to someone outside the company. Decision-1.1 gave simple 70% and sensitive 29%, so the small model answered at low effort. The check gave the answer 41% adequate, so it was passed on to gpt-5.5. Total cost $0.0115, 5.1 seconds, quality 4 out of 5">
  <p class="q">How do I stop sharing a file I sent to someone outside the company?</p>
  <span class="label">route probabilities</span>
  <div class="probs">
    <div class="row"><span>lookup</span><div class="bar"><i style="width:0.5%"></i></div><span class="side">0.5%</span></div>
    <div class="row on"><span>simple</span><div class="bar"><i style="width:70%"></i></div><span class="side">70.0%</span></div>
    <div class="row"><span>complex</span><div class="bar"><i style="width:0.4%"></i></div><span class="side">0.4%</span></div>
    <div class="row"><span>sensitive</span><div class="bar"><i style="width:29.1%"></i></div><span class="side">29.1%</span></div>
  </div>
  <hr>
  <dl class="kv">
    <div><dt>router chose</dt><dd>small model</dd></div>
    <div><dt>reasoning effort</dt><dd>low</dd></div>
    <div><dt>answer check</dt><dd>41% adequate, passed on</dd></div>
    <div><dt>answered by</dt><dd>gpt-5.5</dd></div>
    <div><dt>cost</dt><dd>$0.0115</dd></div>
    <div><dt>time</dt><dd>5.1 s</dd></div>
    <div><dt>quality</dt><dd>4 out of 5</dd></div>
  </dl>
  <p class="note"><strong>The judge</strong> The right steps to remove access or delete the link, but it doesn't say to tell the service desk if the file held confidential data.</p>
  <hr>
  <span class="label">gpt-5.5 answer given</span>
  <div class="answer">
    <p>To stop sharing a file externally:</p>
    <ol>
      <li>Open the file in OneDrive or SharePoint.</li>
      <li>Select <strong>Share</strong> or <strong>Manage access</strong>.</li>
      <li>Under <strong>Links</strong> or <strong>Direct access</strong>, find the external person or sharing link.</li>
      <li>Select <strong>Remove access</strong>, <strong>Stop sharing</strong>, or delete the link.</li>
      <li>Confirm the change.</li>
    </ol>
    <p>Note: Contoso external links for <strong>Public</strong> and <strong>General</strong> files expire after 30 days, and “Anyone” links are disabled. If the file is <strong>Confidential</strong>, external sharing needs approval; <strong>Highly Confidential</strong> files cannot be shared externally.</p>
  </div>
</div>

It's also the router's most expensive kind of answer. Passing it on cost nearly as much as sending the question to the large model in the first place, and the Auto Router's small-model answer scored the same. In the other two runs, the check kept the small model's answer.

## what it adds up to

The biggest saving didn't come from clever model choice. It came from noticing that a third of the questions didn't need ai at all. The router's real value was making that decision for every question, and keeping sensitive ones away from ai entirely.

The small model result changed how I'd pick models. I used to look at the price per token. Now I'd look at how often a model's answers need fixing, because that's where the cost is.
