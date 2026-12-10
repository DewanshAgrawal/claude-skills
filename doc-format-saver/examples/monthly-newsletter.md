---
format: Monthly team newsletter
slug: monthly-newsletter
version: 1
updated: 2026-12-10
output: email
---

## Purpose and audience
Monthly internal update for the whole company: what shipped, what's next and who to thank. Read on mobile in under three minutes.

## Inputs
| # | Question | Ask or default | Default | Used in |
|---|---|---|---|---|
| 1 | Which month is this for? | default | the current month | Headline |
| 2 | What are the 2 to 4 biggest wins, each with one number and where the number comes from? | ask | none | Wins |
| 3 | What is coming next month? | ask | none | Coming up |
| 4 | Who deserves a shout-out, and for what? | optional | skip the section | Shout-outs |
| 5 | Any dates or deadlines people must know? | optional | skip the section | Key dates |

## Structure
1. **Headline** (always): one line that captures the month. Under 10 words.
2. **Wins** (always): 2 to 4 bullets, each "what happened + the number + why it matters". One line each.
3. **Coming up** (always): 2 to 3 bullets.
4. **Shout-outs** (only if input 4 is given): name and reason, one line each.
5. **Key dates** (only if input 5 is given): table, date and event.
6. **Sign-off** (always): fixed text.

## Skeleton
```
Subject: {{input-1}} at a glance: {{write: headline, under 10 words}}

**Wins**
- {{write: win 1 with **number**, one line}}
- {{write: win 2 with **number**, one line}}

**Coming up**
- {{write: from input-3}}

**Shout-outs**
- {{write: name, for reason}}

**Key dates**
| Date | What |
|---|---|
| {{date}} | {{event}} |

Questions or ideas? Reply to this email. See you next month.
```

## Fixed content
- Sign-off: "Questions or ideas? Reply to this email. See you next month."

## Style
- Tone: warm, plain English, no jargon
- Format: short bullets; bold the number in each win
- Length: under 350 words
- Avoid: "synergy", "leverage", exclamation marks in more than one place

## Checks before sending
- [ ] Every win has a number and its source (input 2)
- [ ] Every name is spelt as the user gave it
- [ ] Under 350 words

## Changelog
- v1 2026-12-10: created from the December newsletter
