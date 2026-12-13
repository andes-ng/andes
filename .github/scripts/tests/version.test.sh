#!/usr/bin/env bash
# version.sh against a throwaway git repository: what it answers is what the cd workflow will publish.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failures=0

check() {
  local name="$1" expected="$2" actual="$3"
  if [ "$expected" = "$actual" ]; then echo "PASS $name"; else echo "FAIL $name: expected '$expected', got '$actual'"; failures=$((failures + 1)); fi
}

run() { (cd "$work" && "$here/version.sh" 2>&1 || true); }
empty() { git -C "$work" -c user.email=test@example.com -c user.name=test commit -q --allow-empty -m "$1"; }

git init -q -b main "$work"
empty first

export REF_NAME=main RUN_NUMBER=12 BASE_VERSION=0.4.0
check "no release yet: the base is built" "0.4.0 0.4.0-rc.12 v0.4.0-rc.12" "$(run)"

git -C "$work" tag v0.3.0
check "a base ahead of the last release is kept" "0.4.0 0.4.0-rc.12 v0.4.0-rc.12" "$(run)"

BASE_VERSION=0.3.0
check "a released base moves to the next patch" "0.3.1 0.3.1-rc.12 v0.3.1-rc.12" "$(run)"

git -C "$work" tag v0.3.1-rc.9
check "a candidate tag is not a release" "0.3.1 0.3.1-rc.12 v0.3.1-rc.12" "$(run)"

REF_NAME=hotfix/login
check "a hotfix from the last release builds the next patch" "0.3.1 0.3.1-rc.12 v0.3.1-rc.12" "$(run)"

BASE_VERSION=0.9.0
check "a hotfix ignores a base that is ahead" "0.3.1 0.3.1-rc.12 v0.3.1-rc.12" "$(run)"

empty second
git -C "$work" tag v0.3.5
git -C "$work" switch -q --detach v0.3.0
empty diverged
check "a hotfix that does not contain the last release is refused" "version.sh: a hotfix must be created from the last release tag v0.3.5" "$(run)"

BASE_VERSION=banana REF_NAME=main
check "a malformed base is refused" "version.sh: BASE_VERSION must be X.Y.Z, got: banana" "$(run)"

if [ "$failures" -gt 0 ]; then echo "$failures check(s) failed"; exit 1; fi
echo "all checks passed"
