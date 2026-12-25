#!/usr/bin/env bash
# Proves the accessibility gate can close: the story tests, pointed at a button with no name,
# have to fail, and fail for that reason. A gate that passes everything looks the same as one
# that works until something shows it the difference.
set -euo pipefail

cd "$(dirname "$0")/../.."

if output=$(ANDES_A11Y_PROOF=1 pnpm exec vitest run \
  --config packages/ui/vitest.storybook.config.mts 2>&1); then
  echo "$output"
  echo "The story tests passed with an unnamed button: the accessibility gate is open." >&2
  exit 1
fi

if ! grep -q 'button-name' <<<"$output"; then
  echo "$output"
  echo "The story tests failed for another reason than the unnamed button." >&2
  exit 1
fi

grep -E 'button-name|Tests +' <<<"$output"
echo "The accessibility gate fails on an unnamed button, as it should."
