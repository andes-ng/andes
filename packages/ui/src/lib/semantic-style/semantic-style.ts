/** A map of CSS declarations. Keys are camelCase or kebab-case (or `--custom`), values a string
 * or a number (a bare number gets `px`, except for properties that take a plain number). */
export type AndesStyleMap = Readonly<Record<string, string | number>>;

/** Properties whose number is not a length. */
const UNITLESS = new Set([
  'opacity',
  'font-weight',
  'line-height',
  'z-index',
  'flex',
  'flex-grow',
  'flex-shrink',
  'order',
  'scale',
  'zoom',
]);

/**
 * Normalises a style map for Angular's `[style]` binding: kebab-case keys, `px` on bare numbers.
 * `null` when there is nothing to apply, so the binding is dropped.
 */
export function toStyleMap(
  style: AndesStyleMap | null | undefined,
): Record<string, string> | null {
  if (!style) {
    return null;
  }
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(style)) {
    const name = key.startsWith('--')
      ? key
      : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    result[name] =
      typeof value === 'number' && value !== 0 && !UNITLESS.has(name)
        ? `${value}px`
        : String(value);
  }
  return result;
}

/** Resolves an object-or-function semantic input to its object. */
export function resolveSemantic<T, I>(
  value: T | ((info: I) => T | null | undefined) | undefined,
  info: I,
): T | undefined {
  const resolved =
    typeof value === 'function'
      ? (value as (info: I) => T | null | undefined)(info)
      : value;
  return resolved ?? undefined;
}
