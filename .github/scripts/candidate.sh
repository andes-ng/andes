#!/usr/bin/env bash
# The record of a release candidate. Each candidate is a GitHub pre-release whose notes carry a JSON
# record (commit, content hash, stage), so the release workflow can find what was verified.
#
#   create <file>            write or replace the pre-release described by the JSON file; prints its URL
#   mark <tag> <stage>       set the stage of a candidate (pending, verified); prints the record
#   get <tag>                print the record of a candidate
#   final <file> <sha>       tag the release and publish its GitHub Release; prints its URL
#   pr <head> <base> <title> <file>   open or update a pull request; prints its URL, empty if nothing to merge
#   automerge <url>          turn auto-merge on if the repository allows it
set -euo pipefail

die() { echo "candidate.sh: $*" >&2; exit 1; }

record_of() {
  # shellcheck disable=SC2016 # the backticks are the literal Markdown fence around the record
  gh release view "$1" --json body --jq .body | sed -n '/^```json$/,/^```$/p' | sed '1d;$d'
}

body_of() {
  printf 'Release candidate record (do not edit).\n\n```json\n'
  jq -S . "$1"
  printf '```\n'
}

cmd_create() {
  local file="$1" tag commit notes
  tag=$(jq -r .tag "$file"); commit=$(jq -r .commit "$file")
  notes=$(mktemp); body_of "$file" > "$notes"
  if gh release view "$tag" >/dev/null 2>&1; then
    gh release edit "$tag" --notes-file "$notes" --prerelease >/dev/null
  else
    gh release create "$tag" --target "$commit" --prerelease --title "$tag" --notes-file "$notes" >/dev/null
  fi
  gh release view "$tag" --json url --jq .url
}

cmd_mark() {
  local tag="$1" stage="$2" file notes
  file=$(mktemp); notes=$(mktemp)
  record_of "$tag" | jq --arg stage "$stage" '.stage = $stage' > "$file"
  body_of "$file" > "$notes"
  gh release edit "$tag" --notes-file "$notes" >/dev/null
  cat "$file"
}

cmd_get() {
  local json
  json=$(record_of "$1")
  [ -n "$json" ] || die "no release candidate record for $1"
  echo "$json"
}

cmd_final() {
  local file="$1" sha="$2" version
  version=$(jq -r .version "$file")
  gh release create "v$version" --target "$sha" --title "v$version" --generate-notes --latest >/dev/null
  gh release view "v$version" --json url --jq .url
}

cmd_pr() {
  local head="$1" base="$2" title="$3" file="$4" number
  if [ "$(gh api "repos/$GITHUB_REPOSITORY/compare/$base...$head" --jq .ahead_by)" = 0 ]; then echo ""; return; fi
  number=$(gh pr list --head "$head" --base "$base" --state open --json number --jq '.[0].number // empty')
  if [ -n "$number" ]; then
    gh pr edit "$number" --title "$title" --body-file "$file" >/dev/null
    gh pr view "$number" --json url --jq .url
  else
    gh pr create --head "$head" --base "$base" --title "$title" --body-file "$file"
  fi
}

cmd_automerge() {
  if gh pr merge "$1" --auto --squash >/dev/null 2>&1; then echo "auto-merge on"; else echo "auto-merge unavailable"; fi
}

sub="${1:-}"; shift || true
case "$sub" in
  create) cmd_create "$@" ;;
  mark) cmd_mark "$@" ;;
  get) cmd_get "$@" ;;
  final) cmd_final "$@" ;;
  pr) cmd_pr "$@" ;;
  automerge) cmd_automerge "$@" ;;
  *) die "unknown command '$sub'" ;;
esac
