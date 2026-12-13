---
name: grilling
description: Interview the user relentlessly about a plan, decision or idea until every branch has an answer. Use before a new bounded context or use case whose rules are not fully specified, when choosing between designs, or when the user says "grill me".
---

<!-- Adapted from the `grilling` skill of Matt Pocock's skills (https://github.com/mattpocock/skills),
     MIT License, Copyright (c) 2026 Matt Pocock. Tool-specific wording was made neutral. -->

# Grilling

Interview the user relentlessly until you reach a shared understanding. Map the plan as a **design
tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled:
the questions you can ask now without guessing at answers you have not heard yet. Ask the whole
frontier in one round: number each question and give your recommended answer. Then wait for the answers
before the next round.

Format a round like this:

```
❓ **Q1** - **<question title>**: <question body, may be several paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body>

➡️ <your recommended answer>
```

Word each question so that "yes" accepts your recommended answer.

Each round reshapes the tree: settled decisions push the frontier outward and unblock questions that
depended on them. Recompute the frontier and ask the next round. A question whose answer depends on
another question still open in this round belongs to a later round.

Finding **facts** is your job, never the user's. When a question needs a fact from the environment (a
file, a command's output, how existing code does something), look it up yourself, with a sub-agent or a
read-only search if your tool has one. Do not block on it: only the questions downstream of that fact
wait. The **decisions** are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch visited, nothing left silently assumed.
Do not act on the result until the user confirms you have reached a shared understanding.

## In this repository

- Ground the questions in `docs/INVARIANTS.md`, the ADRs and the nearest shipped component, so you do not
  ask what the code already answers.
- Good subjects: where a piece sits among the packages, a public API name, a rule that changes what consumers see,
  a decision that crosses applications, a choice that would need a new ADR.
- When the interview settles a decision worth keeping, say so and propose an ADR; do not write it unasked.
- Hand over to `plan-task` once the user confirms.
