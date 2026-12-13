## Description

<!-- What does this PR change and why? -->

**Related issue:** <!-- e.g., Closes #12 -->

---

## Type of Change

- [ ] `feat` — new component, token, or capability
- [ ] `fix` — bug fix
- [ ] `refactor` — code change without behavior change
- [ ] `test` — tests only
- [ ] `docs` — documentation only
- [ ] `build` / `ci` — build, dependencies, or CI/CD
- [ ] `chore` — maintenance

---

## Checklist

<!-- See .github/CONTRIBUTING.md for the full convention -->

- [ ] Branch name follows `feature/*`, `bugfix/*`, or `hotfix/*`
- [ ] Commits follow Conventional Commits
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm exec nx run-many -t typecheck`, `pnpm test`, `pnpm exec nx run architecture:architecture`, `pnpm build`, and `pnpm build:storybook` pass locally
- [ ] The title is a Conventional Commit (the squash commit takes it)
- [ ] Public API changes (selectors, inputs, outputs, tokens, test helpers) include a version plan (`pnpm nx release plan`)
- [ ] New/changed components: unit tests, keyboard behavior tests where applicable, and a Storybook example
- [ ] Third-party behavior primitives are imported only from inside `packages/ui` (see ADR 0004) — none of their names are re-exported
- [ ] No secrets, credentials, or key material are committed

---

## How to Test

<!-- Steps for a reviewer to verify the change, e.g. via `pnpm storybook` or `pnpm playground` -->

## Notes / Screenshots (optional)
