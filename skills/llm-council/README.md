# LLM council

Five advisors who disagree on purpose: the Contrarian, First Principles, the Outsider, the Executor and the Historian. They answer your question separately, five reviewers judge the answers without names, and a chairman gives you one clear verdict.

**In Claude Code**

```bash
git clone https://github.com/Takudzwa22/claude-skills.git
mkdir -p ~/.claude/skills && cp -r claude-skills/skills/llm-council ~/.claude/skills/
```

Then ask: **council this: should I sign this lease?**

**In a normal chat:** paste [SKILL.md](SKILL.md) into the chat with your question. If Claude cannot run separate agents there, you get a shorter version with the answer first.

The idea is Andrej Karpathy's [LLM Council](https://github.com/karpathy/llm-council). Ole Lehmann made the five-advisor version for Claude popular. This one swaps his Expansionist for the Historian.

The page: [velorum-ai.com/resources/council](https://www.velorum-ai.com/resources/council)
