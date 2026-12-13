# Releasing Andes NG

How the four npm packages (`@andes-ng/tokens`, `@andes-ng/primitives`, `@andes-ng/ui`, `@andes-ng/testing`) get from a pull request to the public npm registry: what each workflow does, how to use it, and why it is built this way. The decision record is [ADR 0012](adr/0012-trunk-based-development-and-the-release-pipeline.md); this page is the manual.

## At a glance

- One long-lived branch, `main`. Every other branch is short-lived: `feature/`, `bugfix/` or `hotfix/`. Pull requests are squashed.
- The four packages share **one version**. A release is `X.Y.Z`, tagged `vX.Y.Z`.
- **Every merge to `main` is a release candidate**: `cd` verifies everything, publishes `X.Y.Z-rc.N` under the `rc` dist-tag, installs it from npm in an empty project and marks it `verified`.
- **A release is a candidate you promote**: run the `release` workflow with the candidate's version. It rebuilds that commit, publishes `X.Y.Z` under `latest`, tags it and creates the GitHub Release.
- Nothing is published until the repository variable `ENABLE_ANDES_PUBLISH` is `true`.

```
feature/x ──PR──► ci (affected checks, version plan) ──squash──► main
                                                                  │
                         cd: verify everything ─► publish 0.4.0-rc.37 (tag rc) ─► install from npm ─► verified
                                                                  │
                  release (by hand, 0.4.0-rc.37) ─► approval (environment npm) ─► rebuild ─► publish 0.4.0 (latest)
                                                                  └──► tag v0.4.0 + GitHub Release ─► changelog PR
```

## Using it

### Ship a change

```bash
git switch main && git pull
git switch -c feature/dialog-component      # short-lived: a day, two at most
# work, and add a version plan for a publishable change
pnpm nx release plan
git push -u origin feature/dialog-component  # open a pull request; its title is a Conventional Commit
```

`ci` runs the affected checks; merge with a squash once it is green. `cd` then publishes the next candidate.

### Release

1. Find the candidate in **Releases** (a pre-release named `vX.Y.Z-rc.N`, stage `verified`) or in the summary of the `cd` run.
2. Actions → **release** → Run workflow → `rc_version` = `X.Y.Z-rc.N`.
3. Approve the `npm` environment when the job `Publish the release` waits.
4. When it ends: `X.Y.Z` is under `latest`, `vX.Y.Z` is tagged, the GitHub Release exists, and a pull request `chore(release): changelog for X.Y.Z` is open (the release bot enables auto-merge).

To try a candidate anywhere: `npm i @andes-ng/ui@rc`, or `@X.Y.Z-rc.N` for an exact one.

### Choosing the version

`BASE_VERSION` (Settings → Secrets and variables → Actions → Variables) is the line being built. Raise it to start a new minor or major: `0.5.0` makes the next candidates `0.5.0-rc.N`. After a release, candidates move to the next patch by themselves, so nobody bumps a file. Use semver: a breaking public API or token change is a major (a minor while `0.x`), a new component or capability a minor, fixes a patch.

### Hotfix

Fix it on `main` first, with a test. If `main` already holds unreleased changes, create `hotfix/<name>` from the last release tag (`git switch -c hotfix/login vX.Y.Z`), cherry-pick the fix, and push. `cd` publishes the next patch's candidate; promote it as usual. The branch is not merged back; delete it.

### Roll back

Run the `rollback` workflow (Actions → rollback → Run workflow, from `main`) with the version that should be `latest` again, and optionally the bad version to deprecate. It moves the `latest` dist-tag of the four packages and approves through the `npm` environment. It does not delete anything: npm versions are immutable. Fix forward.

## What runs

| Event                  | Workflows                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------- |
| Pull request to `main` | `ci` (`verify` on the affected projects, `plan`), `pr-title`, `security`, `codeql` |
| Merge into `main`      | `cd` (`verify` on everything, then the candidate), `main-guard`, `storybook`       |
| Push to `hotfix/**`    | `cd`                                                                               |
| A tag `v*`             | `tag-guard`                                                                        |
| Schedule               | `security-daily` (dependency re-check), `codeql` (Mondays)                         |
| By hand                | `release`, `rollback`                                                              |

A draft pull request runs nothing until it is ready for review, and a newer push cancels the run in progress. A merge that changes only documentation publishes nothing.

### `verify` (reusable)

Called by `ci` (affected) and by `cd` (everything), so a pull request and the merged result run the same checks.

| Job       | Runs                                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quality` | the pipeline script tests, `format:check`, `lint typecheck test` (affected on a pull request), then `architecture` and `knip` over the whole repository |
| `build`   | the packages (affected on a pull request) and Storybook                                                                                                 |
| `result`  | does nothing itself: it is the **single required check**, so the list of real jobs can change without touching the rules                                |

### `cd`

| Job         | What it does                                                                                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verify`    | the checks above, on everything                                                                                                                                                                                                   |
| `prepare`   | computes the version with `.github/scripts/version.sh` and reads `ENABLE_ANDES_PUBLISH`                                                                                                                                           |
| `candidate` | environment `npm-rc`. Builds once, records a hash of the files to publish, stamps `X.Y.Z-rc.N` on the packages (in the runner only, nothing is committed), publishes under `rc` and records the candidate as a GitHub pre-release |
| `install`   | in an empty project: installs the four packages at the candidate version from npm, checks each resolves to exactly that version, runs `npm audit signatures`                                                                      |
| `ready`     | marks the candidate `verified`                                                                                                                                                                                                    |

### `release`

| Job         | What it does                                                                                                                                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prepare`   | publishing must be on; the candidate must exist, be `verified`, not be released yet, and its commit must be on `main` or a hotfix branch                                                                                |
| `promote`   | environment `npm` (approval, `main` only). Checks out the candidate's commit, rebuilds, compares the file hash (a mismatch is a warning), stamps `X.Y.Z`, publishes under `latest`, tags and creates the GitHub Release |
| `changelog` | the release bot writes the changelog from the version plans, removes them, and opens a pull request into `main`                                                                                                         |

### Guards

| Workflow     | Checks                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| `pr-title`   | the title is a Conventional Commit, subject up to 72 characters (the squash commit takes it)               |
| `main-guard` | a commit reached `main` through a pull request, and no force push                                          |
| `tag-guard`  | a release tag is `vX.Y.Z` or `vX.Y.Z-rc.N`, is never moved or deleted, and is on `main` or a hotfix branch |

### Scripts (`.github/scripts`)

| Script                     | Purpose                                                                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `version.sh`               | `<version> <candidate> <tag>` for the commit being built. Tested by `tests/version.test.sh`                                                                                            |
| `candidate.sh`             | The bookkeeping of candidates through `gh`: `create` and `mark` (the pre-release record), `get`, `final`, `pr` and `automerge`                                                         |
| `content-hash.sh`          | One hash over every file the four packages would publish, ignoring `package.json` (the only file that carries the version)                                                             |
| `publish.sh`               | `publish.sh <dist-tag>`: publishes the four packages with `npm publish --provenance --access public`, skipping any version already on npm, so a re-run after a partial failure is safe |
| `check-single-version.mjs` | Fails when the lockfile holds two copies of a framework package                                                                                                                        |
| `open-component-pr.sh`     | Opens the pull request of a component branch against `main`, or its base while that is unmerged                                                                                        |

### How a candidate is recorded

The GitHub pre-release `vX.Y.Z-rc.N` carries a JSON block in its body: version, candidate, commit, file hash, build number, run URL and a `stage` (`pending` until the install check passes, then `verified`). The release reads it back; there is no other state.

## Guarantees

- A candidate is built only from a commit that passed `verify` on the merged result.
- Only a **verified** candidate can be promoted, and only from its own commit: whatever landed on `main` afterwards is not in the release.
- Publishing the final version needs a human approval (`npm` environment, `main` only).
- Packages are published with provenance (the npm page links to the commit and workflow that built them).
- Versions on npm are immutable; a rollback is a dist-tag move.

## Decisions

| Decision                                                                       | Why                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **One version for all four packages**, tags `vX.Y.Z`                           | `ui` needs tokens and primitives of the same generation; consumers get one number instead of a compatibility matrix                                                        |
| **Exact versions between our packages** (`ui` depends on `0.2.0`, not a range) | A range like `>=0.0.1 <1.0.0` does not match `0.2.0-rc.1`, so a candidate would not install                                                                                |
| **Candidates are real npm versions under the `rc` dist-tag**                   | You can install exactly what will ship, from the real registry, before it ships. `latest` never moves for a candidate                                                      |
| **Final = rebuild of the candidate's commit, not a promotion of its tarball**  | An npm tarball carries its version inside `package.json`, so `0.2.0-rc.3` cannot become `0.2.0` without changing the artifact. The commit proves the sources are identical |
| **The file-hash mismatch is a warning, not an error**                          | The commit is the real gate; a non-deterministic build tool should not block a release                                                                                     |
| **`cd` and `release` are separate files, both publish**                        | npm trusted publishing binds a package to one workflow file: bind it to `cd.yml` for candidates and `release.yml` for finals, or keep `NPM_TOKEN` (see the setup)          |
| **Two environments** `npm-rc` and `npm`                                        | Different approval: candidates are automatic from `main` and `hotfix/**`, a final needs a person, from `main`                                                              |
| **`Verified` as the single required check**                                    | Branch protection names one check; adding or renaming jobs never breaks the rules                                                                                          |
| **A release bot (GitHub App) opens the changelog pull request**                | Pull requests opened with `GITHUB_TOKEN` do not start workflows, so their checks would never run                                                                           |
| **Squash merges**                                                              | One commit per pull request on `main`; the squash takes the checked title                                                                                                  |
| **Public npm registry (`@andes-ng`)**                                          | The packages are MIT and public; provenance and tokenless publishing need the public registry                                                                              |
| **`./node_modules/.bin/nx` after stamping the version**                        | `pnpm exec` re-validates the workspace first, and after the version is stamped the manifests no longer match the lockfile                                                  |
| **`npm publish` through `publish.sh`, not `nx release publish`**               | `nx release publish` uses the package manager it detects (pnpm), which ignored the provenance setting: `0.1.0` went out without provenance                                 |
| **npm 11 installed into a temporary prefix and put on `PATH`**                 | Tokenless publishing and provenance need npm 11.5 or newer; a global install needs write access the hosted runners do not give                                             |

## Configuration

These are settings, not code. The values marked _placeholder_ must be replaced with the real ones.

### Environments

| Environment    | Used by                                 | Deployment branches | Protection                                           | Secrets                     |
| -------------- | --------------------------------------- | ------------------- | ---------------------------------------------------- | --------------------------- |
| `npm-rc`       | `cd` job `candidate`                    | `main`, `hotfix/**` | none (automatic)                                     | `NPM_TOKEN` _(placeholder)_ |
| `npm`          | `release` job `promote`, and `rollback` | `main`              | required reviewer: `jhosepmyr` (self-review allowed) | `NPM_TOKEN` _(placeholder)_ |
| `github-pages` | `storybook`                             | `main`              | none                                                 |                             |

### Variables and secrets (repository)

| Name                      | Kind                         | What to put                                                                                                            |
| ------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `ENABLE_ANDES_PUBLISH`    | variable                     | `true` when the setup below is done. While not `true`, `ci` and `cd`'s `verify` run and nothing is published or tagged |
| `BASE_VERSION`            | variable                     | The line being built, `X.Y.Z`. Defaults to `0.1.0`; once released, candidates move to the next patch by themselves     |
| `RELEASE_APP_ID`          | variable                     | App ID of the release GitHub App                                                                                       |
| `RELEASE_APP_PRIVATE_KEY` | secret                       | The App's private key (PEM)                                                                                            |
| `NPM_TOKEN`               | secret, in both environments | A granular npm access token with publish rights on the `@andes-ng` scope                                               |
| `CODEQL_ENABLED`          | variable                     | `true` to run CodeQL                                                                                                   |

### Repository and rulesets

| Setting                | Value                                                                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default branch         | `main`                                                                                                                                                                                                  |
| Merge                  | squash only; delete the branch when merged; allow auto-merge                                                                                                                                            |
| Ruleset on `main`      | no deletion, no force push, pull request required, required checks `verify / Verified`, `Version plan`, `Pull request title` and the jobs of `security` (the dependency review once its variable is on) |
| Ruleset on `hotfix/**` | no deletion, no force push                                                                                                                                                                              |
| Tag ruleset `v*`       | no deletion, no update                                                                                                                                                                                  |

## One-time setup you still have to do

`scripts/setup-github.sh` walks through all of it (steps 1 to 6 below, the rulesets and the environments) and applies the GitHub settings with `gh` after each confirmation; run it as an organization admin with `gh auth login` done. It stops at the steps only a person can do on npmjs.com.

1. **npm organization.** Create the `andes-ng` organization on npmjs.com (the scope must exist before the first publish).
2. **Release GitHub App.** Create a GitHub App owned by the `andes-ng` organization with repository permissions _Contents: read & write_ and _Pull requests: read & write_; install it on this repository. Put its App ID in `RELEASE_APP_ID` and a generated private key in `RELEASE_APP_PRIVATE_KEY`.
3. **npm token.** Create a granular access token that can publish `@andes-ng/*` and set `NPM_TOKEN` in **both** environments.
4. **First publish.** Set `ENABLE_ANDES_PUBLISH` to `true` and let a merge to `main` publish a candidate. The first publish of each package has to use the token because a package must exist before a trusted publisher can be attached.
5. **Tokenless publishing (after the first publish).** For each of the four packages on npmjs.com, add two trusted publishers: GitHub Actions, organization `andes-ng`, repository `andes`, workflow `cd.yml`, and the same with workflow `release.yml`. Then delete `NPM_TOKEN` from both environments. Check that npm accepts two publishers per package; if it accepts one, keep `NPM_TOKEN` for the final release.
6. **Move the repository to trunk-based development.** `main` must first contain what `develop` has (`git push origin develop:main` is a fast-forward while `main` has nothing `develop` lacks). Then set `main` as the default branch, apply the rulesets above, retarget the open pull requests from `develop` to `main`, and delete `develop` once nothing points to it.

## When something fails

| Symptom                                                                                   | Cause                                                       | Fix                                                                                                          |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `candidate` is skipped                                                                    | `ENABLE_ANDES_PUBLISH` is not `true`                        | Set it                                                                                                       |
| `version.sh: a hotfix must be created from the last release tag`                          | The hotfix branch does not contain the last release         | Create it from the tag                                                                                       |
| `Release bot not configured`                                                              | `RELEASE_APP_ID` or `RELEASE_APP_PRIVATE_KEY` is empty      | Fill them in                                                                                                 |
| Publish fails with `E401` / `ENEEDAUTH`                                                   | `NPM_TOKEN` is the placeholder or expired                   | Replace it in the environment, re-run the failed job                                                         |
| Publish fails with `E403` and `You cannot publish over the previously published versions` | The version already exists on npm                           | A re-run after a partial publish skips what is already published; for a final version publish the next patch |
| `release` fails with `is 'pending', not 'verified'`                                       | The install check of the candidate did not finish or failed | Open the `cd` run of that candidate, fix, and promote a newer candidate                                      |
| `release` fails with `v… is already released`                                             | The version is out                                          | Promote a newer candidate, or a hotfix                                                                       |
| `install` fails on `npm audit signatures`                                                 | Provenance or registry signatures not available yet         | Re-run after a minute; check `id-token: write` and that the repository is public                             |
| `release` waits forever                                                                   | Nobody approved the `npm` environment                       | Open the run → _Review deployments_ → approve                                                                |
| A bad candidate was published                                                             | —                                                           | Merge a fix (the next `rc.N`), or `npm deprecate`; versions cannot be deleted after 72 hours                 |

Re-running failed jobs keeps the same candidate number (it is the run number) and skips the publish step when that version is already on npm.

## How it was tested

- **`actionlint` and `shellcheck`** over every workflow and script.
- **`.github/scripts/tests/version.test.sh`** against a throwaway git repository: the base is built, a released base moves to the next patch, a hotfix builds the patch after the last release and refuses a branch that does not contain it, a malformed base is refused (8 checks), and `guards.test.sh` runs the scripts of `tag-guard` and `main-guard` against a throwaway repository and a fake `gh` (12 checks; moving a tag and a force push are refused). `verify` runs it on every pull request.

Not covered, because they need the real services: the GitHub App token, publishing to npmjs.com (token, OIDC, provenance), `npm audit signatures` against npm's signatures, the environment approval, and the release and pull request API calls. The first real release is the final test: use a throwaway `BASE_VERSION` first.
