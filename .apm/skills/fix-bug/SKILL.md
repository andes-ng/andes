---
name: fix-bug
description: Diagnose and fix a bug test first: reproduce it with a failing spec, find the cause, fix it, and confirm. Use for any defect, exception, wrong result or regression.
---

# Fix a bug

## Steps

1. **Reproduce first.** Write a spec that fails for the reason in the report, at the lowest level that shows it (a plain
   function if the logic is wrong; a component spec if the behavior is wrong). Run it and watch it
   fail. If you cannot make it fail, you do not understand the bug yet; keep narrowing or ask for the missing detail.
   Do not change production code before this.
2. **Find the cause, not the symptom.** Read the code path the failing spec exercises. Check the usual suspects here
   before inventing theories:
   - a component reached through a file inside it, or a package imported against its direction (`docs/INVARIANTS.md`, A1-A2);
   - time or configuration read directly instead of through `ClockService` / `APP_CONFIG` (F14, F15);
   - a swallowed error (F16) or a type escape hatch (`any`, `!`, `as`) that hid a wrong shape (F19);
   - a signal or `OnPush` view that does not refresh because state was mutated in place.
3. **Fix it at the cause**, with the smallest change. Do not refactor around it in the same commit.
4. **Run the new spec, then its neighbors.** It goes green; run the specs beside it to see nothing nearby broke. Keep
   the spec: it is the regression guard.
5. **Ask whether a rule could have caught it.** If the bug class could be a lint rule or a type, say so in the report and
   propose it; add it with `create-rule` only if the owner agrees.

## Done when

- A spec that failed for the right reason now passes, and stays in the suite.
- `pnpm nx run architecture:architecture` is green.
- Run `finish-task`, and state the cause in one sentence.

## Never

- Delete or weaken an existing assertion to make a spec pass.
- Fix by catching and swallowing the error.
- Touch unrelated code "while you are there".
