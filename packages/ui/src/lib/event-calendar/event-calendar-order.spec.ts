import type { AndesCalendarOccurrence } from './event-calendar-model';
import {
  andesEventComparator,
  andesOrderOccurrences,
} from './event-calendar-order';

function occurrence(
  id: string,
  title: string,
  start: Date,
  end: Date,
  extra: Partial<AndesCalendarOccurrence> = {},
): AndesCalendarOccurrence {
  return {
    key: `${id}@${start.getTime()}`,
    event: { id, title, start, end },
    start,
    end,
    allDay: false,
    resourceId: null,
    color: null,
    recurring: false,
    disabled: false,
    ...extra,
  };
}

const at = (h: number, m = 0) => new Date(2026, 2, 11, h, m);
const A = occurrence('1', 'Alpha', at(10), at(11));
const B = occurrence('2', 'Bravo', at(9), at(12));
const C = occurrence('3', 'Charlie', at(9), at(9, 30));
const titles = (list: readonly AndesCalendarOccurrence[]) =>
  list.map((item) => item.event.title);

describe('andesEventComparator', () => {
  it('is null without a rule, so the built-in order stays', () => {
    expect(andesEventComparator(null)).toBeNull();
    expect(andesEventComparator(undefined)).toBeNull();
    expect(andesEventComparator([])).toBeNull();
    expect(andesEventComparator('')).toBeNull();
  });

  it('orders by a field, and by several in turn', () => {
    expect(titles(andesOrderOccurrences([A, B, C], ['title']))).toEqual([
      'Alpha',
      'Bravo',
      'Charlie',
    ]);
    expect(
      titles(andesOrderOccurrences([A, B, C], ['start', 'title'])),
    ).toEqual(['Bravo', 'Charlie', 'Alpha']);
  });

  it('reads a minus as descending', () => {
    expect(titles(andesOrderOccurrences([A, B, C], ['-title']))).toEqual([
      'Charlie',
      'Bravo',
      'Alpha',
    ]);
    expect(
      titles(andesOrderOccurrences([A, B, C], ['start', '-duration'])),
    ).toEqual(['Bravo', 'Charlie', 'Alpha']);
  });

  it('takes a comma separated string as a list', () => {
    expect(titles(andesOrderOccurrences([A, B, C], 'start,-duration'))).toEqual(
      titles(andesOrderOccurrences([A, B, C], ['start', '-duration'])),
    );
  });

  it('reads the duration, the end, the id and any key of the event', () => {
    expect(titles(andesOrderOccurrences([A, B, C], ['duration']))).toEqual([
      'Charlie',
      'Alpha',
      'Bravo',
    ]);
    expect(titles(andesOrderOccurrences([A, B, C], ['-end']))).toEqual([
      'Bravo',
      'Alpha',
      'Charlie',
    ]);
    expect(titles(andesOrderOccurrences([A, B, C], ['-id']))).toEqual([
      'Charlie',
      'Bravo',
      'Alpha',
    ]);
    const priority = (value: number, base: AndesCalendarOccurrence) => ({
      ...base,
      event: { ...base.event, data: undefined, priority: value } as never,
    });
    expect(
      titles(
        andesOrderOccurrences(
          [priority(3, A), priority(1, B), priority(2, C)],
          ['priority'],
        ),
      ),
    ).toEqual(['Bravo', 'Charlie', 'Alpha']);
  });

  it('puts all-day events first on `allDay`', () => {
    const day = occurrence('4', 'Day', at(0), at(23), { allDay: true });

    expect(titles(andesOrderOccurrences([A, day], ['allDay']))).toEqual([
      'Day',
      'Alpha',
    ]);
  });

  it('puts events without the field last', () => {
    const plain = occurrence('5', 'Plain', at(9), at(10));
    const ranked = {
      ...A,
      event: { ...A.event, rank: 1 } as never,
    } as AndesCalendarOccurrence;

    expect(titles(andesOrderOccurrences([plain, ranked], ['rank']))).toEqual([
      'Alpha',
      'Plain',
    ]);
  });

  it('lets a function decide, and the built-in order settle what it calls equal', () => {
    const byLength = (a: AndesCalendarOccurrence, b: AndesCalendarOccurrence) =>
      a.end.getTime() -
      a.start.getTime() -
      (b.end.getTime() - b.start.getTime());

    expect(titles(andesOrderOccurrences([A, B, C], byLength))).toEqual([
      'Charlie',
      'Alpha',
      'Bravo',
    ]);
    const equal = andesOrderOccurrences([A, B, C], () => 0);
    expect(titles(equal)).toEqual(['Bravo', 'Charlie', 'Alpha']);
  });

  it('returns the same list when there is no rule, and a copy when there is one', () => {
    const list = [A, B, C];

    expect(andesOrderOccurrences(list, null)).toBe(list);
    expect(andesOrderOccurrences(list, ['title'])).not.toBe(list);
    expect(titles(list)).toEqual(['Alpha', 'Bravo', 'Charlie']);
  });
});
