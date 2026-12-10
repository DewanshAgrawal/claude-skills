---
format: <Human-readable name>
slug: <kebab-case-name>
version: 1
updated: <YYYY-MM-DD>
output: <markdown | docx | pdf | email | slides>   # and template file, if any: <slug>.template.<ext>
---

## Purpose and audience
<One or two lines: what this document is for, who reads it, how often.>

## Inputs
Ask only for what is missing. "Ask" means: ask unless the request already answers it. "Default" means: use the default and list it at the end, unless the user gave a value.
| # | Question | Ask or default | Default | Used in |
|---|---|---|---|---|
| 1 | <question> | ask / default / optional | <value or none> | <section> |

## Structure
1. **<Section>** (always | only if input <n> is given): <purpose>. <Typical length>. Must include: <items>.

## Skeleton
<The document itself with every changing part replaced by {{input-n}} or {{write: what to write}}. Drafting fills this in; it is the base that keeps every issue identical.>

## Fixed content
- <Text that is the same every time>

## Style
- Tone: <...>
- Format: <headings, bullets, tables>
- Length: <limit>
- Avoid: <words, phrasing>

## Process (only if making it involves more than writing)
1. <Step, e.g. "pull last month's numbers from the sales dashboard", "render with the brand Word template">

## Checks before sending
- [ ] <check>

## Changelog
- v1 <YYYY-MM-DD>: created from <source>
