# Contributing to Andes NG

## Local development

1. Use the Node and pnpm versions declared by the repository.
2. Run `corepack enable` and `pnpm install`. With a coding agent, also run `apm install` (APM 1.0.0) to get its skills.
3. Run `pnpm storybook` for component work or `pnpm playground` for consumer integration.
4. Before opening a pull request, run `pnpm format:check`, `pnpm lint`, `pnpm exec nx run-many -t typecheck`, `pnpm test`, `pnpm exec nx run architecture:architecture`, `pnpm build` and `pnpm build:storybook`. The pre-push hook runs the affected checks for you.

## Branches

We follow **trunk-based development**. `main` is the only long-lived branch and every merge to it is a release candidate ([ADR 0012](../docs/adr/0012-trunk-based-development-and-the-release-pipeline.md)).

| Branch                  | Purpose                                                       | Created from         | Lives                        | Merges into                           |
| ----------------------- | ------------------------------------------------------------- | -------------------- | ---------------------------- | ------------------------------------- |
| `main`                  | The trunk. Releasable at every commit                         |                      | for ever                     |                                       |
| `feature/<description>` | New component, token or capability; refactors, tests and docs | `main`               | less than a day, two at most | `main`, by pull request with a squash |
| `bugfix/<description>`  | Fix for something already on `main`                           | `main`               | less than a day, two at most | `main`, by pull request with a squash |
| `hotfix/<description>`  | Urgent fix to the last release                                | the last release tag | until the fix is released    | nothing: cherry-pick from `main`      |

Only these prefixes are used, including for chore-type work: a `chore` commit still lives on a `feature/<description>` branch. There is no `develop`, no `release/*` and no environment branch. A change that cannot be finished in two days is split, or merged behind a flag. Every pull request targets `main`.

Commit messages and pull request titles are Conventional Commits (`feat(button): ...`, subject up to 72 characters). The squash commit takes the title of the pull request.

## Component pull requests

Each component lives on its own `feature/<name>-component` branch and ships as its own pull request.

- A component branch is `main` plus that component's commits: no merge commits, no copies of other components.
- Exports: the component owns `packages/ui/src/lib/<name>/index.ts` and replaces its `// @slot <name>` placeholder in `packages/ui/src/index.ts` with `export * from './lib/<name>';`. Placeholders are separated by blank lines, so component pull requests do not conflict with each other and merge in any order.
- Stacked components (for example the context menu on the dropdown menu) are listed in `.github/component-stacks.txt`; their pull request targets the base branch until it is merged.
- `.github/scripts/open-component-pr.sh feature/<name>-component` opens the pull request against the right base.
- Merge with a squash. When a stacked branch's base is squashed, rebase the stacked branch onto `main` (`git rebase --onto main <old-base>`) before it merges.

## Component contract

- Public names use the `Andes` class prefix and `andes` selector prefix.
- Export public APIs only from the package root `src/index.ts`.
- Do not re-export third-party behavior primitives, Angular CDK internals or implementation-only types.
- Use semantic CSS Custom Properties from `@andes-ng/tokens`; do not hard-code product-specific values.
- Preserve native HTML semantics before adding ARIA.
- Do not name another UI library, design system or product as a reference or a comparison, in code, comments, stories, specs, docs, changelogs, version plans, file names or commit messages. Describe the behavior on its own terms. `packages/ui/src/reference-names.spec.ts` fails with the file and line when a name appears.
- Include unit tests, keyboard behavior tests where applicable and Storybook examples.
- Changes to public tokens, inputs, outputs, selectors or test helpers require release notes and semantic versioning.

## Architecture decisions

Create an ADR under `docs/adr` for decisions that affect package boundaries, the public API, styling, dependencies, accessibility architecture or releases. Use the established Status, Context, Decision, Consequences and Sources structure.

## Releases

The four npm packages (`tokens`, `primitives`, `ui`, `testing`) share one version and are published to the public npm registry under `@andes-ng`. Add a version plan with `pnpm nx release plan` to any publishable change. Every merge to `main` publishes a release candidate `X.Y.Z-rc.N`; a person promotes a verified candidate with the **release** workflow. The guide, the settings and the decisions are in [docs/releasing.md](../docs/releasing.md).
