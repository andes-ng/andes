import {
  andesRecurrenceDuration,
  andesRecurrenceTimeText,
} from './recurrence-time';

describe('andesRecurrenceDuration', () => {
  it('counts a shift within one day, less its break', () => {
    expect(
      andesRecurrenceDuration({
        start: '09:00',
        end: '18:00',
        breakMinutes: 60,
      }),
    ).toEqual({
      spanMinutes: 540,
      breakMinutes: 60,
      workMinutes: 480,
      overnight: false,
    });
  });

  it('ends the next day when the end is not after the start', () => {
    expect(
      andesRecurrenceDuration({ start: '22:00', end: '06:00' }),
    ).toMatchObject({ spanMinutes: 480, overnight: true });
    expect(
      andesRecurrenceDuration({ start: '07:00', end: '07:00' }),
    ).toMatchObject({ spanMinutes: 1440, overnight: true });
  });

  it('never counts less than nothing when the break is longer than the shift', () => {
    expect(
      andesRecurrenceDuration({
        start: '09:00',
        end: '09:30',
        breakMinutes: 45,
      }),
    ).toMatchObject({ workMinutes: 0, breakMinutes: 45 });
  });

  it('is null while a time is missing or unreadable', () => {
    expect(andesRecurrenceDuration(null)).toBeNull();
    expect(andesRecurrenceDuration({ start: '09:00', end: '' })).toBeNull();
    expect(
      andesRecurrenceDuration({ start: '25:00', end: '10:00' }),
    ).toBeNull();
  });
});

describe('andesRecurrenceTimeText', () => {
  it('writes the hours as the locale does, marking the next day', () => {
    expect(
      andesRecurrenceTimeText({ start: '22:00', end: '06:00' }, 'en-GB'),
    ).toBe('22:00–06:00 +1');
    expect(
      andesRecurrenceTimeText({ start: '09:00', end: '17:00' }, 'en-US', true),
    ).toMatch(/^9:00\sAM–5:00\sPM$/);
  });
});
