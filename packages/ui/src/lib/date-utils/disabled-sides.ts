import { booleanAttribute } from '@angular/core';

/**
 * `disabled` accepts a boolean or a per-side `[start, end]` pair. Each entry of a
 * pair goes through `booleanAttribute`, so `['true', '']` reads as `[true, true]`.
 */
export function coerceDisabledSides(
  value: unknown,
): boolean | readonly [boolean, boolean] {
  if (Array.isArray(value)) {
    return [booleanAttribute(value[0]), booleanAttribute(value[1])];
  }
  return booleanAttribute(value);
}
