import {
  andesBlockBox,
  andesStackBlocks,
  type AndesStackItem,
} from './event-calendar-stack';
import { must } from '../../testing/must';

interface Item extends AndesStackItem {
  readonly name: string;
}

/** An event from `from` to `to`, in hours (`9.5` is 9:30). */
const ev = (name: string, from: number, to: number): Item => ({
  name,
  startMinutes: from * 60,
  endMinutes: to * 60,
});

const place = (items: Item[], max?: number) => {
  const { placements, tabs } = andesStackBlocks(items, max);
  const by = (name: string) => {
    const found = placements.find((p) => p.item.name === name);
    if (!found) {
      throw new Error(`${name} is not drawn`);
    }
    return found;
  };
  return { placements, tabs, by };
};

describe('andesStackBlocks', () => {
  it('lays out nothing for no events', () => {
    expect(andesStackBlocks([])).toEqual({ placements: [], tabs: [] });
  });

  it('gives one event the whole width', () => {
    const { by } = place([ev('a', 9, 10)]);

    expect(by('a')).toMatchObject({
      column: 0,
      columns: 1,
      span: 1,
      forward: false,
    });
  });

  it('keeps events that only touch apart: the first ends when the second begins', () => {
    const { by } = place([ev('a', 9, 10), ev('b', 10, 11)]);

    expect(by('a').columns).toBe(1);
    expect(by('b').columns).toBe(1);
    expect(by('b').column).toBe(0);
  });

  it('puts two overlapping events side by side, the earlier one under the later one', () => {
    const { by } = place([ev('a', 9, 11), ev('b', 10, 12)]);

    expect(by('a')).toMatchObject({
      column: 0,
      columns: 2,
      span: 1,
      forward: true,
    });
    expect(by('b')).toMatchObject({
      column: 1,
      columns: 2,
      span: 1,
      forward: false,
    });
  });

  for (let count = 2; count <= 8; count++) {
    it(`gives ${count} events that begin together a level each and an equal share`, () => {
      const items = Array.from({ length: count }, (_, index) =>
        ev(`e${index}`, 9, 10),
      );
      const { placements } = place(items);

      expect(placements.map((p) => p.column)).toEqual(
        items.map((_, index) => index),
      );
      for (const placement of placements) {
        expect(placement.columns).toBe(count);
        expect(placement.span).toBe(1);
      }
      // Every one but the last is under a later one.
      expect(placements.filter((p) => p.forward)).toHaveLength(count - 1);
    });

    it(`lays out a staircase of ${count} events, each starting inside the one before`, () => {
      const items = Array.from({ length: count }, (_, index) =>
        ev(`s${index}`, 9 + index * 0.5, 9 + index * 0.5 + 1),
      );
      const { placements } = place(items);

      // An event begins when the one two before it has ended: two levels are enough.
      expect(new Set(placements.map((p) => p.column))).toEqual(new Set([0, 1]));
      expect(placements.every((p) => p.columns === 2)).toBe(true);
    });
  }

  it('follows a chain: the first and the third share a level because they do not overlap', () => {
    const { by } = place([ev('a', 9, 11), ev('b', 10, 12), ev('c', 11, 13)]);

    expect(by('a').column).toBe(0);
    expect(by('b').column).toBe(1);
    expect(by('c').column).toBe(0);
    expect(by('a').columns).toBe(2);
    expect(by('c').forward).toBe(true);
  });

  it('keeps separate clusters separate: one busy hour does not narrow the next', () => {
    const { by } = place([
      ev('a', 9, 10),
      ev('b', 9, 10),
      ev('c', 9, 10),
      ev('d', 14, 15),
    ]);

    expect(by('a').columns).toBe(3);
    expect(by('d')).toMatchObject({ column: 0, columns: 1, span: 1 });
  });

  it('nests short events inside a long one, each in a level of its own where they overlap', () => {
    const { by } = place([
      ev('long', 9, 13),
      ev('x', 10, 11),
      ev('y', 10, 11),
      ev('z', 12, 13),
    ]);

    expect(by('long')).toMatchObject({ column: 0, columns: 3, span: 1 });
    expect(by('x').column).toBe(1);
    expect(by('y').column).toBe(2);
    // z reuses the first free level, and may widen: nothing in level 2 overlaps it.
    expect(by('z').column).toBe(1);
    expect(by('z').span).toBe(2);
    expect(by('z').forward).toBe(false);
  });

  it('widens an event through the levels to its right that are free of it', () => {
    const { by } = place([
      ev('a', 9, 12),
      ev('b', 9, 10),
      ev('c', 9, 10),
      ev('d', 10, 12),
    ]);

    expect(by('a')).toMatchObject({
      column: 0,
      columns: 3,
      span: 1,
      forward: true,
    });
    // d starts in level 1 and nothing after it overlaps it: it takes levels 1 and 2.
    expect(by('d')).toMatchObject({
      column: 1,
      columns: 3,
      span: 2,
      forward: false,
    });
    // b and c keep their levels for the hour they exist.
    expect(by('b').span).toBe(1);
    expect(by('c').span).toBe(1);
  });

  it('stops a widening at the first level that holds an overlapping event', () => {
    const { by } = place([
      ev('a', 9, 12),
      ev('b', 9, 10),
      ev('c', 10, 11),
      ev('d', 10.5, 12),
      ev('e', 9, 9.5),
    ]);

    // a is under everything that overlaps it, so it cannot widen.
    expect(by('a').span).toBe(1);
    expect(by('a').forward).toBe(true);
  });

  it('puts the longest first when events begin together', () => {
    const { placements } = place([ev('short', 9, 10), ev('long', 9, 12)]);

    expect(placements.map((p) => p.item.name)).toEqual(['long', 'short']);
    expect(must(placements[0]).column).toBe(0);
  });

  it('keeps the order the events came in when they are equal', () => {
    const { placements } = place([ev('first', 9, 10), ev('second', 9, 10)]);

    expect(placements.map((p) => p.item.name)).toEqual(['first', 'second']);
  });

  describe('with a stack limit', () => {
    it('draws as many as the limit and leaves the rest to one tab over the hours they cover', () => {
      const { placements, tabs } = place(
        [
          ev('a', 9, 10),
          ev('b', 9, 10),
          ev('c', 9, 10),
          ev('d', 9, 10.5),
          ev('e', 9.5, 11),
        ],
        3,
      );

      expect(placements.map((p) => p.item.name)).toEqual(['d', 'a', 'b']);
      expect(placements.every((p) => p.columns === 3)).toBe(true);
      expect(tabs).toHaveLength(1);
      expect(
        must(tabs[0])
          .items.map((item) => item.name)
          .sort(),
      ).toEqual(['c', 'e']);
      expect(must(tabs[0]).startMinutes).toBe(9 * 60);
      expect(must(tabs[0]).endMinutes).toBe(11 * 60);
    });

    it('is not needed below the limit', () => {
      const { tabs, placements } = place([ev('a', 9, 10), ev('b', 9, 10)], 3);

      expect(tabs).toEqual([]);
      expect(placements).toHaveLength(2);
    });

    it('widens what is drawn through the room the hidden events leave', () => {
      const { by, tabs } = place(
        [ev('a', 9, 12), ev('b', 9, 10), ev('c', 9, 10), ev('d', 10, 12)],
        2,
      );

      expect(must(tabs[0]).items.map((item) => item.name)).toEqual(['c']);
      expect(by('d')).toMatchObject({ column: 1, columns: 2, span: 1 });
      expect(by('a').columns).toBe(2);
    });

    it('makes one tab for each cluster', () => {
      const { tabs } = place(
        [
          ev('a', 9, 10),
          ev('b', 9, 10),
          ev('c', 9, 10),
          ev('x', 15, 16),
          ev('y', 15, 16),
          ev('z', 15, 16),
        ],
        2,
      );

      expect(tabs.map((tab) => tab.startMinutes)).toEqual([9 * 60, 15 * 60]);
    });

    it('with a limit of one draws a single event of each cluster', () => {
      const { placements, tabs } = place(
        [ev('a', 9, 11), ev('b', 10, 12), ev('c', 10, 12)],
        1,
      );

      expect(placements).toHaveLength(1);
      expect(placements[0]).toMatchObject({
        column: 0,
        columns: 1,
        span: 1,
        forward: false,
      });
      expect(must(tabs[0]).items).toHaveLength(2);
    });

    it('treats 0, a negative number and Infinity as no limit', () => {
      const items = Array.from({ length: 6 }, (_, index) =>
        ev(`e${index}`, 9, 10),
      );

      for (const max of [0, -1, Number.POSITIVE_INFINITY, Number.NaN]) {
        const { placements, tabs } = place(items, max);
        expect(placements).toHaveLength(6);
        expect(tabs).toEqual([]);
      }
    });
  });
});

describe('andesBlockBox', () => {
  it('places a block by its minutes, as a percentage of the hours shown, between two lines', () => {
    const box = andesBlockBox(10 * 60, 11.5 * 60, 0, 24 * 60);

    expect(box.top).toBe(
      `calc(${(600 / 1440) * 100}% + var(--_line-w) + var(--_gap-y))`,
    );
    expect(box.height).toBe(
      `calc(${(90 / 1440) * 100}% - var(--_line-w) - 2 * var(--_gap-y))`,
    );
  });

  it('starts one line-width under the line that opens it and ends one above the line that closes it', () => {
    const box = andesBlockBox(0, 60, 0, 120);

    expect(box.top).toBe('calc(0% + var(--_line-w) + var(--_gap-y))');
    // An hour of two: half the column, less one gap above and one below.
    expect(box.height).toBe('calc(50% - var(--_line-w) - 2 * var(--_gap-y))');
  });

  it('counts from the first hour shown', () => {
    const box = andesBlockBox(8 * 60, 9 * 60, 7 * 60, 19 * 60);

    expect(box.top).toBe(
      `calc(${(60 / 720) * 100}% + var(--_line-w) + var(--_gap-y))`,
    );
  });
});

describe('andesBlockBox: the same air above and below', () => {
  // The line of an hour is 1px at the top of its row; the air is --_gap-y on both sides of a block.
  const px = (
    box: string,
    hourPx: number,
    line: number,
    gap: number,
    hours: number,
  ) =>
    Function(
      `'use strict'; const h = ${hourPx * hours}; return ${box
        .replace(/var\(--_line-w\)/g, `${line}`)
        .replace(/var\(--_gap-y\)/g, `${gap}`)
        .replace(/calc/g, '')
        .replace(/(\d+(?:\.\d+)?)%/g, (_m, n) => `(${n} / 100 * h)`)};`,
    )() as number;

  it('leaves as much air under the line above a block as over the line below it', () => {
    for (const [from, to] of [
      [9 * 60, 9 * 60 + 30],
      [9 * 60 + 30, 10 * 60],
      [10 * 60, 11 * 60],
      [13 * 60, 13 * 60 + 15],
    ]) {
      const box = andesBlockBox(must(from), must(to), 0, 24 * 60);
      const top = px(box.top, 56, 1, 2, 24);
      const height = px(box.height, 56, 1, 2, 24);
      const start = (must(from) / 60) * 56;
      const end = (must(to) / 60) * 56;

      // From the bottom of the line at the start of the span to the top of the block: the air.
      expect(top - (start + 1)).toBeCloseTo(2, 5);
      // From the bottom of the block to the line that closes the span: the same air.
      expect(end - (top + height)).toBeCloseTo(2, 5);
    }
  });

  it('separates two blocks that follow each other by twice the air', () => {
    const a = andesBlockBox(9 * 60, 9 * 60 + 30, 0, 24 * 60);
    const b = andesBlockBox(9 * 60 + 30, 10 * 60, 0, 24 * 60);
    const aBottom = px(a.top, 56, 1, 2, 24) + px(a.height, 56, 1, 2, 24);
    const bTop = px(b.top, 56, 1, 2, 24);

    // 2px under the first, the 1px of the line, 2px over the second.
    expect(bTop - aBottom).toBeCloseTo(5, 5);
  });
});
