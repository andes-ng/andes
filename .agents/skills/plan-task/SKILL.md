---
name: plan-task
description: Turn a task into a reviewed plan with phases and the public contracts each phase creates or changes, saved before any code is written. Use for any task bigger than one commit, after the open questions are settled.
---

<!-- Phase-by-phase planning adapted from the `create-plan` skill of Codely's agent harness
     (https://github.com/CodelyTV/agent-harness), MIT License. -->

# Plan a task

A plan is the point where the user can still change direction cheaply. Do not write code in this skill.

## Steps

1. **Settle the open questions first.** If the task has choices, a rule you cannot source, or a
   boundary that is unclear, run `grilling` and wait for the user's confirmation. Read
   `docs/INVARIANTS.md` and the ADRs the task touches.
2. **Propose phases.** Each phase is one reviewable change that leaves the build green. Let the user
   choose how many; a smaller number of larger phases for a simple task, more for a risky one. Order
   them so the riskiest unknown comes first.
3. **For each phase, list the public contracts it creates, changes or removes**: components and their public API (`index.ts`, the public index),
   tokens, selectors, inputs and outputs, test helpers, the version plans they need. Name the tests that will
   prove it, and the invariants it must not break.
4. **Ask for approval of the contracts and the phases.** Do not create the plan file before that.
5. **Save the plan** as `docs/plans/<YYYY-MM-DD>-<short-name>.md`, with a checkbox per to-do item,
   grouped by phase, and a "Next step" line pointing at phase 1. Include the decisions from the
   `grilling` session and the invariants in play.
6. **Ask what to do next**: stop here, commit the plan, or implement phase 1 with `implement-phase`.
   Never implement every phase in one go.

## Plan file shape

```markdown
# <task name>

Context: <one paragraph>. Decisions: <settled in the grilling session>. Invariants in play: <ids>.

## Phase 1 - <title>

Contracts: <what is created or changed>

- [ ] <to-do>
- [ ] <to-do>
      Proof: <tests that must pass>

## Next step

Phase 1.
```
