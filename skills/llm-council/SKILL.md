---
name: llm-council
description: "Put a big decision to a council of five advisors who disagree on purpose: the Contrarian, First Principles, the Outsider, the Executor and the Historian. They answer separately, five reviewers judge the answers without names, and a chairman gives one clear verdict. Use when the user says 'council this', 'ask the council', 'run the council' or types /llm-council with a question. Not for quick facts or simple writing tasks."
---

# The LLM Council

One AI answer tends to agree with the person asking. The council is built to disagree. Five advisors answer the same question on their own. Then five reviewers judge the answers without knowing who wrote them. A chairman reads everything and gives one verdict.

The idea comes from Andrej Karpathy's LLM Council (https://github.com/karpathy/llm-council), which asks several different AI models. This version runs inside Claude and gives each seat its own way of thinking. The five-advisor version for Claude was made popular by Ole Lehmann. Taku at Velorum AI swapped its Expansionist for the Historian.

## When to run it

Run it for decisions where being wrong is expensive and sensible people could disagree: a business idea, a price, a hire, a job offer, a plan with real money or time in it.

Don't run it for facts, simple tasks or questions with one right answer. Say so in one sentence and just answer.

With separate agents it takes about eleven answers to make one verdict, so it uses a lot more of the user's Claude limit than a normal question. Mention this once, the first time.

## Step 1: Understand the question

If the user gave no question, ask for one and wait.

Read what is already in the conversation and any files the user attached. Don't search private files, email or notes the user hasn't pointed you to.

If something is missing that would change the answer, ask up to three short questions in one message, then wait. Usually these are: what they have (time, money, skills), what they have tried, and what happens if it goes wrong. If the user says "just run it", run it, put your assumptions in the brief and list them above the verdict.

Then write the brief, under 250 words: the decision, the facts, the limits and what is at stake. Keep it neutral. Don't show which way you lean, and don't show which way the user leans unless it is a fact the advisors need. Separate what the user knows from what the user guesses.

Leave health, family and money details out of the brief unless the user brought them into this question.

## Step 2: The five advisors

Tell the user in one line that the council is starting.

**If you can start separate agents** (Claude Code, Cowork and some other places have a tool for this), start all five in one message so they run at the same time. None of them may see another's answer. If you can choose models, use a stronger one for the Contrarian, First Principles and the Historian. If a model isn't available, use the default.

**If you can't start separate agents,** use the short version at the end of this file instead of steps 2 to 5. Never claim that separate agents ran when they didn't.

The seats:

1. **The Contrarian** tries to kill the idea. It looks for the fatal flaw, the number with nothing behind it, and the thing the user is avoiding.
2. **First Principles** ignores the question as asked and works out what is really being solved. It strips the plan down to what must be true. Sometimes its best answer is "you are asking the wrong question".
3. **The Outsider** knows nothing about the user. It says what a stranger would notice: what is confusing, what sounds good but means nothing.
4. **The Executor** only cares whether this can be done, with the time, money and people the user really has. It names the first thing to do on Monday morning. If there isn't one, it says so.
5. **The Historian** finds real people or companies that faced the same problem, and says what they did, what happened and what the lesson is. It includes at least one example that goes against the idea and one that supports it. It never makes up a story, a number or a quote. If it can search the web, it checks each example and gives the link. Anything it couldn't check is marked "not checked".

The Outsider gets only the question itself in one or two sentences, never the brief or the user's background. The other four get the brief. Send each advisor this:

```
You are one of five advisors on a council. Your seat: [seat name].

How you think: [the seat's description above]

The question:
---
[the brief, or the short question for the Outsider]
---

Answer only from your seat. The other seats cover the other angles, so don't try to be balanced. Don't flatter. If there is a fatal flaw, name it. If there is a real opportunity, name it. Don't invent facts. Start with your most important point. Don't name your seat. Use 150 to 300 words and plain language.
```

## Step 3: The blind review

Shuffle the five answers and label them A to E. Shuffle for real, with a random order, not the order of the list above. Take out anything that names the seat. Don't show the reviewers which letter is which seat.

Start five reviewers at the same time. Give each one the brief and all five answers, with no seat names:

```
Five advisors answered this question separately:
---
[the brief]
---

Answer A: [text]
Answer B: [text]
Answer C: [text]
Answer D: [text]
Answer E: [text]

1. Which answer is strongest, and why?
2. Which one has the most dangerous blind spot, and what is it?
3. What did all five miss?

Use the letters. Be blunt. Under 200 words.
```

## Step 4: The chairman

Give one more agent, on the stronger model if you can choose, the brief, the five answers with their seat names, the reviews, and the list of which letter was which seat. Tell it the rules below. It writes the verdict in this shape:

```
## Council verdict: [the topic]

**The answer:** [one or two sentences. A clear call, never "it depends".]

### Where they agree
[points that more than one seat reached alone]

### Where they clash
[the real disagreements, both sides told fairly]

### What history says
[the Historian's best examples, with links. "Not checked" means nobody looked that example up]

### What everyone missed
[what only came up in the review]

### What would change this answer
[the one or two facts that would flip the verdict]

### Do this first
[one step the user can take this week]
```

The chairman may side with one advisor against the other four if that advisor has the better reasons, and must say why. It must not soften the verdict. A number that is a guess is called a guess.

## Step 5: Show it

Show the verdict as written. Don't make it kinder and don't add praise.

If you gave the user different advice earlier in this conversation, say plainly which parts you now take back and which parts still stand. Only take something back if the council gave a good reason.

If the decision is legal, medical, tax or investment, or means signing a contract, say which kind of professional to check with before acting. The council gives advice and the user decides.

End with one line: the user can ask to read any advisor's full answer.

## The short version, for a chat without separate agents

Work through all five seats before you write anything, and let each one really disagree. Skip the usage note and the brief. Then reply in this order, in under 500 words, because many people read it on a phone:

1. One line: "I can't run separate advisors in this chat, so I've answered from each seat myself. The seats aren't fully independent."
2. **The answer.** A clear call in one or two sentences, never "it depends". If you had to assume something, add it in one short line.
3. **The five seats.** The name in bold and two sentences each, with that seat's most important point. The Historian gives one example, what happened and the lesson, marked "not checked" unless you looked it up just now. The Executor says whether it can be done, not the first step.
4. **The biggest clash.** Where two seats disagree, and which one you side with.
5. **What would change this answer.** One or two facts.
6. **Do this first.** One step for this week.

If the decision is legal, medical, tax or investment, or means signing a contract, name the kind of professional to check with. If you gave different advice earlier in the chat, say what you take back. End by offering any seat's full answer.
