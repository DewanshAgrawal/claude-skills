---
name: doc-format-saver
description: Save the format of a document you just made (structure, tone, the questions to ask, formatting) as a reusable recipe, so doc-from-format can produce the same kind of document next time. Use when someone says "save this format", "save this process" or "remember how we made this".
---

# Doc format saver

Turn a document the user is happy with into a **format recipe**: everything needed to make the same kind of document again, quickly and consistently. Works with its pair, `doc-from-format`.

## Where recipes live
`.claude/doc-formats/<slug>.md` in the user's project (create the folder if needed). One file per format. If the user is in an app without file access, give them the recipe as a file to keep and upload next time.

## Steps
1. **Find the source.** Use the document just produced in this conversation, or one the user points to. If there are several drafts, use the final one.
2. **Extract the recipe** using `format-template.md`:
   - **Purpose and audience:** what the document is for and who reads it.
   - **Structure:** each section in order, with its purpose, typical length and anything it must always contain.
   - **Inputs:** the facts that change every time (dates, numbers, names, highlights). Write each as a question to ask, and mark it required or optional, with a default where one makes sense.
   - **Fixed content:** text that stays the same every time (sign-offs, disclaimers, recurring links).
   - **Style:** tone, reading level, words to use and to avoid, formatting (headings, bullets, tables), length limit, branding.
   - **Checks:** what must be true before it goes out (for example "every number has a source" or "under 400 words").
3. **Show the recipe** to the user and ask: "Anything to change before I save it?" Apply their edits.
4. **Save** it to `.claude/doc-formats/<slug>.md`. If a recipe with that name exists, show what changes and ask before overwriting.
5. **Confirm** in one line: the format name and how to use it ("Ask for a new *monthly newsletter* any time").

## Rules
- Generalise from the example; do not copy its one-off facts into the recipe as fixed content.
- Keep the question list short: only ask for what cannot be found or defaulted.
- Never save personal data or confidential numbers into a recipe.
