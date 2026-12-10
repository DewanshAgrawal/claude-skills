---
name: doc-format-saver
description: Saves the format of a document or process just completed (structure, skeleton, tone, the questions to ask, fixed text, checks) as a reusable recipe, so doc-from-format can produce the same kind of document next time with fewer questions and tokens. Use when someone says "save this format", "save this process" or "remember how we made this".
---

# Doc format saver

Turn a document the user is happy with into a **format recipe**: everything needed to make the same kind of document again, quickly and the same way. Works with its pair, `doc-from-format`.

## Where recipes live
`.claude/doc-formats/<slug>.md` in the user's project; create the folder if it does not exist. One file per format. If there is no file access (some chat apps), give the recipe as a Markdown file to download and tell the user to attach or paste it next time.

## Steps
1. **Find the source.** The final version of the document in this conversation, or a file the user points to. If it is unclear which draft is final, ask once. If the source is a Word, PDF or slide file whose layout matters (letterhead, styles), note it in `output` and, where file access allows, save a copy as `.claude/doc-formats/<slug>.template.<ext>`.
2. **Extract the recipe** with `format-template.md`:
   - **Purpose and audience.**
   - **Inputs:** every fact that changes each time, as a question. Mark it `ask` (must come from the user), `default` (has a sensible default) or `optional` (its section is skipped when there is no answer). Note which section uses it. Add an input for the source of any number the document reports.
   - **Structure:** each section in order, marked `always` or `only if input <n> is given`, with purpose, length and must-haves.
   - **Skeleton:** the document with fixed text kept and every changing part replaced by `{{input-n}}` or `{{write: ...}}`. This is the base the next draft fills in, so keep it close to the real document.
   - **Fixed content, Style, Checks.**
   - **Process:** only if making it took more than writing (data pulled from a tool, a file rendered in a template, a review step). List the steps in order.
3. **Generalise.** Remove one-off facts (this month's numbers, names, dates) from everything except the input questions. Never keep personal data or confidential figures in a recipe.
4. **Show the recipe** and ask: "Anything to change before I save it?" Apply edits.
5. **Save.**
   - Slug: short kebab-case name from the format name.
   - If a recipe with that slug exists, show what would change and ask: **update it** (raise `version`, add a Changelog line) or **save as a new format** (new slug). Never overwrite silently.
6. **Confirm** in one line: the format name and how to use it ("Ask for a new *monthly newsletter* any time").

## Rules
- Keep the question list short: ask only for what cannot be found or defaulted. Aim for 5 inputs or fewer.
- The recipe describes the format, not this one document.
- A process step that sends, publishes or submits something stays a step for a person to approve.
