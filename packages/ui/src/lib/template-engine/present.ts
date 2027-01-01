/**
 * Reads a value the surrounding code has already proven to exist, such as an index inside the
 * bounds of its own list. The compiler cannot follow that proof, so it is checked here: a broken
 * assumption throws where it happens instead of travelling on as `undefined`.
 */
export function present<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error('Expected a value that is missing.');
  }
  return value;
}
