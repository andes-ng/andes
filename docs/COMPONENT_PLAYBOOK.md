# Component playbook

The file-by-file recipe for a component of `@andes-ng/ui`. Copy the nearest shipped component instead of inventing a layout:
`tag` is a small one, `select` opens an overlay, `form-field` joins a form, `skeleton` has many parts. The `new-component`
skill walks these steps; `docs/INVARIANTS.md` lists what fails the build when a step is skipped.

## Files

```
packages/ui/src/lib/<name>/
  <name>.ts                 the component class: AndesName, selector andes-name
  <name>.html               its template (control flow, no inline style, no $any)
  <name>.css                encapsulated CSS from var(--andes-*) tokens; no margin of its own
  <name>.spec.ts            behavior, keyboard and accessibility; a spec beside the code
  <name>.stories.ts         one story per capability (more files, numbered, for a large component)
  <name>-types.ts           public types, when the component has more than a few
  index.ts                  the barrel: exports only the public names
packages/ui/src/index.ts    replace `// @slot <name>` with `export * from './lib/<name>';`
.nx/version-plans/*.md      `pnpm nx release plan`: `ui: minor` and one paragraph
```

## Rules that shape the files

| Rule                                                                        | Where it lives                             |
| --------------------------------------------------------------------------- | ------------------------------------------ |
| Every public name carries `Andes` (A3)                                      | `source-checks.spec.ts`                    |
| Another component is reached through its barrel only (A2)                   | `source-checks.spec.ts`                    |
| A folder has a barrel, a spec and a story (S1)                              | `source-checks.spec.ts`                    |
| `ui` never imports `testing`; no package imports against its direction (A1) | `tools/architecture/eslint/boundaries.mjs` |
| Standalone, OnPush, `inject()`, signal `input()`/`output()` (N1)            | `tools/architecture/eslint/code.mjs`       |
| No `any`, no `!`, no `@ts-ignore` (F17, F19)                                | `tools/architecture/eslint/code.mjs`       |
| No `innerHTML`, `eval` or sanitizer bypass (F20)                            | `tools/architecture/eslint/security.mjs`   |
| A test title states behavior; nothing focused or skipped (Q1, Q2)           | `tools/architecture/eslint/tests.mjs`      |

## Sharing between components

When two components need the same internal (a palette, a form binding, an icon renderer), it does not live in either of
them: it gets a folder under `lib/` with its own barrel and a spec. Both components import it through that barrel. A
component never imports a file inside another.

## Before you push

`pnpm nx run architecture:architecture`, then `pnpm nx affected -t lint typecheck test`, then `finish-task` and its report
table. Open the pull request from a `feature/<name>-component` branch off `main`; its title is a Conventional Commit and it
is squashed.
