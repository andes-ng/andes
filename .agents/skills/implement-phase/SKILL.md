---
name: implement-phase
description: Implement exactly one phase of an approved plan, then stop for review and suggest commit messages. Never commits on its own. Use with a plan file made by plan-task.
---

<!-- Adapted from the `implement-plan-phase` skill of Codely's agent harness
     (https://github.com/CodelyTV/agent-harness), MIT License. -->

# Implement one phase

**Implement only one phase per invocation, then stop.** Never start the next phase without the user's
approval. **Never commit or push on your own**: suggest messages and let the user decide.

## Steps

1. Ask for the plan file if it was not given. The **current phase** is the first one with an unchecked
   item; if all are checked, say the plan is complete and do nothing.
2. Read `docs/INVARIANTS.md` and the ADRs the phase touches. Follow the skill that matches the work
   (`new-component`, `fix-bug`, `create-rule`), test first.
3. Implement the to-dos of the current phase only. Do not pull work forward from another phase.
4. Check the boxes you finished in the plan file and update its "Next step" line. If reality forced a
   change to a contract, edit the plan and say so.
5. Run `finish-task` for the phase (architecture checks and the evidence table).
6. **Stop.** Tell the user to review the diff, and propose three commit messages in English, as
   Conventional Commits with different plausible types, with no co-author trailers. Make it easy to
   answer "commit with message 2".
7. If this was the last phase, say so and list the invariants or ADRs worth updating.
