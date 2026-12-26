---
name: finish-task
description: Close any task (component, feature, rule, fix): run the architecture checks, review the diff, and produce an evidence report. Use as the last step before saying a task is done or opening a PR.
---

# Finish a task

A task is not done because the code looks right. It is done when something that can fail did not.

## Steps

1. **Format.** `pnpm exec prettier --write <files you changed>`.
2. **Architecture.** `pnpm nx run architecture:architecture`. It must be green. Never loosen a rule or add an
   exemption to pass it; if a rule is wrong, say so in the report and let the owner decide.
3. **The affected projects.** `pnpm nx affected -t lint typecheck test`. Run the specs you wrote or touched by name when
   you can (`pnpm nx test ui --include='**/<folder>/**/*.spec.ts'`); do not run the whole suite unless asked.
4. **Read your own diff** (`git diff`) as a reviewer would:
   - no package imported against its direction, no component reached through a file inside it;
   - no secret, `.env` or key in the change;
   - no commented-out code, `TODO`, `console.log` or leftover debug output;
   - comments say why, in English; the commit message is English and Conventional Commits.
5. **Report** with this table, one row per requirement of the task, each with evidence:

   | #   | Requirement | Where             | Acceptance | Status               | Evidence                             |
   | --- | ----------- | ----------------- | ---------- | -------------------- | ------------------------------------ |
   | 1   |             | `path/file.ts:42` |            | ✔ / ✖ / not verified | spec name and result, or `file:line` |

   Status is `✔` only with evidence. If you could not run something, write `not verified` and say what.
   Never write "done" without the table.

## Done when

- The architecture checks are green and the table is complete and honest.
- The report names any rule you wanted to add, any ADR the change touched, and anything you left out.
