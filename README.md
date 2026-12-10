# Claude Skills

Skills I've written for Claude: reusable instructions that turn a multi-step workflow into something Claude does the same way every time. Each folder holds one skill as a `SKILL.md`.

| Skill | What it does |
|---|---|
| [sql-analyst](sql-analyst/SKILL.md) | Answers plain-English business questions through a read-only SQL MCP server: schema first, aggregate in SQL, sanity-check, then explain. Pairs with [payments-sql-mcp](https://github.com/DewanshAgrawal/payments-sql-mcp). |
| [request-triage](request-triage/SKILL.md) | Classifies an inbound customer request, routes it to an owner from a routing table, and drafts a reply for a person to approve. |

## Design choices

- **A person approves anything customer-facing.** Skills draft; people send.
- **No invented facts.** Each skill says what to do when data is missing, instead of letting the model fill the gap.

## Using them

- **Claude Code:** copy a skill folder into `~/.claude/skills/` (or `.claude/skills/` in a project).
- **Claude apps:** zip the skill folder and upload it in the Skills section of Settings.
