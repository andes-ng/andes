import {
  andesNormalizeRecurrence,
  andesParseRecurrence,
  andesValidateRecurrence,
  type AndesRecurrenceRule,
} from './recurrence-rule';

const rule = (value: unknown) => value as AndesRecurrenceRule;

describe('recurrence rules written by hand or by another system', () => {
  it.each([
    [{ freq: 'DAILY', interval: 0 }, 'interval must be a whole number'],
    [{ freq: 'DAILY', count: 'many' }, 'count must be a whole number'],
    [{ freq: 'DAILY', until: 'tomorrow' }, 'until must be a date'],
    [{ freq: 'DAILY', until: '2027-02-01', count: 2 }, 'use until or count'],
    [{ freq: 'WEEKLY', weekStart: 'XX' }, 'weekStart is not a weekday code'],
    [{ freq: 'DAILY', exceptions: ['never'] }, 'exceptions must be dates'],
    [
      { freq: 'WEEKLY', cycle: { on: 2, off: 1 } },
      'a cycle needs a DAILY rule',
    ],
    [{ freq: 'DAILY', cycle: { on: 0, off: 1 } }, 'cycle.on must be'],
    [{ freq: 'DAILY', cycle: { on: 2, off: -1 } }, 'cycle.off must be'],
    [{ freq: 'WEEKLY', byDay: ['XX'] }, 'byDay has an invalid weekday'],
  ])('names what is wrong in %o', (value, problem) => {
    expect(andesValidateRecurrence(rule(value)).join('; ')).toContain(problem);
  });

  it('falls back to safe values for what it cannot read', () => {
    const normalized = andesNormalizeRecurrence(
      rule({ freq: 'sometimes', interval: 'x', weekStart: 'XX' }),
    );

    expect(normalized.freq).toBe('DAILY');
    expect(normalized.interval).toBe(1);
    expect(normalized.weekStart).toBe(1);
  });

  it('reads a cycle with no valid rest as one without rest', () => {
    const normalized = andesNormalizeRecurrence(
      rule({ freq: 'DAILY', cycle: { on: 2, off: -3 } }),
    );

    expect(normalized.cycle).toEqual({ on: 2, off: 0 });
  });

  it.each([
    'FREQ=DAILY;UNTIL=2027',
    'FREQ=DAILY;UNTIL=20270101T99',
    'FREQ=DAILY;UNTIL=20270101T000000T1',
    'FREQ=WEEKLY;BYDAY=XX',
    'FREQ=WEEKLY;BYDAY=100MO',
    'FREQ=DAILY;X-CYCLE=2',
    'FREQ=DAILY;X-CYCLE=0,1',
    'FREQ=DAILY;X-CYCLE=2,-1',
  ])('refuses the text %s', (text) => {
    expect(andesParseRecurrence(text)).toBeNull();
  });
});
