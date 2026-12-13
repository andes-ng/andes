#!/usr/bin/env bash
# Branch names: main, or feature/*, bugfix/*, hotfix/* with a short description.
# Dependabot branches follow the same rule, because dependabot.yml sets their prefix to feature. A detached
# head passes. The check is a convention; a repository ruleset can enforce it on the server.
set -euo pipefail

branch="${1:-$(git rev-parse --abbrev-ref HEAD)}"
pattern='^(main|(feature|bugfix|hotfix)/[A-Za-z0-9][A-Za-z0-9._/-]*)$'

if [ "$branch" = HEAD ] || [[ "$branch" =~ $pattern ]]; then
  exit 0
fi

echo "Branch name rejected: '$branch'" >&2
echo "Expected: main, feature/<description>, bugfix/<description> or hotfix/<description> (see .github/CONTRIBUTING.md)" >&2
exit 1
