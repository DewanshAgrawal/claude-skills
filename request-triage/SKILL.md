---
name: request-triage
description: Triage an inbound customer request: classify it, route it to the right owner from a routing table, and draft a reply for a person to approve. Use when given a support ticket, chat transcript or email to route.
---

# Request triage

Read an inbound request, decide who should own it, and draft a first reply. A person approves anything that goes to a customer.

## Inputs
- The request: ticket text, chat transcript or email.
- A routing table (CSV or Markdown) with: `category`, `owner`, `examples`, `sla_hours`. See `examples/routing.csv`.
- Optional account context (plan, region, open deals, recent tickets) from a CRM.

## Steps
1. **Summarise** the request in one line: who is asking, what they need, and anything time-sensitive.
2. **Classify** it into exactly one category from the routing table. Match on intent, not keywords: "can't log in after renewal" is a billing problem if the renewal failed. If two categories fit, pick the one whose owner can actually resolve it, and give the runner-up.
3. **Score confidence** as high, medium or low. Low means the text is ambiguous or no category fits; route those to the `fallback` owner and say why.
4. **Pull context** that changes the routing or the reply: plan tier, region, open opportunity, a related ticket in the last 30 days.
5. **Draft the reply** in the customer's language and tone: acknowledge the specific problem, say who will handle it and by when (from `sla_hours`), and ask for anything missing. No promises the owner hasn't made.
6. **Output** this block:

```
Category:    <category>  (runner-up: <category or none>)
Owner:       <owner>
Confidence:  high | medium | low — <one-line reason>
SLA:         <hours>h
Context:     <only facts that matter, or "none">
Draft reply: <text>
```

## Rules
- Never send the reply yourself. It is a draft for a person to approve.
- Do not invent account facts. If CRM context is missing, say "none".
- Keep personal data out of the summary unless the owner needs it to act.
