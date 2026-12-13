# 11. Architecture and conventions are checks, and every check proves itself

## Status

Accepted.

## Context

A rule written in a document is a habit; a rule that fails the build is a guarantee. Until now the library had one lint rule
(the Nx package tags), a handful of specs that scan the source (`public-index.spec.ts`, `reference-names.spec.ts`,
`no-hand-drawn-icons.spec.ts`) and a design document. None of them had ever been shown to fail on purpose, and the
repository had drifted without anyone seeing it: `typecheck` was not part of CI and three projects failed it; 530 imports
reached inside another component; 21 `any` and 27 non-null assertions had gone in; a runtime import cycle linked `button`
and `button-group`.

Writing the harness showed why the proofs matter. An ESLint rule can be configured and silent: an import-cycle rule that
cannot parse `.ts` files, an implied-eval rule that does not know the timers, a rule that asks for OnPush when Angular 22
already makes it the default.

## Decision

- **The rules are code** in `tools/eslint-rules/*.mjs` (`boundaries`, `code`, `security`, `tests`), and each
  package's `eslint.config.mjs` spreads `andesArchitecture('<package>')`. The Nx presets stay.
- **Each rule has a case that breaks it and one that follows it** in `tools/architecture/fixtures/{bad,good}`, in a throwaway
  tree shaped like the repository and outside every compiled and linted path. `proofs.ts` lists them; `rules.spec.ts` runs
  the same rules on both and requires the rule id on the bad case and silence on the good one.
- **A rule cannot ship unproven.** `completeness.spec.ts` fails when a configured rule has no proof, or when
  `docs/INVARIANTS.md` lists an invariant with no check.
- **What no AST rule can say is a source check** (`source-checks.ts`): imports between components, the files a component
  folder must have, the names of the public API, comments. Each is proven by building a temporary workspace that breaks it.
- **The import graph has a second opinion**: `dependency-cruiser` forbids runtime cycles and production imports of dev
  dependencies, independent of ESLint.
- **One command**, `pnpm nx run architecture:architecture`, runs everything. It runs on `pre-push` and in `verify` (ADR 0012).
- **No baseline.** A rule is an error for its whole scope from the day it lands, and the same change fixes what it flags. A
  legitimate exception is code with a reason, in the rule's own file, reviewed by the owner. A frozen count of violations is
  not an exception.
- **Exact or documented.** A convention no check can verify without false alarms goes to "Not enforced yet" in
  `docs/INVARIANTS.md` with the reason. Examples: `forwardRef` is needed to provide a value accessor from its own class, so
  `no-forward-ref` is not on; `no-call-expression` is not on in templates because a signal is read by calling it; `use-injectable-provided-in` is not on because a service provided by a component (`providers: [X]`) is deliberately not global.
- **TypeScript is a gate**: `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature` and `noUnusedParameters`, and `typecheck` runs in `verify`.

## Consequences

- An agent that breaks a rule is told, in seconds, what to do instead and where the convention lives.
- Adding a rule costs a pair of fixtures. That is the point.
- The library is a published package, so a rule also protects the consumers: `innerHTML`, `eval` and a sanitizer bypass are
  banned in code that ships, because a component that renders unsafe markup is an XSS in every application that uses it.
- Specs read the values they expect with `must()` instead of `!`, so a missing value fails at the line that was wrong.
- Not yet covered (INVARIANTS lists them): component CSS built only from tokens, template accessibility, browser-only reads
  of `document` and `window`, the API surface snapshot, the package checks and a coverage floor.

## Sources

- Codely's agent harness, the `create-rule` and `deterministify` skills this method adapts: <https://github.com/CodelyTV/agent-harness>
- [typescript-eslint](https://typescript-eslint.io) · [angular-eslint](https://github.com/angular-eslint/angular-eslint) · [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x) · [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) · [knip](https://knip.dev)
- [Angular: change detection defaults to OnPush](https://angular.dev/guide/components/advanced-configuration)
