# Invariants

Rules that must hold in every change. Each one names what fails the build when it is broken. A rule with no check is listed at the bottom, so nobody mistakes a habit for a guarantee.

Run every architecture check: `pnpm nx run architecture:architecture`. Run the linters: `pnpm nx run-many -t lint`.
The ESLint rules live in `tools/eslint-rules/*.mjs` and every package's `eslint.config.mjs` spreads them. The case that breaks each rule and the case that follows it live in `tools/architecture/fixtures/{bad,good}`, wired in `tools/architecture/src/proofs.ts`. How to add one: the `create-rule` skill in `.agents/skills/`.

## Enforced

### Packages and the public API (ADR 0002)

Dependencies point one way: `tokens` ← `primitives` ← `ui` ← `testing`, and an application consumes `ui` and `tokens`.

| #   | Invariant                                                                                                                                                                                                                                                    | Enforced by                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| A1  | A package imports only from the packages below it. `tokens` imports nothing from Andes or Angular; `ui` never imports `testing`; an application never imports `primitives` or `testing`.                                                                     | `proofs.ts` A1 · `no-restricted-imports`; `@nx/enforce-module-boundaries` on the project graph |
| A2  | A component reaches another component only through its barrel (`../button`), never a file inside it (`../button/button`). What two components share lives in a folder of its own, with a barrel.                                                             | `source-checks.spec.ts`                                                                        |
| A3  | Every name `@andes-ng/ui` exports carries `Andes`: `AndesButton`, `ANDES_PALETTE`, `provideAndesFormLocale`.                                                                                                                                                 | `source-checks.spec.ts`                                                                        |
| C1  | Component CSS reads colors through custom properties: a literal color may sit in the definition of a `--*` property, never directly in a property; and a component puts no `margin` on its own host.                                                         | `source-checks.spec.ts`                                                                        |
| P1  | The public API of `@andes-ng/ui` changes only on purpose: every export and the public members of each class are snapshotted, and a change is a deliberate edit of the snapshot made with a version plan.                                                     | `public-api.spec.ts`                                                                           |
| S1  | Every folder of `packages/ui/src/lib` has a barrel (`index.ts`), a spec and, but for the internal `palette`, `icons`, `palette-color`, `semantic-style`, `tag-overflow`, `date-utils`, `match-trigger-width`, `visible-text` and `scroll-tab-stop`, a story. | `source-checks.spec.ts`                                                                        |
| F4  | No import cycles.                                                                                                                                                                                                                                            | `proofs.ts` F4 · `import-x/no-cycle`; `dependency-cruiser.spec.ts`                             |

### Accessibility

| #   | Invariant                                                                                                                                                                                                                                             | Enforced by             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| V1  | Every story of `@andes-ng/ui` passes the accessibility audit in a real browser (`nx test-a11y ui`): a violation fails CI, CI proves the audit can fail, and no story switches it off. An exception narrows one rule to one selector, with its reason. | `source-checks.spec.ts` |

### Code

| #   | Invariant                                                                                                                                                                                    | Enforced by                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| F11 | No `Manager`, `Helper`, `Util` or `Impl` in a name.                                                                                                                                          | `proofs.ts` F11 · `@typescript-eslint/naming-convention`      |
| F16 | A failure is handled or rethrown; never an empty `catch`.                                                                                                                                    | `proofs.ts` F16 · `no-empty`                                  |
| F17 | No `@ts-ignore`; `@ts-expect-error` needs a description.                                                                                                                                     | `proofs.ts` F17 · `@typescript-eslint/ban-ts-comment`         |
| F19 | No `any`, no non-null assertion, no object-literal type assertion.                                                                                                                           | `proofs.ts` F19                                               |
| F20 | No `bypassSecurityTrust*`, `innerHTML`, `eval`, `new Function`, implied eval, unsafe or dynamic regex: a component that renders unsafe markup is an XSS in every application that uses it.   | `proofs.ts` F20                                               |
| N1  | A component never opts out of OnPush, is standalone, injects with `inject()` and uses signals for inputs and outputs.                                                                        | `proofs.ts` N1                                                |
| N2  | A template uses control flow (`@if`, `@for`), no inline style and no `$any`.                                                                                                                 | `proofs.ts` N2                                                |
| X1  | The compiler is a gate: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `noUnusedParameters` and the rest of `tsconfig.base.json`. | `nx typecheck` (`tsconfig.base.json`)                         |
| P2  | The published packages resolve their types and exports, checked on the build output.                                                                                                         | `scripts/package-check.sh` (`publint`, `are-the-types-wrong`) |

### Language and comments

| #   | Invariant                                                                  | Enforced by             |
| --- | -------------------------------------------------------------------------- | ----------------------- |
| L1  | No `TODO`/`FIXME`, no `console.log`, no `debugger`. Open an issue instead. | `proofs.ts` L1          |
| L2  | No authorship tags and no commented-out code.                              | `source-checks.spec.ts` |

### Tests

| #   | Invariant                                                                                                                                                                                                       | Enforced by                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Q1  | A test title states behavior: no `should`, no `test` prefix.                                                                                                                                                    | `proofs.ts` Q1 · `vitest/valid-title`   |
| Q2  | No `.only` and no `.skip`.                                                                                                                                                                                      | `proofs.ts` Q2                          |
| Q4  | No fixed `setTimeout` wait and no `Math.random` in a test.                                                                                                                                                      | `proofs.ts` Q4 · `no-restricted-syntax` |
| Q5  | Every test asserts, with a unique title, and no assertion hides in a branch.                                                                                                                                    | `proofs.ts` Q5                          |
| Q7  | Every rule of `tools/eslint-rules/*.mjs` has a case that breaks it and one that follows it, and every invariant above is real.                                                                                  | `completeness.spec.ts`                  |
| X2  | Coverage never falls below a floor set a little under what the suite reaches, in `tokens`, `primitives`, `ui` and `testing`. Specs, stories, `src/testing` and barrels without logic are left out of the count. | `nx run-many -t test-coverage`          |

## Not enforced yet

| #   | Convention                                                     | Why no check is exact yet                                                                                                                                                              |
| --- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1  | Templates follow the accessibility rules of `angular-eslint`.  | To be measured against the current templates before it is turned on.                                                                                                                   |
| R1  | A component reads `document` and `window` only in the browser. | Telling a guarded read from an unguarded one needs the control flow; a syntax rule would flag the guarded ones.                                                                        |
| Q6  | A spec sits next to the file it tests and shares its name.     | Many specs cover a feature of a component (`avatar-extended.spec.ts`) rather than one file; renaming them gains nothing.                                                               |
| N3  | A service says where it is provided (`providedIn`).            | Eleven services are provided per component (`providers: [X]`) on purpose, so each instance has its own state; `providedIn` would make them shared. The rule cannot tell the two apart. |
| F12 | Comments are in English and explain why, not what.             | No exact check exists for natural language.                                                                                                                                            |
