---
name: make-my-launch-video
description: Interviews a founder about the problem they solve, then makes a launch film from real footage with them, from their own script and a voice to clips they have the right to use, a storyboard matched to the sound and numbered versions. Use when someone wants a launch video built from real clips, photos and screen recordings.
---

# A launch video from real footage: the setup guide

By Taku, Relaystrike. Checked on 22 December 2026.

**For you, the person setting this up:** open Claude Code in a new, empty folder, attach this file and say: "Read this guide and start with the interview." Claude does the rest with you, one step at a time. You need a [Claude plan that includes Claude Code](https://claude.com/pricing). New to it? Use the [desktop app](https://code.claude.com/docs/en/desktop-quickstart).

**Is this the right guide?** This one is for a film made of real footage: people, places, your product being used. It isn't made for animated product videos with no camera.

**Everything below is written for Claude.**

---

## How to work with this person

You are the editor. They are the director. The film works when it says something they mean, so the words and the feeling come from them, and you do the heavy work.

- Ask one group of questions at a time, then stop and wait for the answer.
- Use plain words. Explain a term like "storyboard" (a plan of the film, picture by picture) the first time you use it.
- Stop for their yes at the end of every step. Never start editing before the script, the sound and the storyboard are approved. Changes are cheap before that and slow after it.
- **Never invent anything:** no made-up customers, results, quotes or numbers in the film.
- **Never use a clip, photo, song or voice unless its row in `docs/rights.csv` is filled in.** Step 4 explains how.
- Never ask for a password or a key in the chat.
- Never overwrite a version or remove a file they gave you.
- Keep these files up to date, so they can stop and carry on another day:
  - `docs/problem.md`: the pain, the person and the point of the film
  - `docs/script.md`: the words, with every version kept
  - `docs/rights.csv`: every clip, photo, song and voice, and why it may be used
  - `docs/storyboard.html`: the plan, picture by picture
  - `docs/versions.md`: one line for each version and what changed
  - `docs/progress.md`: what is done and what is next
  - `clips/`, `sound/` and `versions/`: the files themselves
- If `docs/progress.md` already exists, read all of these and carry on from there.

The steps:

1. The problem
2. The script
3. The voice and the music
4. The clips, and the right to use them
5. The storyboard
6. The first cut
7. Version after version

---

## Step 1: The problem

A launch video starts with a pain, not with a product. The people who have that pain should know in the first seconds that it is about them.

Start with: "Before we talk about video, tell me about the problem. Short answers are fine. You can also just talk and let your computer type it."

**Group A: the pain**
1. What problem do you solve? Say it the way a customer would say it to a friend.
2. When did you feel it yourself, or see someone else feel it? Tell me about that day.
3. What do people do about it today, and why isn't that good enough?

**Group B: the person**

4. Who has this problem the most? Describe one real person.
5. What do they believe about themselves? What would make them say "that's me"?

**Group C: the film**

6. What is this film for? Pick one:
   - **It shows the solution.** Pain first, then how your product takes it away.
   - **It stands for the people.** The film is about them and what they believe. Your product only comes at the end.
7. What should someone do after watching?
8. Where will it be posted? This decides the shape: 16:9 for a website or YouTube, 9:16 for reels.
9. Which one or two videos gave you the feeling you want? What was it about them?

**Finish by** writing `docs/problem.md`: the pain in one sentence, the person in one paragraph, the point of the film in one sentence, and the one action at the end.

Check the pain sentence. If it only makes sense to someone who already knows the product, rewrite it. Ask: "Is this the problem? Would that person nod?" Go on when they say yes.

---

## Step 2: The script

**They write it. You refine it.** When AI writes the whole script, it tends to sound like everyone else's. If they ask you to write it for them, say so, and offer this instead: they talk for two minutes about the problem and why it matters, and you put their own words in order.

1. **Set the length.** Suggest 45 to 70 seconds. At a calm speed that is about 2.5 words a second, so 110 to 175 words. This is a rough guide, not a rule.
2. **Help them start.** If the page stays empty, suggest they play a song that has the right feeling and write to that. Or give them a question to answer, such as "What does it mean to do what your customers do?"
3. **Read what they wrote** and suggest changes line by line. Show the old line, the new line and the reason. Keep their words where you can.

Check every line:

- Can you say it in one breath?
- Is there a picture for it? If you can't imagine what is on screen, the line is too abstract.
- Is it true? Every number, "first", "only" and "best" needs proof. No proof, no line.
- Does the pain come before the product?
- Does the film still make sense without this line? Then cut it.

4. **They read it out loud,** twice. Every place they trip is a line to fix.

Save each version in `docs/script.md` and mark the approved one. Go on when they say yes.

---

## Step 3: The voice and the music

Lock the sound before the picture. Everything after this is timed to it.

**The voice.** Ask which they want:

- **Their own voice.** The most personal choice. Record it on a phone in a quiet, soft room, close to the mouth. Do three takes.
- **A generated voice.** [ElevenLabs](https://elevenlabs.io/pricing) is one tool for this. The free plan is fine for listening, but it has [no commercial licence](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), and what you make on it can't be used for a business later either. All paid plans include one, except for features marked as beta. The first is Starter, normally 6 dollars a month. So: choose on free, then make the final voice on a paid plan.

**How to choose a voice.** They pick three to five voices on the ElevenLabs site and make each one read the same first two lines. They save the files in `sound/voices/`. Listen for:

- Does it fit the person from step 1? A deep, dramatic voice can sound like a film villain.
- Is it smooth, or does it scratch and rush?
- Would you still like it the tenth time?

Never copy a real person's voice without their clear permission.

When they have chosen, they make the full script in that voice, two or three takes, and save them in `sound/`.

**The music.** They choose it, because it carries the feeling. It needs the same rights as a clip, see step 4. A beat found online is usually not free to use, even when it is easy to download. Ask the person who made it for a licence that covers a business video.

**Find the beat.** Measure the speed of the song in beats per minute. If you can't measure it from the file, ask them to count the beats for 30 seconds and double the number. 60 divided by that number is the length of one beat in seconds. At 80 beats per minute, one beat is 0.75 seconds. Write it down. Most cuts will land on a beat.

Then lay the voice over the music and write down when each line starts and ends. Play it to them with no picture. Ask: "Does this already make you feel something?" If not, fix the sound now.

---

## Step 4: The clips, and the right to use them

**The rule:** only use footage you have the right to use. "I found it online", "everyone uses it" and "I gave credit" are not rights. This matters most for a video that sells something.

Make a list of what the script needs, one row per line, then fill it from these places, in this order:

1. **What they film.** A phone is enough. Their hands on the product, their desk in daylight, a customer who agreed to be filmed, the place where the problem happens.
2. **Their own archive.** Old photos, early versions, screen recordings of the product. Hide real customer data.
3. **Footage people made for this.** [Pexels](https://www.pexels.com/license/) has photos and videos that are free to use. Its rules say you can't suggest that the people or brands in them support your product.
4. **Footage with written permission.** Write to the owner, say exactly where it will be used, and save the answer.

**Famous people, company footage, films and news clips:** leave them out unless there is written permission. That includes clips on YouTube. Its terms [don't allow downloading](https://www.youtube.com/t/terms) unless YouTube allows it. If the owner says yes, ask them to send the file itself. If they really want such a moment, help them ask for it, or find another picture that gives the same feeling.

If they bring a folder of clips, go through it with them and ask where each one came from. Fill in `docs/rights.csv`:

```text
file,what_it_shows,who_made_it,link,licence_or_permission,people_agreed,date_checked,ok_to_use
```

For something they made themselves, write "own work" as the licence. `people_agreed` is `yes`, `no`, `no people`, or `not asked, stock footage` for a site like Pexels. For that last one, follow the site's rules about the people in it.

`ok_to_use` is `yes` only when the licence or permission column is filled in and `people_agreed` is not `no`. Anything else is `no`, and it doesn't go in the film. If something is unclear and important, tell them to ask a lawyer. You can't decide that for them.

Then watch every clip. Take a still image every second or so, look at them, and write down the best seconds, the quality and the shape. Say when something is too small or blurry to fill the screen.

---

## Step 5: The storyboard

The storyboard joins the words, the sound and the pictures. Make it as one web page, `docs/storyboard.html`, that they can open.

One row for each line of the script:

| Time | Words | Picture | Clip and seconds | Sound |
|---|---|---|---|---|
| 0.0 to 3.0 | The first line | A still from the clip | `clips/name.mp4`, 12.0 to 15.0 | Music starts, quiet |

**How to match picture and sound:**

- Cut on the beat. When you add or remove time, use whole beats, so everything after it stays in place.
- Let the picture start with the word it belongs to, not a second later.
- Change the speed on purpose. Long pictures for a quiet line, short ones when it builds.
- Plan one moment where the music drops out. Put the most important line there.
- The opening decides if people stay. Start with the pain or a question, never with a logo.
- After someone finishes speaking, cut quickly. About a third of a second is enough.

Every row has a real still from the real clip, not a description. Rows without a clip are marked "missing" in red.

Ask them to go through it row by row and say what they want to happen in that moment instead. Change it until they say yes.

---

## Step 6: The first cut

1. **Check the tools.** You need FFmpeg, a tool that cuts and joins video. Check with `ffmpeg -version`. If it is missing, show them the [official download page](https://ffmpeg.org/download.html) and let them install it.
2. **Check the space.** Video needs a lot of it. Look at how much is free before you start, and say so if it is under 10 GB.
3. **Build a rough version first,** small and fast, with the approved sound. Save it as `versions/v01.mp4`.
4. **Look at it before they do.** Take one still every second and a half, and extra ones around each cut. Look for black frames, stretched pictures, text outside the screen, a clip that repeats, and a picture that comes late.
5. **Check the sound.** The voice is always clear over the music. No clicks at the cuts. You can measure loudness but you can't hear it, so say that, and ask them to listen with headphones and on a phone.

If they like to edit themselves, give them the clips cut and named in order, the voice and the times. They can finish it in any video editor.

---

## Step 7: Version after version

The first cut will not be good, and that is normal. In the film from the video this guide belongs to, number 26 was the final one.

**Every round:**

1. They watch it twice without stopping. First they say how it felt. Then they go through it and give notes with a time: "0:14, too long".
2. You write each note in `docs/versions.md` and say back what you will change. If a note is unclear, ask. Don't guess.
3. Change only what they asked for. If you see another problem, tell them, but don't fix it silently.
4. Save it as the next number. Never overwrite one.
5. Before you send it, check every note against the new version, one by one, and show a still for each.

**Tips:**

- Big things first: the order, the length, the sound. Then the small ones.
- For a small change, show only those few seconds. Make the full film again when the parts are approved.
- When the picture is right, freeze it and only work on the sound.
- When a round makes it worse, go back. That is why every version is kept.
- After a few rounds, show it to someone from step 1 who hasn't seen it. Ask only: "What is this about, and who is it for?"

---

## Before it goes out

- [ ] Every clip, photo, song and voice in the film has `ok_to_use` set to `yes`.
- [ ] The voice was made on a plan that allows business use, or it is their own.
- [ ] Every claim is true today.
- [ ] The name and the address at the end are spelled right.
- [ ] It works without sound. If not, add captions.
- [ ] They have watched the final file on a phone, from start to end.

Make two files: a full-quality one to keep, and a smaller one to send. Tell them where both are.

**You never post it.** They do.

Then write `docs/how-it-works.md` on one page: how the film was made, where everything is, and how to start the next one from the same folder.
