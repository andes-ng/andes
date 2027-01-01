import type {
  AndesCalendarOccurrence,
  AndesCalendarRowLayout,
  AndesCalendarSegment,
} from './event-calendar-model';
import { andesLayoutRow } from './event-calendar-model';
import { andesCleanHiddenDays, andesKeepColumns } from './event-calendar-days';

function occurrence(id: string, from: Date, to: Date): AndesCalendarOccurrence {
  return {
    key: id,
    event: { id, title: id, start: from, end: to, allDay: true },
    start: from,
    end: to,
    allDay: true,
    resourceId: null,
    color: null,
    recurring: false,
    disabled: false,
  };
}

// Monday 9 March 2026 starts the row: column 0 Monday ... column 6 Sunday.
const ROW = new Date(2026, 2, 9);
const day = (n: number) => new Date(2026, 2, 9 + n);

describe('andesCleanHiddenDays', () => {
  it('keeps whole weekdays once each', () => {
    expect(andesCleanHiddenDays([0, 6, 6, 3])).toEqual([0, 6, 3]);
  });

  it('drops what is not a weekday, and reads 7 as Sunday', () => {
    expect(andesCleanHiddenDays([-1, 8, 1.5, 7])).toEqual([0]);
  });

  it('hides nothing when every day would go', () => {
    expect(andesCleanHiddenDays([0, 1, 2, 3, 4, 5, 6])).toEqual([]);
  });

  it('accepts nothing', () => {
    expect(andesCleanHiddenDays(undefined)).toEqual([]);
    expect(andesCleanHiddenDays(null)).toEqual([]);
  });
});

describe('andesKeepColumns', () => {
  const layout = (list: AndesCalendarOccurrence[], lanes?: number) =>
    andesLayoutRow(list, ROW, 7, lanes);
  const spans = (result: AndesCalendarRowLayout) =>
    result.segments.map((segment: AndesCalendarSegment) => [
      segment.occurrence.key,
      segment.from,
      segment.to,
    ]);

  it('renumbers the columns that are left', () => {
    // Saturday and Sunday (columns 5, 6) are hidden: a bar over Tuesday to Thursday stays 1..3.
    const result = andesKeepColumns(
      layout([occurrence('a', day(1), day(4))]),
      [0, 1, 2, 3, 4],
    );

    expect(spans(result)).toEqual([['a', 1, 3]]);
  });

  it('shifts a bar to the left of a hidden day in the middle of the week', () => {
    // Wednesday (column 2) is hidden; a bar over Thursday and Friday moves to columns 2..3.
    const result = andesKeepColumns(
      layout([occurrence('a', day(3), day(5))]),
      [0, 1, 3, 4, 5, 6],
    );

    expect(spans(result)).toEqual([['a', 2, 3]]);
  });

  it('shrinks a bar that ran over hidden days to the days that remain', () => {
    const result = andesKeepColumns(
      layout([occurrence('a', day(3), day(7))]),
      [0, 1, 2, 3, 4],
    );

    expect(spans(result)).toEqual([['a', 3, 4]]);
  });

  it('drops a bar that lived on hidden days only', () => {
    const result = andesKeepColumns(
      layout([occurrence('a', day(5), day(7))]),
      [0, 1, 2, 3, 4],
    );

    expect(result.segments).toEqual([]);
    expect(result.visible).toEqual([]);
    expect(result.lanesUsed).toBe(0);
  });

  it('keeps the lanes of the bars that stay and counts them again', () => {
    const result = andesKeepColumns(
      layout([
        occurrence('wk', day(5), day(7)),
        occurrence('a', day(0), day(2)),
        occurrence('b', day(1), day(3)),
      ]),
      [0, 1, 2, 3, 4],
    );

    expect(
      result.segments.map((segment) => segment.occurrence.key).sort(),
    ).toEqual(['a', 'b']);
    expect(result.lanesUsed).toBe(2);
  });

  it('carries the "+N" counts of the columns that stay', () => {
    const list = [
      occurrence('a', day(0), day(1)),
      occurrence('b', day(0), day(1)),
      occurrence('c', day(0), day(1)),
    ];
    const full = layout(list, 2);
    const result = andesKeepColumns(full, [1, 2]);

    expect(full.hidden[0]).toBe(1);
    expect(result.hidden).toEqual([0, 0]);
    expect(andesKeepColumns(full, [0, 2]).hidden).toEqual([1, 0]);
    expect(andesKeepColumns(full, [0]).hiddenOccurrences[0]).toHaveLength(1);
  });
});
