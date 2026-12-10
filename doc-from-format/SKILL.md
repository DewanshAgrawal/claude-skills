---
name: doc-from-format
description: Create a document from a saved format recipe (made with doc-format-saver): ask only the questions the recipe needs, then draft it in the saved structure and style. Use when someone asks for a document type they have saved before, such as "this month's newsletter" or "a new client brief".
---

# Doc from format

Produce a document the same way every time, from a recipe saved with `doc-format-saver`.

## Steps
1. **Find the recipe.** Look in `.claude/doc-formats/` (or a recipe file the user provides). Match the request to a recipe by name or purpose. If several could fit, list them and ask which one. If none fits, offer to make the document now and save its format afterwards.
2. **Collect inputs.** Go through the recipe's Inputs table:
   - Skip anything the user already gave in their request.
   - Use defaults where the recipe has them.
   - Ask all remaining required questions in **one** message, numbered, and wait.
3. **Draft** section by section, following the recipe's Structure, Fixed content and Style exactly.
4. **Run the Checks** from the recipe. Fix what fails, and tell the user anything you could not verify (for example, a number with no source).
5. **Deliver** the document, followed by one line listing any defaults you used.

## Improving a format
If the user edits the draft in a way that should apply every time ("always put the dates first"), ask whether to update the recipe. If yes, edit the recipe file and increase its `version`.

## Rules
- Do not invent inputs. A missing required answer is a question, not a guess.
- Do not change the saved structure or style unless the user asks.
