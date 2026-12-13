import { booleanAttribute } from '@angular/core';

const isDigits = (text: string | undefined): boolean =>
  text !== undefined &&
  text.length > 0 &&
  [...text].every((c) => c >= '0' && c <= '9');

/** Digits with at most one fractional part (`12`, `12.5`), without a sign or an exponent. */
function isPlainDecimal(text: string): boolean {
  const [whole, fraction, ...extra] = text.split('.');
  return (
    extra.length === 0 &&
    isDigits(whole) &&
    (fraction === undefined || isDigits(fraction))
  );
}

/**
 * Input transform for `matchTriggerWidth`: a number (or numeric string) is a panel width
 * in px, `undefined`/`null` stay unset, and anything else goes through `booleanAttribute`.
 */
export function matchTriggerWidthAttribute(
  value: unknown,
): boolean | number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string' && isPlainDecimal(value.trim())) {
    return Number(value);
  }
  return booleanAttribute(value);
}
