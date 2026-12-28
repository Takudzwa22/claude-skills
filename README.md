# Claude skills

The Claude skills, guides and prompts from my videos, free and in one place. I'm Taku, and I build AI systems at [Velorum AI](https://www.velorum-ai.com).

Each folder works on its own, so take only what you need. **If one saves you an afternoon, star the repo** so you can find it again.

| Skill | What it does | Keyword | Page |
|---|---|---|---|
| [llm-council](skills/llm-council) | Five advisors who disagree on purpose, then one clear verdict. For big decisions. | COUNCIL | [open](https://www.velorum-ai.com/resources/council) |
| [starter-planner](skills/starter-planner) | A private planner Claude makes yours after asking about your goals. Saving depends on your Claude plan. | PLANNER | [open](https://www.velorum-ai.com/resources/planner) |
| [make-my-launch-video](skills/make-my-launch-video) | Claude interviews you, then makes a launch film with you from real footage. | LAUNCH | [open](https://www.relaystrike.com/resources/launch) |
| [design-my-website](skills/design-my-website) | Finds the one message your website should carry, then designs, builds and improves the page. | WEBSITE | [open](https://www.relaystrike.com/resources/website) |
| [build-my-cold-email](skills/build-my-cold-email) | Sets up cold email with you: who to contact, a scored list, personal emails saved as drafts. | EMAIL | [open](https://www.relaystrike.com/resources/email) |
| [build-my-crm](skills/build-my-crm) | Interviews you about how you work, then builds your own CRM step by step. | CRM | [open](https://www.velorum-ai.com/resources/crm) |
| [security-run-guide](skills/security-run-guide) | How to run Cloudflare's open-source security skill on your own app. | SECURITY | [open](https://www.velorum-ai.com/resources/security) |
| [first-app-playbook](skills/first-app-playbook) | How to build and sell your first app with a coding agent, in one document. | APP | [open](https://www.velorum-ai.com/resources/app) |
| [video-editor](skills/video-editor) | Turns raw talking-head footage into a cut, captioned video on your own computer, then checks it. | EDITOR | [open](https://www.velorum-ai.com/resources/editor) |
| [master-workspace](skills/master-workspace) | One document you attach and say "interview me", plus a starter folder with three skills. | WORKSPACE | [open](https://www.velorum-ai.com/resources/workspace) |
| [website-playbook](skills/website-playbook) | From an empty folder to a live website on your own domain, one stage at a time. | WEBSITE | [open](https://www.velorum-ai.com/resources/website) |
| [client-outreach](skills/client-outreach) | Five prompts for getting clients: ideal customer, buying signals, the email, follow-ups and rules. | LIMIT | [open](https://www.relaystrike.com/resources/limit) |

The keyword is what people comment on the video to get it.

## Install

**A skill (any folder with a `SKILL.md`)** in Claude Code: copy the folder into `~/.claude/skills/`. For the council:

```bash
git clone https://github.com/Takudzwa22/claude-skills.git
mkdir -p ~/.claude/skills && cp -r claude-skills/skills/llm-council ~/.claude/skills/
```

**Everything else** is a file you attach to Claude, or a folder you open. Each one has a README that says what to do first. For the planner, download the zip from [its page](https://www.velorum-ai.com/resources/planner), or zip the `starter-planner` folder yourself.

## Credits

Tools and skills by other people are linked, not copied, with one exception: the planner includes three.js (MIT), two fonts (SIL OFL 1.1) and a 3D body model (CC BY 4.0). Credits and licences are in [its LICENSES.md](skills/starter-planner/LICENSES.md).

## Licence

[MIT](LICENSE) for everything written here. Parts by other people keep their own licences.
