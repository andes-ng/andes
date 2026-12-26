# AGENTS.md

Rules for any coding agent or contributor working in this repository. Everything here is tool-neutral: the same file
serves Claude Code, Codex, Gemini and humans. `CLAUDE.md` only says `@AGENTS.md`.

## What this is

Andes NG: an open-source Angular design system. An Nx monorepo (pnpm, Vitest, Storybook) of four npm packages released
in lockstep and one consumer app.

| Project               | What it is                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `packages/tokens`     | `@andes-ng/tokens`: framework-agnostic design values, published as `--andes-*` CSS custom properties.         |
| `packages/primitives` | `@andes-ng/primitives`: Andes-owned, unstyled, accessible behavior directives (ADR 0008).                     |
| `packages/ui`         | `@andes-ng/ui`: the public Angular components, their API and their encapsulated CSS that consumes the tokens. |
| `packages/testing`    | `@andes-ng/testing`: stable test helpers for people who consume the components.                               |
| `apps/playground`     | A non-published app that checks a real consumer's experience.                                                 |
| `tools/architecture`  | The harness: ESLint rules, the cases that prove them, source checks. See ADR 0011.                            |

## Read first

| File                                                                               | Why                                                                           |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [docs/INVARIANTS.md](docs/INVARIANTS.md)                                           | What never breaks, and the check that enforces each rule.                     |
| [docs/COMPONENT_PLAYBOOK.md](docs/COMPONENT_PLAYBOOK.md)                           | File-by-file recipe for a component.                                          |
| [docs/component-architecture-glossary.md](docs/component-architecture-glossary.md) | The vocabulary and what each package may contain.                             |
| [docs/adr/](docs/adr/)                                                             | Why the code is shaped this way. Read the ADR before changing what it covers. |
| [docs/releasing.md](docs/releasing.md)                                             | How a change becomes a release candidate and a release.                       |

## Layout

```
packages/<package>/src/
  index.ts            the public API of the package
packages/ui/src/
  index.ts            one `export * from './lib/<name>'` per component (a `// @slot <name>` line until it is published)
  lib/<component>/    <name>.ts .html .css .spec.ts .stories.ts, and index.ts, the barrel
  testing/            helpers the specs and stories share; never published
```

Packages depend in one direction: `tokens` ← `primitives` ← `ui` ← `testing`; an application uses `ui` and `tokens`. A
component reaches another only through its barrel (`../button`), never a file inside it.

## Commands

| Command                                                | Use                                                                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm nx run architecture:architecture`                | Every architecture check: the rules, the proof that each one works, source checks and the import graph. Green before a task is done. |
| `pnpm nx affected -t lint typecheck test`              | The projects your change touches. Prefer this to anything broader.                                                                   |
| `pnpm nx test ui --include='**/<folder>/**/*.spec.ts'` | The narrowest spec while working.                                                                                                    |
| `pnpm nx run-many -t knip`                             | Unused files, exports and dependencies.                                                                                              |
| `pnpm storybook` / `pnpm playground`                   | Storybook (port 4400) and the consumer app.                                                                                          |
| `pnpm exec prettier --write <files>`                   | Format. The pre-commit hook runs it.                                                                                                 |
| `pnpm nx release plan`                                 | A version plan, required for a publishable change.                                                                                   |

## How every task runs

1. **Pick the skill** and follow it end to end. If your agent lists none of these, run `apm install`. A skill or a hook
   is edited in `.apm/`, followed by `apm install`; the folders it writes are output (ADR 0013).

   | Task                                            | Skill                                                     |
   | ----------------------------------------------- | --------------------------------------------------------- |
   | A plan, decision or idea with open questions    | `grilling`                                                |
   | A task bigger than one commit                   | `plan-task`, then `implement-phase` (one phase at a time) |
   | A new component or a new part of one            | `new-component`                                           |
   | A bug                                           | `fix-bug`                                                 |
   | A convention that should be enforced by a check | `create-rule`                                             |
   | Wrapping up any task                            | `finish-task`                                             |

2. **A rule is a check, not a sentence.** When you write "always" or "never" in a doc, find the check that enforces it
   (`create-rule`). Never loosen a rule, add an exemption or freeze a count of violations to pass; fix the code, or say
   the rule is wrong and let the owner decide. A legitimate exception is code with a reason, in the rule's own file.
3. **Test first**, with a title that states behavior. Run the narrowest spec, then `architecture`.
4. **Count what ran.** "Exit 0" is not "the tests ran": read the number of specs executed.
5. **Language.** Code, identifiers, comments, docs and commits in English.
6. **Never commit** `.env`, keys or credentials. Commits are Conventional Commits, subject up to 72 characters, with no
   co-author trailers for any AI tool.

## Conventions

- **Public names** carry `Andes`: `AndesButton`, `andes-button`, `ANDES_PALETTE`, `provideAndesFormLocale`.
- **Styling**: components publish encapsulated CSS built on `--andes-*` tokens; no hard-coded product value, no `margin` of
  their own (the screen decides the space between components). Native HTML semantics before ARIA.
- **Angular**: standalone, OnPush (never opt out), `inject()`, signal inputs and outputs, control flow in templates.
- **Third-party behavior** enters only behind an Andes adapter and is never re-exported (ADR 0004).
- **No reference names**: no other UI library, design system or product is named as a reference or a comparison, in code,
  comments, stories, specs, docs, changelogs, version plans, file names or commit messages. Describe the behavior on its
  own terms. `packages/ui/src/reference-names.spec.ts` fails with the file and line.
- **Comments carry reasoning**: say why the code is this way. No `@author`, no `TODO`/`FIXME` (open an issue), no
  commented-out code.
- **Git**: trunk-based (ADR 0012). `main` is the trunk; branches are short-lived `feature/`, `bugfix/` or `hotfix/`, merged
  by pull request with a squash; every merge to `main` is a release candidate. There is no `develop` and no `release/*`.
- **The build fails on any warning or finding**: lint, `typecheck`, the architecture checks and `knip` are green, with no
  `eslint-disable`, `@ts-ignore` or `any` to get there.

## Working agreement

- Keep a change inside one component when you can. A change that crosses components names the shared piece and gives it a
  folder and a barrel.
- If code and a doc disagree, trust the code and fix the doc in the same change.
- Run the narrowest tests while working. The full suite runs in CI and when the owner asks for it.
- Never commit, push or merge without the owner's approval; propose commit messages instead.
