---
name: doc-from-format
description: Creates a document from a saved format recipe (made with doc-format-saver) by asking only the questions the recipe needs and filling in its skeleton, so every issue has the same structure and style. Use when someone asks for a document type they have saved before, such as "this month's newsletter" or "a new client brief".
---

# Doc from format

Produce a document the same way every time, from a recipe saved with `doc-format-saver`.

## Steps
1. **Find the recipe.**
   - Look in `.claude/doc-formats/` or a recipe file the user attached or pasted. Match the request by name, slug or purpose.
   - Several fit: list them in one line each and ask which.
   - None fits, or there is no folder: offer to make the document now and save its format afterwards with `doc-format-saver`.
   - Read only the recipe (and its template file if `output` names one); there is no need to look at past documents.
2. **Collect inputs** from the recipe's Inputs table:
   - Use anything the user already gave in the request.
   - `default`: use the default unless the user gave a value.
   - `optional` with no answer: skip the section that depends on it.
   - `ask` with no answer: ask all of them in **one** numbered message and wait.
   - If the user says "just draft it" with answers missing, put `[TBD: <question>]` in their place. Never fill an `ask` input with a guess.
3. **Draft** by filling the Skeleton in order: keep fixed text word for word, replace each `{{input-n}}` with the answer and each `{{write: ...}}` with text that follows the Structure and Style. Drop sections marked `only if` whose input is empty.
4. **Follow the Process** steps if the recipe has any. Steps that send, publish or submit stop for the user's approval.
5. **Run the Checks.** Fix what fails; list anything you could not verify (for example, a number with no source).
6. **Deliver** in the recipe's `output` format, then one line listing defaults used and any `[TBD]` left.

## Improving a format
If the user edits the draft in a way that should apply every time ("always put the dates first"), ask whether to update the recipe. If yes, edit it, raise `version`, update `updated` and add a Changelog line. One-off edits stay out of the recipe.

## Rules
- Do not invent inputs. A missing `ask` answer is a question or a `[TBD]`, never a guess.
- Do not change the saved structure or style unless the user asks.
- If the recipe is missing a section this template expects (an older recipe), work with what it has and offer to update it.
