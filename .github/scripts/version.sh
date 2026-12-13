#!/usr/bin/env bash
# Prints "<version> <candidate> <tag>" for the release candidate of the commit being built.
#
#   BASE_VERSION=0.4.0 REF_NAME=main RUN_NUMBER=12 version.sh   ->   0.4.0 0.4.0-rc.12 v0.4.0-rc.12
#
# The base version is the line being built (repository variable BASE_VERSION). Once the base has been
# released, candidates move on to the next patch by themselves, so nobody bumps a file after a release.
# A hotfix always builds the patch after the last release, and must start from that release's tag.
set -euo pipefail

die() { echo "version.sh: $*" >&2; exit 1; }

base="${BASE_VERSION:?BASE_VERSION is required}"
ref="${REF_NAME:?REF_NAME is required}"
run="${RUN_NUMBER:?RUN_NUMBER is required}"
semver='^[0-9]+\.[0-9]+\.[0-9]+$'

[[ "$base" =~ $semver ]] || die "BASE_VERSION must be X.Y.Z, got: $base"
[[ "$run" =~ ^[0-9]+$ ]] || die "RUN_NUMBER must be a number, got: $run"

hotfix=false
[[ "$ref" == hotfix/* ]] && hotfix=true

last=$(git tag --list 'v[0-9]*' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sed 's/^v//' | sort -V | tail -1 || true)

if [ -n "$last" ]; then
  if [ "$hotfix" = true ] && ! git merge-base --is-ancestor "v${last}" HEAD; then
    die "a hotfix must be created from the last release tag v${last}"
  fi
  IFS=. read -r major minor patch <<<"$last"
  next="${major}.${minor}.$((10#$patch + 1))"
  if [ "$hotfix" = true ] || [ "$(printf '%s\n%s\n' "$base" "$next" | sort -V | tail -1)" = "$next" ]; then
    base="$next"
  fi
elif [ "$hotfix" = true ]; then
  die "a hotfix needs an existing release tag vX.Y.Z"
fi

echo "${base} ${base}-rc.${run} v${base}-rc.${run}"
