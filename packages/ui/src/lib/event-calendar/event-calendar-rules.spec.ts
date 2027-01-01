import type {
  AndesCalendarEvent,
  AndesCalendarOccurrence,
} from './event-calendar-model';
import {
  andesBandsOnDay,
  andesConstraintOk,
  durationMinutes,
  andesInsideHours,
  intervalsOn,
  isOffMinute,
  andesNormalizeHours,
  andesOverlapOk,
  parseTime,
  rangesOverlap,
} from './event-calendar-rules';
import { must } from '../../testing/must';

const at = (day: number, hour = 0, minute = 0) =>
  new Date(2026, 2, day, hour, minute);

function occ(
  event: Partial<AndesCalendarEvent> & { id: string },
  start: Date,
  end: Date,
  resourceId: string | null = null,
): AndesCalendarOccurrence {
  return {
    key: `${event.id}@${start.getTime()}`,
    event: { title: event.id, start, end, ...event },
    start,
    end,
    allDay: !!event.allDay,
    resourceId,
    color: null,
    recurring: false,
    disabled: false,
  };
}

describe('business hours', () => {
  it('parses HH:MM and refuses anything else', () => {
    expect(parseTime('09:30')).toBe(570);
    expect(parseTime('24:00')).toBe(1440);
    expect(parseTime('9:5')).toBeNull();
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('12:60')).toBeNull();
  });

  it('takes one range or a list, and drops the ones that are not times', () => {
    expect(andesNormalizeHours({ from: '09:00', to: '17:00' })).toHaveLength(1);
    expect(
      andesNormalizeHours([
        { from: '09:00', to: '13:00' },
        { from: '14:00', to: '18:00' },
        { from: 'x', to: '18:00' },
        { from: '10:00', to: '09:00' },
      ]),
    ).toHaveLength(2);
    expect(andesNormalizeHours(null)).toEqual([]);
  });

  it('keeps the lunch gap, and merges ranges that touch', () => {
    const ranges = andesNormalizeHours([
      { from: '09:00', to: '13:00', days: [1, 2, 3, 4, 5] },
      { from: '14:00', to: '18:00', days: [1, 2, 3, 4, 5] },
      { from: '18:00', to: '20:00', days: [5] },
    ]);

    expect(intervalsOn(ranges, 2)).toEqual([
      [540, 780],
      [840, 1080],
    ]);
    expect(intervalsOn(ranges, 5)).toEqual([
      [540, 780],
      [840, 1200],
    ]);
    expect(intervalsOn(ranges, 0)).toEqual([]);
  });

  it('says which minutes are off: the gap, the evening, a day without hours', () => {
    const ranges = andesNormalizeHours([
      { from: '09:00', to: '13:00', days: [1] },
      { from: '14:00', to: '18:00', days: [1] },
    ]);

    expect(isOffMinute(ranges, 1, 9 * 60)).toBe(false);
    expect(isOffMinute(ranges, 1, 13 * 60)).toBe(true);
    expect(isOffMinute(ranges, 1, 14 * 60)).toBe(false);
    expect(isOffMinute(ranges, 1, 18 * 60)).toBe(true);
    expect(isOffMinute(ranges, 6, 10 * 60)).toBe(true);
  });

  it('checks a span against the hours of every day it touches', () => {
    const ranges = andesNormalizeHours([
      { from: '09:00', to: '13:00' },
      { from: '14:00', to: '18:00' },
    ]);

    expect(andesInsideHours(ranges, at(11, 9), at(11, 12), false)).toBe(true);
    expect(andesInsideHours(ranges, at(11, 12), at(11, 14, 30), false)).toBe(
      false,
    );
    expect(andesInsideHours(ranges, at(11, 17), at(12, 10), false)).toBe(false);
    expect(andesInsideHours(ranges, at(11), at(12), true)).toBe(true);
  });
});

describe('background bands', () => {
  it('draws a background event in the hours it covers, on each day it touches', () => {
    const closed = occ(
      { id: 'closed', display: 'background' },
      at(11, 22),
      at(12, 6),
    );

    expect(
      andesBandsOnDay([closed], at(11), null).map((b) => [
        b.startMinutes,
        b.endMinutes,
      ]),
    ).toEqual([[22 * 60, 1440]]);
    expect(
      andesBandsOnDay([closed], at(12), null).map((b) => [
        b.startMinutes,
        b.endMinutes,
      ]),
    ).toEqual([[0, 360]]);
    expect(andesBandsOnDay([closed], at(13), null)).toEqual([]);
  });

  it('draws an inverse band around its event, and over days it does not touch', () => {
    const open = occ(
      { id: 'open', display: 'inverse-background' },
      at(11, 9),
      at(11, 17),
    );

    expect(
      andesBandsOnDay([open], at(11), null).map((b) => [
        b.startMinutes,
        b.endMinutes,
      ]),
    ).toEqual([
      [0, 540],
      [1020, 1440],
    ]);
    expect(
      andesBandsOnDay([open], at(12), null).map((b) => [
        b.startMinutes,
        b.endMinutes,
      ]),
    ).toEqual([[0, 1440]]);
  });

  it('keeps a resource band to its own column', () => {
    const a = occ({ id: 'a', display: 'background' }, at(11), at(12), 'room-a');

    expect(andesBandsOnDay([a], at(11), 'room-a')).toHaveLength(1);
    expect(andesBandsOnDay([a], at(11), 'room-b')).toHaveLength(0);
    expect(andesBandsOnDay([a], at(11), null)).toHaveLength(1);
  });
});

describe('constraints', () => {
  const business = andesNormalizeHours({
    from: '09:00',
    to: '17:00',
    days: [1, 2, 3, 4, 5],
  });
  const backgrounds = [
    occ({ id: 'avail', display: 'background' }, at(12, 10), at(12, 12)),
    occ({ id: 'avail', display: 'background' }, at(12, 12), at(12, 14)),
  ];
  const context = { business, backgrounds };

  it('passes without a constraint', () => {
    expect(
      andesConstraintOk(null, context, at(14, 3), at(14, 4), false, null),
    ).toBe(true);
  });

  it('keeps a span inside business hours', () => {
    // Thursday 12 March 2026.
    expect(
      andesConstraintOk(
        'businessHours',
        context,
        at(12, 9),
        at(12, 10),
        false,
        null,
      ),
    ).toBe(true);
    expect(
      andesConstraintOk(
        'businessHours',
        context,
        at(12, 16),
        at(12, 18),
        false,
        null,
      ),
    ).toBe(false);
    // Saturday.
    expect(
      andesConstraintOk(
        'businessHours',
        context,
        at(14, 10),
        at(14, 11),
        false,
        null,
      ),
    ).toBe(false);
  });

  it('lets anything through when no business hours are set', () => {
    expect(
      andesConstraintOk(
        'businessHours',
        { business: [], backgrounds: [] },
        at(14, 3),
        at(14, 4),
        false,
        null,
      ),
    ).toBe(true);
  });

  it('keeps a span inside a background event, across touching pieces of it', () => {
    expect(
      andesConstraintOk('avail', context, at(12, 11), at(12, 13), false, null),
    ).toBe(true);
    expect(
      andesConstraintOk('avail', context, at(12, 13), at(12, 15), false, null),
    ).toBe(false);
    expect(
      andesConstraintOk(
        'missing',
        context,
        at(12, 11),
        at(12, 12),
        false,
        null,
      ),
    ).toBe(false);
  });

  it('takes a range of hours of its own', () => {
    const own = { from: '12:00', to: '14:00' };

    expect(
      andesConstraintOk(own, context, at(12, 12), at(12, 13), false, null),
    ).toBe(true);
    expect(
      andesConstraintOk(own, context, at(12, 13), at(12, 15), false, null),
    ).toBe(false);
  });
});

describe('overlap', () => {
  const others = [
    occ({ id: 'a' }, at(11, 10), at(11, 11), 'r1'),
    occ({ id: 'b', overlap: false }, at(11, 14), at(11, 15)),
    occ({ id: 'bg', display: 'background' }, at(11, 8), at(11, 20)),
  ];

  it('allows overlap by default and when true', () => {
    expect(
      andesOverlapOk(others, at(11, 10), at(11, 11), 'r1', null, true),
    ).toBe(true);
  });

  it('refuses a range over an event when overlap is false, but not another resource or a background', () => {
    expect(
      andesOverlapOk(others, at(11, 10, 30), at(11, 11, 30), 'r1', null, false),
    ).toBe(false);
    expect(
      andesOverlapOk(others, at(11, 10, 30), at(11, 11, 30), 'r2', null, false),
    ).toBe(true);
    expect(
      andesOverlapOk(others, at(11, 16), at(11, 17), null, null, false),
    ).toBe(true);
  });

  it('never lets an event with overlap false be covered, and ignores the event itself', () => {
    expect(
      andesOverlapOk(others, at(11, 14), at(11, 15), null, null, true),
    ).toBe(false);
    expect(
      andesOverlapOk(
        others,
        at(11, 10),
        at(11, 11),
        'r1',
        must(others[0]).event,
        false,
      ),
    ).toBe(true);
  });

  it('asks a function about the event that stays and the one that moves', () => {
    const moving = {
      id: 'm',
      title: 'm',
      start: at(11, 10),
      tag: 'x',
    } as AndesCalendarEvent;
    const rule = vi.fn((still: AndesCalendarEvent) => still.id !== 'a');

    expect(
      andesOverlapOk(others, at(11, 10), at(11, 11), 'r1', moving, rule),
    ).toBe(false);
    expect(rule).toHaveBeenCalledWith(must(others[0]).event, moving);
  });

  it('compares ranges as half open', () => {
    expect(rangesOverlap(at(11, 9), at(11, 10), at(11, 10), at(11, 11))).toBe(
      false,
    );
    expect(
      rangesOverlap(at(11, 9), at(11, 10, 1), at(11, 10), at(11, 11)),
    ).toBe(true);
  });
});

describe('external durations', () => {
  it('reads minutes, HH:MM, and falls back', () => {
    expect(durationMinutes(45, 60)).toBe(45);
    expect(durationMinutes('01:30', 60)).toBe(90);
    expect(durationMinutes(undefined, 60)).toBe(60);
    expect(durationMinutes('soon', 30)).toBe(30);
    expect(durationMinutes(-5, 30)).toBe(30);
  });
});
