/**
 * Narrows a value that a spec knows is present, and fails the spec with a readable message when
 * it is not.
 *
 * Why this exists: with `noUncheckedIndexedAccess`, `list[0]` and `map.get(key)` are
 * `T | undefined`. A spec that reads one has to say "this must exist"; a non-null assertion
 * (`!`) says it without a failure message and is banned, and `?.` hides a missing value behind a
 * later, unrelated assertion. `must()` fails at the line that was wrong.
 *
 * Internal to the unit tests: excluded from the library build in `tsconfig.lib.json`.
 */
export function must<T>(value: T | null | undefined, what = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(
      `Expected ${what} to be present, but it was ${String(value)}.`,
    );
  }
  return value;
}
