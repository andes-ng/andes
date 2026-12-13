import { matchTriggerWidthAttribute } from './match-trigger-width';

describe('matchTriggerWidthAttribute', () => {
  it('reads a number as a panel width in px', () => {
    expect(matchTriggerWidthAttribute(240)).toBe(240);
  });

  it('reads a numeric string as a panel width in px', () => {
    expect([
      matchTriggerWidthAttribute('240'),
      matchTriggerWidthAttribute(' 12.5 '),
    ]).toEqual([240, 12.5]);
  });

  it('does not read a signed, exponent or malformed number as a width', () => {
    expect([
      matchTriggerWidthAttribute('-5'),
      matchTriggerWidthAttribute('1e3'),
      matchTriggerWidthAttribute('1.2.3'),
      matchTriggerWidthAttribute('.5'),
      matchTriggerWidthAttribute('5.'),
    ]).toEqual([true, true, true, true, true]);
  });

  it('keeps an unset value unset', () => {
    expect([
      matchTriggerWidthAttribute(undefined),
      matchTriggerWidthAttribute(null),
    ]).toEqual([undefined, undefined]);
  });

  it('reads anything else as a boolean attribute', () => {
    expect([
      matchTriggerWidthAttribute(''),
      matchTriggerWidthAttribute('true'),
      matchTriggerWidthAttribute('false'),
      matchTriggerWidthAttribute('wide'),
    ]).toEqual([true, true, false, true]);
  });
});
