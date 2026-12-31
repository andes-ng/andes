#!/usr/bin/env bash
# Brings the skills APM installs up to date after a checkout or a merge (lefthook). `apm install` needs the network and
# holds a machine-wide lock, so it only runs when what it installs from has changed, and a new worktree copies the result
# from the main one instead.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

git_dir=$(git rev-parse --absolute-git-dir)
common_dir=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
stamp="$git_dir/agent-files.stamp"
outputs=(.claude/skills .agents/skills apm_modules)
# Seconds. An install that never ends would keep the lock, and every other repository waiting for it.
limit=${AGENT_FILES_TIMEOUT:-300}

# One hash over the manifest, the lock and this repository's own skills and hooks.
inputs_key() {
  local paths
  paths=$(find apm.yml apm.lock.yaml .apm -type f | LC_ALL=C sort)
  { echo "$paths"; echo "$paths" | git hash-object --stdin-paths; } | git hash-object --stdin
}

has_skills() {
  [ -n "$(ls -A "$1/.claude/skills" 2>/dev/null)" ]
}

stamped() {
  [ -f "$1" ] && [ "$(cat "$1")" = "$2" ]
}

key=$(inputs_key)

if stamped "$stamp" "$key" && has_skills .; then
  exit 0
fi

main=$(dirname "$common_dir")

# Only into a worktree that has nothing yet: copying over an old install would keep skills that were since removed.
if ! has_skills . && stamped "$common_dir/agent-files.stamp" "$key" && has_skills "$main"; then
  for output in "${outputs[@]}"; do
    [ -d "$main/$output" ] || continue
    mkdir -p "$output"
    # -c clones on APFS, which is instant and takes no space; elsewhere it is not an option.
    cp -cR "$main/$output/." "$output/" 2>/dev/null || cp -R "$main/$output/." "$output/"
  done
else
  # APM is optional: only working with a coding agent needs it.
  command -v apm >/dev/null || exit 0
  rm -f "$stamp"
  # The checkout or merge has already happened, so a failure here is reported and does not fail it. With no stamp, the
  # next one tries again. The alarm outlives `exec`, and it ends the install when the time is up.
  if ! perl -e 'alarm shift; exec @ARGV' "$limit" apm install --frozen; then
    echo "agent-files: the skills are not up to date: 'apm install --frozen' failed or took over $limit seconds." >&2
    echo "agent-files: run it by hand to see why." >&2
    exit 0
  fi
fi

echo "$key" >"$stamp"
