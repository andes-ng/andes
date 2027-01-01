#!/usr/bin/env bash
# Checks what a consumer would install, on the build output: `publint` for the package.json and the files, and
# `are-the-types-wrong` for how the types resolve under each module resolution mode. Run after `pnpm build`.
# `tokens` ships CSS files next to its entry point, which the types checker cannot resolve by design, so it is
# checked by publint only.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# The component pages an agent or a person reads from node_modules travel with the package.
[ -f dist/packages/ui/docs/index.md ] || [ ! -d dist/packages/ui ] || { echo "package-check: dist/packages/ui has no docs/index.md" >&2; exit 1; }

for dir in packages/tokens dist/packages/primitives dist/packages/ui dist/packages/testing; do
  [ -d "$dir" ] || { echo "package-check: $dir is missing; run pnpm build first" >&2; exit 1; }
  echo "publint $dir"
  pnpm exec publint "$dir" --level suggestion --strict
done

for dir in dist/packages/primitives dist/packages/ui dist/packages/testing; do
  echo "attw $dir"
  pnpm exec attw --pack "$dir" --profile esm-only --format ascii
done
