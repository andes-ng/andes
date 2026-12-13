#!/usr/bin/env bash
# The scripts of tag-guard and main-guard, taken from the workflows themselves, run against a throwaway git
# repository and a fake `gh`. What they answer to each event is what the workflows will do on GitHub.
# shellcheck disable=SC2016,SC2034 # each check is a single-quoted condition that `eval` expands, and it reads $A, $B, $H, $O and $zero
set -euo pipefail

here="$(cd "$(dirname "$0")/../../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failures=0
zero=0000000000000000000000000000000000000000

check() {
  if eval "$2"; then echo "PASS $1"; else echo "FAIL $1"; failures=$((failures + 1)); fi
}

extract() {
  python3 - "$1" "$2" <<'PY'
import sys, yaml
doc = yaml.safe_load(open(sys.argv[1]))
steps = doc["jobs"]["guard"]["steps"]
print(next(s["run"] for s in steps if s.get("name") == sys.argv[2]))
PY
}
extract "$here/.github/workflows/tag-guard.yml" "Check the release tag" > "$work/tag.sh"
extract "$here/.github/workflows/main-guard.yml" "Check how the commit reached the branch" > "$work/main.sh"

mkdir -p "$work/bin"
cat > "$work/bin/gh" <<'SH'
#!/usr/bin/env bash
echo "gh $*" >> "$GH_LOG"
case "$*" in
  *"/pulls"*)
    if [ -n "${FAKE_PR_SEQUENCE:-}" ] && [ -s "$FAKE_PR_SEQUENCE" ]; then
      head -n 1 "$FAKE_PR_SEQUENCE"; sed -i.bak '1d' "$FAKE_PR_SEQUENCE"; rm -f "$FAKE_PR_SEQUENCE.bak"
    else
      echo "${FAKE_PR_COUNT:-0}"
    fi ;;
esac
SH
chmod +x "$work/bin/gh"
: > "$work/gh.log"

repo="$work/repo"
git init -q "$repo"
git_in() { git -C "$repo" -c user.email=t@example.com -c user.name=tester "$@"; }
git_in commit -q --allow-empty -m a; git -C "$repo" rev-parse HEAD > "$work/A"
git_in commit -q --allow-empty -m b; git -C "$repo" rev-parse HEAD > "$work/B"
git -C "$repo" update-ref refs/remotes/origin/main "$(cat "$work/B")"
git -C "$repo" checkout -q -b side "$(cat "$work/A")"
git_in commit -q --allow-empty -m hotfix; git -C "$repo" rev-parse HEAD > "$work/H"
git -C "$repo" update-ref refs/remotes/origin/hotfix/fix "$(cat "$work/H")"
git -C "$repo" checkout -q --orphan lonely
git_in commit -q --allow-empty -m orphan; git -C "$repo" rev-parse HEAD > "$work/O"
A="$(cat "$work/A")"; B="$(cat "$work/B")"; H="$(cat "$work/H")"; O="$(cat "$work/O")"

tag() { # event tag before after
  (cd "$repo" && env PATH="$work/bin:$PATH" GH_LOG="$work/gh.log" REPO=andes-ng/andes EVENT="$1" TAG="$2" BEFORE="$3" AFTER="$4" bash "$work/tag.sh") > "$work/out" 2>&1
}
main() { # forced before after prs [sequence-file]
  (cd "$repo" && env PATH="$work/bin:$PATH" GH_LOG="$work/gh.log" REPO=andes-ng/andes BRANCH=main FORCED="$1" BEFORE="$2" AFTER="$3" FAKE_PR_COUNT="$4" FAKE_PR_SEQUENCE="${5:-}" RETRY_SECONDS=0 bash "$work/main.sh") > "$work/out" 2>&1
}

echo "--- tag-guard"
check "a new release tag on main passes" 'tag push refs/tags/v1.2.3 $zero $B'
check "a new candidate tag on a hotfix branch passes" 'tag push refs/tags/v1.2.4-rc.7 $zero $H'
check "a tag that is not a version is refused" '! tag push refs/tags/v1 $zero $B && grep -q "is not vMAJOR" "$work/out"'
check "a tag on a commit outside main and the hotfix branches is refused" '! tag push refs/tags/v1.2.5 $zero $O && grep -q "not part of main" "$work/out"'
: > "$work/gh.log"
check "a moved tag fails the run and is put back where it was" '! tag push refs/tags/v1.0.0 $A $B && grep -q "PATCH repos/andes-ng/andes/git/refs/tags/v1.0.0 -f sha=$A -F force=true" "$work/gh.log"'
: > "$work/gh.log"
check "a deleted tag fails the run and nothing is rewritten" '! tag delete v1.0.0 $zero $zero && grep -q "was deleted" "$work/out" && ! grep -q PATCH "$work/gh.log"'
check "a tag event that names the same commit passes" 'tag push refs/tags/v1.2.3 $B $B'

echo "--- main-guard"
check "a branch that was just created passes" 'main false $zero $B 0'
check "a force push fails and says how to restore it" '! main true $A $B 1 && grep -q "Force push" "$work/out" && grep -q "force-with-lease" "$work/out"'
check "a commit that came from a pull request passes" 'main false $A $B 1'
printf '0\n0\n1\n' > "$work/seq"
check "a squash merge whose pull request is not indexed yet passes once it appears" 'main false $A $B 0 "$work/seq" && [ "$(grep -c "/pulls" "$work/gh.log")" -ge 3 ]'
: > "$work/gh.log"
check "a commit with no pull request fails after retrying" '! main false $A $B 0 && grep -q "without a pull request" "$work/out" && [ "$(grep -c "/pulls" "$work/gh.log")" -eq 6 ]'

if [ "$failures" -gt 0 ]; then echo "$failures check(s) failed" >&2; exit 1; fi
echo "all checks passed"
