# 13. APM installs the agent skills and hooks from one source

## Status

Accepted.

## Context

People use different coding agents, and each agent reads skills from its own folder. This repository kept its skills in
`.agents/skills` with a symlink for a second agent, nothing pinned the version of a skill written elsewhere, and no check
said the files an agent loads were the ones reviewed. A skill and a hook are code that runs on a contributor's machine.
[APM](https://github.com/microsoft/apm) gives them one source, a pinned version and an audit.

## Decision

- The skills and hooks this repository writes live in `.apm/`.
- `apm.yml` declares the supported agents, `claude` and `antigravity` (which reads `.agents/`). Another one is one word
  there.
- A skill from another repository is pinned to a full commit SHA: `emil-design-eng`, `animate`, `review-animations` and
  `break-ui` from `emilkowalski/skills`, and `impeccable`. They cover design and motion; a skill whose text or name points
  at a UI product stays out, because a public repository of a design system names none.
- The installed skills (`.claude/skills/`, `.agents/skills/`) and `apm_modules/` are not committed. The generated hook
  files are, so a clone is protected before anyone runs `apm install`.
- One script, `.apm/hooks/protect-secrets.py`, refuses an agent's call that names a secret file, for every agent.
- `AGENTS.md`, `CLAUDE.md` and the deny rules of `.claude/settings.json` stay hand-written; `apm compile` is not used.
- `.gitattributes` turns off APM's generated-file marking.
- lefthook runs `scripts/agent-files.sh` after a checkout and a merge. It runs `apm install --frozen` only when
  `apm.yml`, `apm.lock.yaml` or `.apm/` changed; a new worktree copies the installed files from the main one.
- The `agent-config` workflow installs from the lockfile and audits the files. It pins APM by version and SHA-256.

## Consequences

- A clone has no skills until `apm install` runs; the README says so. APM is optional for everything else.
- APM holds one lock for every repository on the machine, so the hook ends an install after five minutes. A failed one
  is reported and leaves the checkout in place.
- A copy from the main worktree is not audited again there; the `agent-config` workflow audits what is committed.
- The hook judges the text of a call. A script that opens a file itself, a glob or a recursive search gets through, so it
  does not replace keeping secrets out of the working tree. It also refuses a command that only mentions such a name.
- `.key` is also how code reads a property, so in a command a bare word ending in it (`event.key`) counts as a file only
  when the folder the call runs in holds it. This lets through a bare key name that is not there: in a revision
  (`git show HEAD:server.key`), after a change of folder (`cd certs && cat server.key`) or on another machine
  (`ssh host cat server.key`). A word with a folder in it, a path argument and every other secret name are refused,
  present or not.
- The secrets list is kept twice: in the hook and in the deny rules of `.claude/settings.json`.
- Moving an external skill to a newer version is a pull request that changes one SHA and `apm.lock.yaml`.

## Enforced by

`tools/architecture/src/secrets-hook.spec.ts` for what the hook refuses, `tools/architecture/src/agent-files.spec.ts`
for when the installed files are brought up to date, and the `agent-config` workflow, required on
`main`, for the installed files and the lockfile.
