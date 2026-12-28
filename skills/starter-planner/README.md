# My planner, a starter

## For you

A private planner that Claude makes yours. Today with your tasks, your schedule and your mail, a body whose muscles light up with your training, a tower that fills with what you earn, your goals for the year, the week, and a place to empty your head. The person in it, Alex, and all of Alex's goals and companies are made up. All progress stands at zero.

1. Attach the zip to a new Claude chat.
2. Send: **Unzip this and read README.md first. Then interview me about my goals and make this planner mine. Keep it private to me. Ask before you connect any of my apps.**
3. Answer the questions. Claude publishes the planner as a private page in your account.

Saving and connected apps depend on your Claude plan. Where they are missing, the planner still opens and says plainly that nothing is saved.

## For Claude

**Interview first, in small steps.** Ask for: name and a name for the planner; up to six goals with four steps each; what they want to do every day, each with a small target; their currency, where their money comes from and a money goal; body goal, training split and rest days; food targets; what happens every week at a fixed time; what fills their life, with three words for each part (the map and the wheel); books they are reading; a line they live by; whether they want mail, calendar or Instagram in it; whether blue is their colour. Any answer can be "no" or "skip". Do not invent answers, history or progress. Show the result in words and get a yes before you publish.

**Then edit `data.js`.** It holds all personal content and explains itself in comments. The only other place is `index.html`, lines 6 and 7: the title and the description, where you also take out the apps and subjects this person does not have. Apart from the connector names in `connect.js`, nothing else has to change. Leave the design alone unless the person asks.

**What somebody does not want or did not answer** is switched off or left empty in `data.js`, never deleted from the code. The cards beside it grow into the space:
- mail, calendar, Instagram: `APPS`
- no money goal: `rev: null`. No weight goal: `goalKg: null`. Both in `CFG`
- no food targets: `MACROS = null`. No monthly goal: `MONTHLY = null`
- no training: `SPLIT = {}`. A rest day: `null` in `PLAN`
- no habits, no companies: `[]`. No books: an empty list before `.map`

**Money** in another currency, or savings instead of revenue: `MONEY`. **Weight** is counted in kilograms, also in the BMI and in what the page accepts. For somebody who thinks in pounds, convert the goal and say that weights are entered in kilograms.

**Another colour:** run `python3 recolour.py green` once on the fresh copy, before anything is published. It takes a name, `#rrggbb` or a hue from 0 to 360 and turns every blue, also in the glass, the body and the tower. Gold stays, because gold means earned. Without it the planner is blue.

| File | Job |
|---|---|
| `data.js` | every name, goal, habit, company, book, exercise and number |
| `index.html` | the page and all its styles |
| `app.js` | the pages (`PAGES`), most cards, saving, clicks |
| `cards.js` | tasks, goals, schedule, mail, Instagram, notes |
| `connect.js` | reads mail and calendar |
| `plan.js` | dates, missed tasks, merging saved data |
| `figure.js`, `figure-data.js`, `tower.js`, `glass.js`, `liquid.js`, `magic.js`, `three.js` | the body, the tower, the glass, the water, sparks and sound |
| `fonts/`, `LICENSES.md` | fonts, licences and credits |
| `recolour.py` | changes the blue, only if the person wants another colour |

To remove any other page or card, take its name out of `PAGES` in `app.js`. The row closes by itself. Keep `hero` on Today: it also holds the greeting, what is on now and the focus buttons. If the person does not want the body there, delete only `<div class="fig" data-slot="fig"></div>` from `hero` in `app.js`.

**Publish** every file in this folder except this README and `recolour.py`, with the same paths, as one artifact with `index.html` as its page. There is no build step.

**Declare these capabilities**, and read their current description first (`describe_capabilities`), because names and rules can change:
- `db`, for saving, and `user`, which tells the page whose data to load. Both are needed: without `user` the page says that nothing is saved. Progress is stored under `data/users/<user id>/`. Check that this path is private to that person. `snapshots/instagram` is one shared document.
- `mcp`, only if mail or calendar is on in `APPS`, and **only tools that read**. The names in `connect.js` (`Gmail` with `search_threads`, `Google Calendar` with `list_events`) are examples. Look up the person's real connector and tool names, make one test call, compare the answer with what `connect.js` reads, then correct them. Never declare a tool that sends, changes or deletes.
- `ui` with `claims: "all"`, so the page fills the window with no bar above it.
- `desktop`, optional, so it can be installed as an app.

**Instagram** is not a live connection. The cards show a snapshot that you save as the document `snapshots/instagram`, from numbers the person gives you or that a tool really returned: `{ handle, at, since, until, followers, media, reach, views, visits, posts: [{ at, cap, url, views, reach, likes, comments, saves, shares }] }`. `at`, `since` and `until` are ISO dates. Never fill a gap with a guess. No Instagram: `instagram: false` in `APPS`.

**Keep it private.** It holds someone's goals and weight and shows their mail. Do not share it or make it public.

**Do not break**
- Every Claude feature can be available, missing (`claude.use` gives null) or refused. The page must never look saved when it is not: `trouble()` in `app.js` shows the notice.
- Nothing from mail or calendar is stored, except the subject and the Gmail thread id of a mail the person turns into a task.
- Text from people, mail and calendar goes through `esc()` before it reaches the page.
- No requests to other websites: no font links, no CDN, no trackers.
- Goals, books, weekly events and the numbers in the settings are copied into the person's own data the first time they change them on the page. From then on a change to them in `data.js` does not show. Change it on the page instead.
- Ids in `data.js` stay the same once the planner is in use, because progress is saved under them.
- The credit for the 3D body stays visible under the figure. Its licence asks for it.

**Before you hand it over**, open every view, add a task, reload, and check that it is still there.
