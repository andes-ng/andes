# 12. Trunk-based development, and a pipeline that reads as ci, cd and release

## Status

Accepted. Supersedes the branching and the publishing flow of ADR 0009 (`develop`, `release/X.Y.Z`, the release pull request and the back-merge). Lockstep versions, exact sibling dependencies, the public registry and provenance from that ADR stand.

## Context

ADR 0009 used Gitflow: features into `develop`, a `release/X.Y.Z` branch per release, a release pull request into `main`, and a back-merge. Four workflows had to agree on which branch means what, the pull request checks had exemptions for each kind of branch (`release/**`, `hotfix/**`, `main`), and every fix made during a release was merged twice.

The safety of a release does not come from the branch topology. It comes from the pipeline: a candidate is built once from a commit that passed every check, installed from the real registry, and only that candidate is promoted.

## Decision

**One long-lived branch, `main`.** Work happens on short-lived `feature/`, `bugfix/` and `hotfix/` branches, merged by pull request with a squash. There is no `develop`, no `release/*` and no back-merge. Unfinished work merges behind a flag, or the change is split.

**Three workflows, one job each at the top level, in the order a change travels:**

| Moment                                  | Workflow  | What runs                                                                                                                                                              | Publishes                    |
| --------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Pull request to `main`                  | `ci`      | `verify` on the affected projects, and the version plan check                                                                                                          | Nothing; no secrets reach it |
| Merge to `main`, or push to `hotfix/**` | `cd`      | `verify` on everything, then the candidate `X.Y.Z-rc.N` under the `rc` dist-tag, installed from npm in an empty project, then marked `verified`                        | The candidate                |
| By hand                                 | `release` | Checks the candidate is `verified`, rebuilds its commit, publishes `X.Y.Z` under `latest`, tags `vX.Y.Z`, creates the GitHub Release, opens the changelog pull request | The release                  |

`verify` is a reusable workflow (`verify.yml`) called by `ci` and by `cd`, so a pull request and the merged result run the same checks: format, lint, types, tests, the architecture rules (ADR 0011), unused code, the accessibility audit of every story, the packages and Storybook.

**Version.** `BASE_VERSION` (a repository variable) names the line being built. When it has already been released, candidates move to the next patch by themselves; a hotfix always builds the patch after the last release and must start from that release's tag. `N` is the run number, so a candidate version never repeats. `.github/scripts/version.sh` holds this logic and `.github/scripts/tests/version.test.sh` proves it.

**Release.** `release` takes `rc_version`. It refuses a candidate that is not `verified`, that is already released, or whose commit is not on `main` or a hotfix branch. It checks out that commit, not the head of `main`. The rebuild is not guaranteed bit-identical to the candidate (an npm tarball carries its version), so a different file hash is a warning while the commit is the gate.

**Guards.** `pr-title` (the squash commit takes the title), `main-guard` (a commit must come from a pull request, no force push), `tag-guard` (release tags are well formed, never moved or deleted, and on `main` or a hotfix), `security` and `security-daily`.

**Hotfix.** Made on `main` first, with a test. When `main` holds unreleased changes, cherry-pick it to `hotfix/<name>` created from the last release tag. Its push publishes the next patch's candidate; promote it as usual. The branch is not merged back and is deleted.

**Settings, not code.** Branches are deleted on merge (repository setting). `main` is protected: pull request required, squash only, required checks `verify / Verified`, `Version plan`, `Pull request title` and the secret, SAST, filesystem, `pnpm audit` and dependency review jobs of `security`.

## Consequences

- Every merge to `main` publishes an rc version on npm. Versions are immutable and cannot be deleted after 72 hours, so the registry grows by one version per merge. The `rc` dist-tag always points to the latest one. Setting `ENABLE_ANDES_PUBLISH` to anything other than `true` turns publishing off.
- Component branches no longer wait for a release branch: they merge into `main` and ship in the next candidate. A branch stacked on another (`.github/component-stacks.txt`) is rebased onto `main` after its base is squashed (`git rebase --onto main <old-base>`).
- The changelog is written after the release, by a pull request opened by the release bot, instead of before it on a release branch. Version plans stay required on pull requests.
- The release GitHub App is still needed: pull requests opened with `GITHUB_TOKEN` start no workflows, so their required checks would never run.
- The pipeline's GitHub side (environments, the App, npm trusted publishing) is checked by running it once with a throwaway version.

## Sources

- trunkbaseddevelopment.com, _Short-lived feature branches_. <https://cn.trunkbaseddevelopment.com/short-lived-feature-branches/>
- Farley, _The Deployment Pipeline_, 2007: the pipeline starts at every check-in, each one a viable release candidate. <https://continuousdelivery.com/wp-content/uploads/2010/01/The-Deployment-Pipeline-by-Dave-Farley-2007.pdf>
- [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
- [Reusing workflows (GitHub Docs)](https://docs.github.com/en/actions/sharing-automations/reusing-workflows)
