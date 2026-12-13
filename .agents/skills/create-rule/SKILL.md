---
name: create-rule
description: Turn one convention into a check that fails in seconds (an ESLint rule, a source check, or a compiler flag) so an agent corrects itself. If no check can verify it exactly, record it in INVARIANTS with the reason. Use after a correction on a convention, or when the user wants a rule enforced.
---

<!-- Adapted from the `create-rule` skill of Codely's agent harness
     (https://github.com/CodelyTV/agent-harness), MIT License. Rewritten for this
     Angular and Nx repository. -->

# Create rule

A written convention holds only if an agent loads it, reads it the way the team does, and a reviewer catches the miss.
A rule fails in seconds and says what to do instead. This skill takes one convention and makes it a rule when it can;
when it cannot, it records the convention with the reason no rule checks it.

## Principles

- **Exact or document.** Write a rule only if it covers the whole convention and reports only real violations. A rule
  that has to guess (which file "is" a feature) produces false alarms: document the convention instead.
- **No baseline.** A rule is an error for the whole scope from the day it lands, and the change that adds it also fixes
  everything it flags. A legitimate exception is code, not a count: an entry in the rule's own file with the reason,
  which the owner reviews. Never freeze a number of violations and never turn a rule down to pass.
- **Red, then green.** A rule counts once you have seen it fail on a violation and pass on the repository.
- **The rule holds the how, the doc holds the why.** Name the rule in `docs/INVARIANTS.md`; put the reasoning in an ADR
  when a decision stands behind it.

## Steps

1. **Pin down the convention.** One sentence each: what code must or must not do, its scope (package, component, test), its
   exceptions, why, one example that follows it and one that breaks it. Ask only if it can be read two ways.
2. **Survey what already checks it.** Read `tools/architecture/eslint/*.mjs`, `tools/architecture/src/source-checks.ts`,
   `tsconfig.base.json` and `docs/INVARIANTS.md`. If a rule covers part of it, extend it. If it exists but stays green on
   a violation, repair it: a rule can be silent because a parser, a resolver or a global is missing.
3. **Pick the first rung that covers it exactly:**
   1. The type system or a compiler flag in `tsconfig.base.json`.
   2. An existing ESLint rule, extended.
   3. A new ESLint rule in the module for its theme: `boundaries.mjs` (packages), `code.mjs` (code), `security.mjs`, `tests.mjs`.
   4. A source check (`source-checks.ts`) for what reads files or folders: comments, names, structure, glossary.
   5. The import graph, in `.dependency-cruiser.cjs`.
   6. No exact check exists: go to step 6.
      A new dependency needs the owner's yes, and it must be open source.
4. **Write the rule** as an error for the whole scope. Put in its `message` what to do instead and
   `Convention: docs/INVARIANTS.md`.
5. **Prove it.**
   - Add `tools/architecture/fixtures/bad/<id>-<name>/` (breaks it) and `good/<id>-<name>/` (follows it), each with the
     `tsconfig.json` the other cases carry, and files under `packages/<package>/src/...` so the rule's scope applies.
   - Add a `Proof` to `tools/architecture/src/proofs.ts` naming every rule id the bad case must trigger.
   - Run `pnpm nx run architecture:architecture`. The bad case must fail naming the rule, the good case must stay quiet.
   - For a source check, add a case to `source-checks.spec.ts` that builds a temporary workspace with the violation.
   - `completeness.spec.ts` fails if a configured rule has no proof or an invariant has no row.
   - Control negative: break the rule on purpose (change its pattern, turn it `off`) and watch exactly its proof fail.
6. **Record it.** Add or move the row in `docs/INVARIANTS.md` ("Enforced" with its proof, or "Not enforced yet" with the
   reason no check is exact). Add an ADR if a decision stands behind it.

## Done when

- The rule failed on a real violation and passes on the repository, or the convention is recorded as not enforceable.
- `pnpm nx run-many -t lint typecheck test architecture` is green and `docs/INVARIANTS.md` matches the code.
- Run `finish-task`.
