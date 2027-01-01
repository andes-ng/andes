import { readFileSync } from 'node:fs';

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { nameOf } from '../../testing/accessible-text';
import { must } from '../../testing/must';
import { AndesEventCalendar } from './event-calendar';
import type {
  AndesCalendarEvent,
  AndesCalendarResource,
} from './event-calendar-model';
import type {
  AndesEventCalendarChange,
  AndesEventCalendarDateClick,
  AndesEventCalendarHover,
  AndesEventCalendarMore,
  AndesEventCalendarNavLink,
  AndesEventCalendarSlotSelect,
} from './event-calendar-types';
import { plain } from '../../testing/resolve-literals';

const css = plain(
  readFileSync('packages/ui/src/lib/event-calendar/event-calendar.css', 'utf8'),
);

// Wednesday 11 March 2026, 10:20.
const TODAY = new Date(2026, 2, 11, 10, 20);
const at = (d: number, h = 0, m = 0) => new Date(2026, 2, d, h, m);
const keyOf = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const ROOMS: AndesCalendarResource[] = [
  { id: 'a', label: 'Studio A' },
  { id: 'b', label: 'Studio B' },
  { id: 'c', label: 'Studio C' },
];

const event = (
  id: string,
  title: string,
  start: Date,
  end: Date,
  extra: Partial<AndesCalendarEvent> = {},
): AndesCalendarEvent => ({ id, title, start, end, ...extra });

interface Setup {
  readonly fixture: ComponentFixture<AndesEventCalendar>;
  readonly calendar: AndesEventCalendar;
  readonly root: HTMLElement;
  readonly set: (name: string, value: unknown) => Promise<void>;
  readonly q: (selector: string) => HTMLElement | null;
  readonly qa: (selector: string) => HTMLElement[];
  readonly cell: (key: string, column?: number) => HTMLElement;
  readonly eventEl: (title: string, nth?: number) => HTMLElement;
  readonly dateClicks: AndesEventCalendarDateClick[];
  readonly hovers: AndesEventCalendarHover[];
  readonly leaves: AndesEventCalendarHover[];
  readonly navLinks: AndesEventCalendarNavLink[];
  readonly changes: AndesEventCalendarChange[];
  readonly selects: AndesEventCalendarSlotSelect[];
  readonly mores: AndesEventCalendarMore[];
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(
  inputs: Record<string, unknown> = {},
  events: AndesCalendarEvent[] = [],
): Promise<Setup> {
  const fixture = TestBed.createComponent(AndesEventCalendar);
  const base: Record<string, unknown> = {
    events,
    today: TODAY,
    locale: 'en-US',
    weekStart: 1,
    date: new Date(2026, 2, 11),
    view: 'week',
    ...inputs,
  };
  for (const [name, value] of Object.entries(base)) {
    fixture.componentRef.setInput(name, value);
  }
  const calendar = fixture.componentInstance;
  const dateClicks: AndesEventCalendarDateClick[] = [];
  const hovers: AndesEventCalendarHover[] = [];
  const leaves: AndesEventCalendarHover[] = [];
  const navLinks: AndesEventCalendarNavLink[] = [];
  const changes: AndesEventCalendarChange[] = [];
  const selects: AndesEventCalendarSlotSelect[] = [];
  const mores: AndesEventCalendarMore[] = [];
  calendar.dateClick.subscribe((value) => dateClicks.push(value));
  calendar.eventHover.subscribe((value) => hovers.push(value));
  calendar.eventLeave.subscribe((value) => leaves.push(value));
  calendar.navLinkClick.subscribe((value) => navLinks.push(value));
  calendar.eventChange.subscribe((value) => changes.push(value));
  calendar.slotSelect.subscribe((value) => selects.push(value));
  calendar.moreClick.subscribe((value) => mores.push(value));
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const qa = (selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector));
  return {
    fixture,
    calendar,
    root,
    set: async (name, value) => {
      fixture.componentRef.setInput(name, value);
      await settle(fixture);
    },
    q: (selector) => root.querySelector<HTMLElement>(selector),
    qa,
    cell: (key, column) =>
      qa(`[data-cell][data-start="${key}"]`).find(
        (element) =>
          column === undefined ||
          element.getAttribute('data-col') === String(column),
      ) as HTMLElement,
    eventEl: (title, nth = 0) =>
      must(
        qa('[data-event]').filter((element) => nameOf(element).includes(title))[
          nth
        ],
      ),
    dateClicks,
    hovers,
    leaves,
    navLinks,
    changes,
    selects,
    mores,
  };
}

const pointer = (
  element: Element,
  type: string,
  init: MouseEventInit = {},
): boolean =>
  element.dispatchEvent(
    new MouseEvent(type, { bubbles: true, cancelable: true, ...init }),
  );
const down = (element: Element, init: MouseEventInit = {}) =>
  pointer(element, 'pointerdown', { button: 0, ...init });
const over = (element: Element, init: MouseEventInit = {}) =>
  pointer(element, 'pointerover', { clientX: 40, clientY: 40, ...init });
const up = (element: Element) => pointer(element, 'pointerup');
const click = (element: Element) => pointer(element, 'click');
const press = (element: Element, key: string, init: KeyboardEventInit = {}) =>
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );

const blocks = (s: Setup) => s.qa('[data-kind="block"]');

describe('AndesEventCalendar overlapping blocks', () => {
  const stack = [
    event('a', 'Alpha', at(11, 9), at(11, 12)),
    event('b', 'Bravo', at(11, 9), at(11, 10)),
    event('c', 'Charlie', at(11, 9), at(11, 10)),
    event('d', 'Delta', at(11, 10), at(11, 12)),
  ];

  it('widens a block through the levels beside it that are free, instead of an equal share', async () => {
    const s = await setup({}, stack);
    const delta = s.eventEl('Delta');
    const alpha = s.eventEl('Alpha');

    // Three levels of a third each; Delta begins in the second and takes the second and third.
    expect(alpha.style.inlineSize).toContain('33.33');
    expect(delta.style.inlineSize).toMatch(/calc\(66\.6\d*% \+/);
    expect(delta.style.insetInlineStart).toMatch(/calc\(33\.3\d*% - /);
    expect(s.eventEl('Bravo').style.inlineSize).toContain('33.33');
  });

  it('stacks the later levels over the earlier ones, and flags the ones that are under another', async () => {
    const s = await setup({}, stack);

    // Later levels are later in the DOM (no z-index), so they paint over the earlier ones.
    const order = s.qa('[data-kind="block"]');
    expect(s.eventEl('Delta').style.zIndex).toBe('');
    expect(order.indexOf(s.eventEl('Delta'))).toBeGreaterThan(
      order.indexOf(s.eventEl('Alpha')),
    );
    expect(s.eventEl('Alpha').hasAttribute('data-overlapped')).toBe(true);
    expect(s.eventEl('Delta').hasAttribute('data-overlapped')).toBe(false);
    expect(s.eventEl('Delta').hasAttribute('data-stacked')).toBe(true);
  });

  it('draws the blocks that fit and puts the rest behind a "+N" tab that opens their list', async () => {
    const many = Array.from({ length: 5 }, (_, index) =>
      event(`e${index}`, `Event ${index}`, at(11, 9), at(11, 10)),
    );
    const s = await setup({ eventMaxStack: 2 }, many);

    expect(blocks(s)).toHaveLength(2);
    const tab = s.q('.andes-event-calendar__more-tab') as HTMLElement;
    expect(tab.textContent?.trim()).toBe('+3');
    click(tab);
    await settle(s.fixture);

    expect(s.mores).toHaveLength(1);
    expect(must(s.mores[0]).events).toHaveLength(3);
  });

  it('draws every event when the stack is not limited (0)', async () => {
    const many = Array.from({ length: 6 }, (_, index) =>
      event(`e${index}`, `Event ${index}`, at(11, 9), at(11, 10)),
    );
    const s = await setup({ eventMaxStack: 0 }, many);

    expect(blocks(s)).toHaveLength(6);
    expect(s.q('.andes-event-calendar__more-tab')).toBeNull();
  });

  it('shows three side by side by default, and the rest in the tab', async () => {
    const many = Array.from({ length: 4 }, (_, index) =>
      event(`e${index}`, `Event ${index}`, at(11, 9), at(11, 10)),
    );
    const s = await setup({}, many);

    expect(blocks(s)).toHaveLength(3);
    expect(s.q('.andes-event-calendar__more-tab')?.textContent?.trim()).toBe(
      '+1',
    );
  });

  it('sits a block between the lines of the grid: one line-width under the one above, one above the one below', async () => {
    const s = await setup({}, [event('a', 'Alpha', at(11, 10), at(11, 11))]);
    const alpha = s.eventEl('Alpha');

    expect(alpha.style.insetBlockStart).toContain(
      '+ var(--_line-w) + var(--_gap-y)',
    );
    expect(alpha.style.blockSize).toContain(
      '- var(--_line-w) - 2 * var(--_gap-y)',
    );
    expect(css).toMatch(
      /--_gap-y: var\(--andes-event-calendar-block-gap, 2px\);/,
    );
    expect(css).toMatch(/--_line-w: 1px;/);
    // The 1px of the line is the top border of its slot row.
    expect(css).toMatch(
      /\.andes-event-calendar__slot \{[^}]*border-block-start: 1px dashed/,
    );
  });

  it('never rings a block with the background: that would paint over the lines of the hours', () => {
    const block = css
      .slice(css.indexOf('.andes-event-calendar__block {'))
      .split('}')[0];

    expect(block).not.toContain('box-shadow');
    expect(block).toContain('min-block-size');
    // Side by side only the sides are separated, never the top and bottom.
    expect(css).toMatch(
      /\.andes-event-calendar__block\[data-stacked\] \{\s*box-shadow:\s*1px 0 0 0[^;]*,\s*-1px 0 0 0/,
    );
    // The dragged block is lifted by an outline inside itself, the focus ring stays inside too.
    expect(css).toMatch(
      /\.andes-event-calendar__block\[data-dragged\] \{\s*box-shadow: inset/,
    );
    expect(css).toMatch(
      /\.andes-event-calendar__block:focus-visible \{\s*outline-offset: -2px/,
    );
  });

  it('keeps the margin at the sides of the blocks', () => {
    const area = css
      .slice(css.indexOf('.andes-event-calendar__blocks {'))
      .split('}')[0];

    expect(area).toContain('inset-inline: var(--_gap-x)');
  });

  it('shades the place a block is dragged from with a dashed outline', async () => {
    const s = await setup({ editable: true }, [
      event('a', 'Alpha', at(11, 10), at(11, 11)),
    ]);

    expect(s.q('.andes-event-calendar__ghost')).toBeNull();
    down(s.eventEl('Alpha'));
    over(s.cell('2026-03-12T14:00'));
    await settle(s.fixture);

    expect(s.q('.andes-event-calendar__ghost')).not.toBeNull();
    expect(
      s.q('.andes-event-calendar__ghost')?.style.insetBlockStart,
    ).toContain('var(--_gap-y)');
    up(document.body);
    await settle(s.fixture);
    expect(s.q('.andes-event-calendar__ghost')).toBeNull();
  });
});

describe('AndesEventCalendar resizing from the start', () => {
  const lunch = event('a', 'Alpha', at(11, 10), at(11, 12));

  it('draws a top handle on an editable block, and none where the event began on an earlier day', async () => {
    const s = await setup({ editable: true }, [
      lunch,
      event('night', 'Night', at(11, 22), at(12, 2)),
    ]);

    expect(
      s.eventEl('Alpha').querySelector('[data-handle="start"]'),
    ).not.toBeNull();
    // Night begins on the 11th (start handle, no end handle) and goes on into the 12th (the reverse).
    const [first, second] = [s.eventEl('Night', 0), s.eventEl('Night', 1)];
    expect(first.querySelector('[data-handle="start"]')).not.toBeNull();
    expect(first.querySelector('[data-handle="end"]')).toBeNull();
    expect(second.querySelector('[data-handle="start"]')).toBeNull();
    expect(second.querySelector('[data-handle="end"]')).not.toBeNull();
  });

  it('draws no handles on a calendar that is not editable, nor on a disabled event', async () => {
    const plain = await setup({}, [lunch]);
    expect(plain.qa('[data-handle]')).toHaveLength(0);
    const disabled = await setup({ editable: true }, [
      { ...lunch, disabled: true },
    ]);
    expect(disabled.qa('[data-handle]')).toHaveLength(0);
  });

  it('moves the start to the slot the pointer reaches, and keeps the end', async () => {
    const s = await setup({ editable: true }, [lunch]);
    const handle = s
      .eventEl('Alpha')
      .querySelector('[data-handle="start"]') as HTMLElement;

    down(handle);
    over(s.cell('2026-03-11T08:30'));
    up(document.body);
    await settle(s.fixture);

    expect(s.changes).toHaveLength(1);
    expect(must(s.changes[0]).source).toBe('resize');
    expect(must(s.changes[0]).start).toEqual(at(11, 8, 30));
    expect(must(s.changes[0]).end).toEqual(at(11, 12));
  });

  it('never resizes past the end: the block keeps one step', async () => {
    const s = await setup({ editable: true }, [lunch]);
    const handle = s
      .eventEl('Alpha')
      .querySelector('[data-handle="start"]') as HTMLElement;

    down(handle);
    over(s.cell('2026-03-11T15:00'));
    up(document.body);
    await settle(s.fixture);

    expect(must(s.changes[0]).start).toEqual(at(11, 11, 30));
    expect(must(s.changes[0]).end).toEqual(at(11, 12));
  });

  it('shows the cursor of an edge while a handle is dragged, and a resize cursor on the handles', () => {
    expect(css).toMatch(
      /\.andes-event-calendar__block\s+\.andes-event-calendar__handle\[data-handle='start'\] \{\s*inset-block: 0 auto/,
    );
    expect(css).toContain("[data-view='week'][data-dragging^='resize']");
    expect(css).toContain('cursor: ns-resize');
  });

  it('moves the start with Ctrl, Alt and Shift and the arrows, and the end without Ctrl', async () => {
    const s = await setup({ editable: true }, [lunch]);

    press(s.eventEl('Alpha'), 'ArrowUp', {
      altKey: true,
      shiftKey: true,
      ctrlKey: true,
    });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 9, 30));
    expect(s.changes.at(-1)?.end).toEqual(at(11, 12));
    expect(s.changes.at(-1)?.source).toBe('resize');

    press(s.eventEl('Alpha'), 'ArrowDown', {
      altKey: true,
      shiftKey: true,
      ctrlKey: true,
    });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 10, 30));

    press(s.eventEl('Alpha'), 'ArrowDown', { altKey: true, shiftKey: true });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 10));
    expect(s.changes.at(-1)?.end).toEqual(at(11, 12, 30));
  });

  it('does not let the start reach the end from the keyboard', async () => {
    const s = await setup({ editable: true }, [
      event('a', 'Alpha', at(11, 10), at(11, 10, 30)),
    ]);

    press(s.eventEl('Alpha'), 'ArrowDown', {
      altKey: true,
      shiftKey: true,
      ctrlKey: true,
    });

    expect(s.changes).toHaveLength(0);
  });

  it('moves the start day of an all-day event too', async () => {
    const s = await setup({ editable: true, view: 'month' }, [
      event('trip', 'Trip', at(16), at(19), { allDay: true }),
    ]);

    press(s.eventEl('Trip'), 'ArrowLeft', {
      altKey: true,
      shiftKey: true,
      ctrlKey: true,
    });

    expect(must(s.changes[0]).start).toEqual(at(15));
    expect(must(s.changes[0]).end).toEqual(at(19));
  });
});

describe('AndesEventCalendar drag polish', () => {
  const alpha = event('a', 'Alpha', at(11, 10), at(11, 11));

  it('does not begin a mouse drag before the pointer has moved 5px', async () => {
    const s = await setup({ editable: true, editor: 'none' });

    down(s.cell('2026-03-13T09:00'), { clientX: 100, clientY: 100 });
    over(s.cell('2026-03-13T10:00'), { clientX: 103, clientY: 102 });
    up(document.body);
    await settle(s.fixture);
    expect(s.selects).toHaveLength(0);

    down(s.cell('2026-03-13T09:00'), { clientX: 100, clientY: 100 });
    over(s.cell('2026-03-13T10:00'), { clientX: 100, clientY: 106 });
    up(document.body);
    await settle(s.fixture);
    expect(s.selects).toHaveLength(1);
  });

  it('puts an event back where it was when Escape is pressed during its drag', async () => {
    const s = await setup({ editable: true }, [alpha]);

    down(s.eventEl('Alpha'));
    over(s.cell('2026-03-12T14:00'));
    await settle(s.fixture);
    expect(s.root.hasAttribute('data-dragging')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    up(document.body);
    await settle(s.fixture);

    expect(s.root.hasAttribute('data-dragging')).toBe(false);
    expect(s.changes).toHaveLength(0);
  });

  it('puts a chosen range back when Escape is pressed during the drag', async () => {
    const s = await setup({ editable: true, editor: 'none' });

    down(s.cell('2026-03-13T09:00'));
    over(s.cell('2026-03-13T11:00'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    up(document.body);
    await settle(s.fixture);

    expect(s.selects).toHaveLength(0);
  });

  it('moves by `snapMinutes` from the keyboard, and reads the row when it is not valid', async () => {
    const s = await setup({ editable: true, snapMinutes: 15 }, [alpha]);

    press(s.eventEl('Alpha'), 'ArrowDown', { altKey: true });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 10, 15));
    press(s.eventEl('Alpha'), 'ArrowDown', { altKey: true, shiftKey: true });
    expect(s.changes.at(-1)?.end).toEqual(at(11, 11, 15));

    await s.set('snapMinutes', 0);
    press(s.eventEl('Alpha'), 'ArrowDown', { altKey: true });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 10, 30));
    await s.set('snapMinutes', 'x');
    press(s.eventEl('Alpha'), 'ArrowDown', { altKey: true });
    expect(s.changes.at(-1)?.start).toEqual(at(11, 10, 30));
  });

  it('snaps a drag to `snapMinutes` inside a row, from where the pointer is in it', async () => {
    const s = await setup({ editable: true, snapMinutes: 15, editor: 'none' });
    const slot = s.cell('2026-03-13T09:00');
    slot.getBoundingClientRect = () =>
      ({
        top: 100,
        height: 40,
        bottom: 140,
        left: 0,
        right: 50,
        width: 50,
      }) as DOMRect;

    down(slot, { clientY: 100 });
    // Three quarters down the 30-minute row: 09:15 is the last quarter hour that has begun.
    over(slot, { clientX: 40, clientY: 130 });
    up(document.body);
    await settle(s.fixture);

    expect(must(s.selects[0]).start).toEqual(at(13, 9));
    expect(must(s.selects[0]).end).toEqual(at(13, 9, 30));
  });

  it('scrolls the grid while a drag is held near its edge, and stops when the drag ends', async () => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    });
    try {
      const s = await setup({ editable: true }, [alpha]);
      const scroller = s.q('[data-scroll]') as HTMLElement;
      let top = 0;
      Object.defineProperty(scroller, 'scrollTop', {
        configurable: true,
        get: () => top,
        set: (value: number) => (top = value),
      });
      scroller.getBoundingClientRect = () =>
        ({
          top: 0,
          bottom: 300,
          left: 0,
          right: 800,
          width: 800,
          height: 300,
        }) as DOMRect;

      down(s.eventEl('Alpha'), { clientX: 400, clientY: 150 });
      pointer(scroller, 'pointermove', { clientX: 400, clientY: 296 });
      await vi.advanceTimersByTimeAsync(200);

      expect(top).toBeGreaterThan(0);
      const reached = top;
      up(document.body);
      await vi.advanceTimersByTimeAsync(200);
      expect(top).toBe(reached);
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows a grab cursor on an event that can be dragged, and a grabbing one while it is', () => {
    expect(css).toMatch(
      /:host\(\[data-editable\]\) \.andes-event-calendar__event:not\(\[data-disabled\]\) \{[^}]*cursor: grab/,
    );
    expect(css).toMatch(
      /:host\(\[data-dragging\]\) \.andes-event-calendar__view \{\s*cursor: grabbing/,
    );
  });
});

describe('AndesEventCalendar dateClick and hover', () => {
  const alpha = event('a', 'Alpha', at(11, 10), at(11, 11));

  it('reports a click on an empty slot with its time, and the view', async () => {
    const s = await setup({}, [alpha]);

    click(s.cell('2026-03-12T14:30'));

    expect(s.dateClicks).toHaveLength(1);
    expect(must(s.dateClicks[0]).date).toEqual(at(12, 14, 30));
    expect(must(s.dateClicks[0]).allDay).toBe(false);
    expect(must(s.dateClicks[0]).resourceId).toBeNull();
    expect(must(s.dateClicks[0]).view).toBe('week');
    expect(must(s.dateClicks[0]).source).toBeInstanceOf(MouseEvent);
  });

  it('reports the resource of the column, and the all-day row as a whole day', async () => {
    const s = await setup({ resources: ROOMS });

    click(s.cell('2026-03-11T09:00', 9));
    expect(must(s.dateClicks[0]).resourceId).toBe('b');
    click(s.cell('2026-03-12', 3));
    expect(must(s.dateClicks[1]).allDay).toBe(true);
    expect(must(s.dateClicks[1]).resourceId).toBe('a');
    expect(keyOf(must(s.dateClicks[1]).date)).toBe('2026-03-12');
  });

  it('reports a click on a day of the month as a whole day', async () => {
    const s = await setup({ view: 'month' }, [alpha]);

    click(s.cell('2026-03-20'));

    expect(must(s.dateClicks[0]).allDay).toBe(true);
    expect(keyOf(must(s.dateClicks[0]).date)).toBe('2026-03-20');
    expect(must(s.dateClicks[0]).view).toBe('month');
  });

  it('does not report a click on an event', async () => {
    const s = await setup({}, [alpha]);

    click(s.eventEl('Alpha'));

    expect(s.dateClicks).toHaveLength(0);
  });

  it('reports eventHover when the pointer comes onto an event, and eventLeave when it goes off', async () => {
    const s = await setup({ resources: ROOMS }, [
      { ...alpha, resourceId: 'a' },
    ]);

    pointer(s.eventEl('Alpha'), 'pointerover');
    expect(s.hovers).toHaveLength(1);
    expect(must(s.hovers[0]).event.id).toBe('a');
    expect(must(s.hovers[0]).resource?.id).toBe('a');
    expect(must(s.hovers[0]).start).toEqual(at(11, 10));
    // Moving inside the same event says nothing more.
    pointer(
      must(
        s.eventEl('Alpha').querySelector('.andes-event-calendar__title-text'),
        'title text',
      ),
      'pointerover',
    );
    expect(s.hovers).toHaveLength(1);

    pointer(s.cell('2026-03-12T14:30'), 'pointerover');
    expect(s.leaves).toHaveLength(1);
    expect(must(s.leaves[0]).event.id).toBe('a');
  });

  it('reports eventLeave when the pointer leaves the calendar from an event', async () => {
    const s = await setup({}, [alpha]);

    pointer(s.eventEl('Alpha'), 'pointerover');
    pointer(s.q('.andes-event-calendar__view') as HTMLElement, 'pointerleave', {
      bubbles: false,
    });

    expect(s.leaves).toHaveLength(1);
    // Nothing to leave a second time.
    pointer(s.q('.andes-event-calendar__view') as HTMLElement, 'pointerleave', {
      bubbles: false,
    });
    expect(s.leaves).toHaveLength(1);
  });

  it('says nothing about hover while an event is being dragged', async () => {
    const s = await setup({ editable: true }, [alpha]);

    down(s.eventEl('Alpha'));
    over(s.cell('2026-03-12T14:00'));
    pointer(s.eventEl('Alpha'), 'pointerover');

    expect(s.hovers).toHaveLength(0);
  });
});

describe('AndesEventCalendar nav links', () => {
  it('jumps to the day view from a day number of the month, and reports it', async () => {
    const s = await setup({ view: 'month' });
    const number = s
      .cell('2026-03-20')
      .querySelector('.andes-event-calendar__day-number') as HTMLElement;

    click(number);
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('day');
    expect(keyOf(s.calendar.date() as Date)).toBe('2026-03-20');
    expect(s.navLinks).toEqual([{ date: at(20), view: 'day' }]);
  });

  it('jumps to the day view from a day heading of the week', async () => {
    const s = await setup();
    const link = s.q(
      '.andes-event-calendar__head-link[data-goto="2026-03-13"]',
    );

    click(link as HTMLElement);
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('day');
    expect(must(s.navLinks[0]).view).toBe('day');
  });

  it('jumps to the week view from the week chip of the day view', async () => {
    const s = await setup({ view: 'day', date: at(18) });
    const chip = s.q('.andes-event-calendar__week-chip') as HTMLElement;

    expect(chip.tagName).toBe('BUTTON');
    expect(chip.getAttribute('data-goto')).toBe('2026-03-18');
    click(chip);
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('week');
    expect(must(s.navLinks[0]).view).toBe('week');
    expect(keyOf(must(s.navLinks[0]).date)).toBe('2026-03-18');
  });

  it('jumps to the week of a row of the stacked year from its chip', async () => {
    const s = await setup({ view: 'year', yearLayout: 'stacked' });
    const chip = s
      .qa(
        '.andes-event-calendar__month--stacked .andes-event-calendar__week-chip',
      )
      .find((item) => item.getAttribute('data-goto') === '2026-03-09');

    click(chip as HTMLElement);
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('week');
    expect(keyOf(s.calendar.date() as Date)).toBe('2026-03-09');
  });

  it('stays on the week when its own chip is used, and reports it', async () => {
    const s = await setup();

    click(s.q('.andes-event-calendar__week-chip') as HTMLElement);
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('week');
    expect(keyOf(s.calendar.date() as Date)).toBe('2026-03-11');
    expect(s.navLinks).toHaveLength(1);
  });

  it.each([
    ['month', '.andes-event-calendar__day-number'],
    ['week', '.andes-event-calendar__gutter--corner button'],
  ] as const)(
    'keeps focus where it was when a hidden button of the %s view is pressed',
    async (view, selector) => {
      const s = await setup({ view });
      const press = new MouseEvent('mousedown', { cancelable: true });

      (s.q(selector) as HTMLElement).dispatchEvent(press);

      expect(press.defaultPrevented).toBe(true);
    },
  );

  it('only shows the numbers when navLinks is off: nothing to click, nothing reported', async () => {
    const s = await setup({ view: 'month', navLinks: false });

    expect(s.qa('[data-goto]')).toHaveLength(0);
    click(
      s
        .cell('2026-03-20')
        .querySelector('.andes-event-calendar__day-number') as HTMLElement,
    );
    await settle(s.fixture);

    expect(s.calendar.view()).toBe('month');
    expect(s.navLinks).toHaveLength(0);
    expect(css).toMatch(
      /\.andes-event-calendar__day-number:not\(\[data-goto\]\)/,
    );
  });
});

describe('AndesEventCalendar hidden days', () => {
  const trip = event('trip', 'Trip', at(11), at(14), { allDay: true });
  const weekdays = (s: Setup) =>
    s
      .qa('.andes-event-calendar__weekday > [aria-hidden]')
      .map((e) => e.textContent?.trim());

  it('leaves the weekdays out of the month: the header and every row', async () => {
    const s = await setup({ view: 'month', hiddenDays: [0, 6] });

    expect(weekdays(s)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    for (const row of s.qa('.andes-event-calendar__week')) {
      expect(row.querySelectorAll('.andes-event-calendar__day')).toHaveLength(
        5,
      );
      expect(row.style.getPropertyValue('--cols')).toBe('5');
    }
    expect(s.q('[data-start="2026-03-14"]')).toBeNull();
    expect(s.q('[data-start="2026-03-13"]')).not.toBeNull();
  });

  it('follows the first day of the week: hiding Monday with a Sunday start', async () => {
    const s = await setup({ view: 'month', hiddenDays: [1], weekStart: 0 });

    expect(weekdays(s)).toEqual(['Sun', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  });

  it('draws the bars of the month over the days that are left', async () => {
    const s = await setup({ view: 'month', hiddenDays: [3] }, [trip]);
    const bar = s.eventEl('Trip');

    // Wednesday 11 is hidden: the bar begins on Thursday, the second column's cell.
    expect(
      bar.closest('.andes-event-calendar__day')?.getAttribute('data-start'),
    ).toBe('2026-03-12');
    expect(bar.style.getPropertyValue('--span')).toBe('2');
  });

  it('leaves the weekdays out of the week view: columns, heads and slots', async () => {
    const s = await setup({ hiddenDays: [0, 6] });

    expect(s.qa('.andes-event-calendar__column-head')).toHaveLength(5);
    expect(
      s
        .q('.andes-event-calendar__timegrid')
        ?.style.getPropertyValue('--columns'),
    ).toBe('5');
    expect(s.cell('2026-03-14T09:00')).toBeUndefined();
    expect(s.cell('2026-03-13T09:00')).toBeDefined();
  });

  it('keeps the week number and the all-day bar on the right columns', async () => {
    const s = await setup({ hiddenDays: [1] }, [trip]);
    const bar = s.q(
      '.andes-event-calendar__bar[data-layer="row"]',
    ) as HTMLElement;

    // Monday is hidden, so Wednesday 11 is the second column: the bar runs over 3 columns (Wed to Fri).
    expect(bar.style.getPropertyValue('--from')).toBe('1');
    expect(bar.style.getPropertyValue('--span')).toBe('3');
    expect(s.q('.andes-event-calendar__week-chip')?.textContent?.trim()).toBe(
      'W 11',
    );
  });

  it('applies to the few-days view and to each resource', async () => {
    const s = await setup({
      view: 'days',
      dayCount: 4,
      date: at(12),
      hiddenDays: [6],
      resources: ROOMS,
    });

    // 12 Thu, 13 Fri, 14 Sat (hidden), 15 Sun: three days for each of three rooms.
    expect(s.qa('.andes-event-calendar__column-head')).toHaveLength(9);
  });

  it('still shows the day of the day view when it is hidden', async () => {
    const s = await setup({ view: 'day', date: at(14), hiddenDays: [6] });

    expect(s.qa('.andes-event-calendar__column-head')).toHaveLength(1);
  });

  it('hides nothing when every day would be hidden', async () => {
    const s = await setup({ view: 'month', hiddenDays: [0, 1, 2, 3, 4, 5, 6] });

    expect(weekdays(s)).toHaveLength(7);
  });

  it('moves the keyboard over the days that are left', async () => {
    const s = await setup({ view: 'month', hiddenDays: [0, 6], date: at(13) });

    press(s.cell('2026-03-13'), 'ArrowRight');
    await settle(s.fixture);
    expect(keyOf(s.calendar.date() as Date)).toBe('2026-03-16');
    press(s.cell('2026-03-16'), 'ArrowLeft');
    await settle(s.fixture);
    expect(keyOf(s.calendar.date() as Date)).toBe('2026-03-13');
  });
});

describe('AndesEventCalendar eventOrder', () => {
  const day = [
    event('a', 'Alpha', at(11, 10), at(11, 11)),
    event('b', 'Bravo', at(11, 10), at(11, 12)),
    event('c', 'Charlie', at(11, 9), at(11, 9, 30)),
  ];
  const listed = (s: Setup) =>
    s
      .qa('[data-event]')
      .map((element) =>
        nameOf(element.querySelector('.andes-event-calendar__title-text')),
      );

  it('keeps the built-in order without a rule', async () => {
    const s = await setup({ view: 'agenda' }, day);

    expect(listed(s)).toEqual(['Charlie', 'Bravo', 'Alpha']);
  });

  it('orders the events of a day by a list of fields, `-` for descending', async () => {
    const s = await setup({ view: 'agenda', eventOrder: ['-title'] }, day);

    expect(listed(s)).toEqual(['Charlie', 'Bravo', 'Alpha']);
    await s.set('eventOrder', ['title']);
    expect(listed(s)).toEqual(['Alpha', 'Bravo', 'Charlie']);
    await s.set('eventOrder', ['-duration', 'title']);
    expect(listed(s)).toEqual(['Bravo', 'Alpha', 'Charlie']);
  });

  it('takes a compare function', async () => {
    const s = await setup(
      {
        view: 'agenda',
        eventOrder: (
          a: { event: { title: string } },
          b: { event: { title: string } },
        ) => b.event.title.localeCompare(a.event.title),
      },
      day,
    );

    expect(listed(s)).toEqual(['Charlie', 'Bravo', 'Alpha']);
    await s.set('eventOrder', null);
    expect(listed(s)).toEqual(['Charlie', 'Bravo', 'Alpha']);
  });

  it('decides the order of the events of the month that begin together', async () => {
    const same = [
      event('b', 'Bravo', at(11), at(12), { allDay: true }),
      event('a', 'Alpha', at(11), at(12), { allDay: true }),
    ];
    const lines = (s: Setup) =>
      s
        .qa('[data-event]')
        .map((element) =>
          nameOf(element.querySelector('.andes-event-calendar__title-text')),
        );
    const s = await setup({ view: 'month', eventOrder: ['-title'] }, same);

    expect(lines(s)).toEqual(['Bravo', 'Alpha']);
    await s.set('eventOrder', ['title']);
    expect(lines(s)).toEqual(['Alpha', 'Bravo']);
  });
});

describe('AndesEventCalendar scrollTime and scroll position', () => {
  const tops = new WeakMap<Element, number>();
  const patched: [object, string, PropertyDescriptor | undefined][] = [];

  /** jsdom has no layout: give the scrolling box and the hours the sizes a browser would. */
  beforeEach(() => {
    const define = (
      target: object,
      name: string,
      descriptor: PropertyDescriptor,
    ) => {
      patched.push([
        target,
        name,
        Object.getOwnPropertyDescriptor(target, name),
      ]);
      Object.defineProperty(target, name, {
        configurable: true,
        ...descriptor,
      });
    };
    const has = (element: Element, name: string) =>
      element.classList.contains(`andes-event-calendar__${name}`);
    define(Element.prototype, 'scrollTop', {
      get(this: Element) {
        return tops.get(this) ?? 0;
      },
      set(this: Element, value: number) {
        tops.set(this, value);
        this.dispatchEvent(new Event('scroll'));
      },
    });
    define(HTMLElement.prototype, 'scrollHeight', {
      get(this: HTMLElement) {
        return this.hasAttribute('data-scroll') ? 3000 : 0;
      },
    });
    define(HTMLElement.prototype, 'clientHeight', {
      get(this: HTMLElement) {
        return this.hasAttribute('data-scroll') ? 500 : 0;
      },
    });
    define(HTMLElement.prototype, 'offsetHeight', {
      get(this: HTMLElement) {
        return has(this, 'body') ? 1344 : has(this, 'header') ? 100 : 0;
      },
    });
    define(HTMLElement.prototype, 'getBoundingClientRect', {
      value(this: HTMLElement) {
        const scroller = this.closest('[data-scroll]');
        const top = has(this, 'body')
          ? 100 - (scroller ? (tops.get(scroller) ?? 0) : 0)
          : 0;
        return { top, bottom: top, left: 0, right: 0, width: 0, height: 0 };
      },
    });
  });

  afterEach(() => {
    for (const [target, name, original] of patched.splice(0).reverse()) {
      if (original) {
        Object.defineProperty(target, name, original);
      } else {
        delete (target as Record<string, unknown>)[name];
      }
    }
  });

  const hours = (minutes: number) => (minutes / 1440) * 1344 - 14;

  it('scrolls to `scrollTime`: its hour at the top of the hours, under the sticky heads', async () => {
    const s = await setup({ scrollTime: '08:00' });
    const scroller = s.q('[data-scroll]') as HTMLElement;

    expect(scroller.scrollTop).toBeCloseTo(hours(480), 0);
    await s.set('scrollTime', '10:00');
    expect(scroller.scrollTop).toBeCloseTo(hours(600), 0);
  });

  it('opens on the start of the working hours, or eight in the morning, without one', async () => {
    const plain = await setup();
    expect((plain.q('[data-scroll]') as HTMLElement).scrollTop).toBeCloseTo(
      hours(480),
      0,
    );
    const working = await setup({
      workingHours: { from: '09:30', to: '17:00' },
    });
    expect((working.q('[data-scroll]') as HTMLElement).scrollTop).toBeCloseTo(
      hours(570),
      0,
    );
  });

  it('scrolls again whenever scrollTime changes, and reads a time that is not one as the default', async () => {
    const s = await setup({ scrollTime: '08:00' });
    const scroller = s.q('[data-scroll]') as HTMLElement;

    await s.set('scrollTime', '12:00');
    expect(scroller.scrollTop).toBeCloseTo(hours(720), 0);
    await s.set('scrollTime', '06:00');
    expect(scroller.scrollTop).toBeCloseTo(hours(360), 0);
    await s.set('scrollTime', 'soon');
    expect(scroller.scrollTop).toBeCloseTo(hours(480), 0);
  });

  it('leaves the scroll where it is when moving to another period', async () => {
    const s = await setup({ scrollTime: '15:00' });
    const scroller = s.q('[data-scroll]') as HTMLElement;
    const before = scroller.scrollTop;

    s.calendar.next();
    await settle(s.fixture);
    s.calendar.previous();
    await settle(s.fixture);
    s.calendar.next();
    await settle(s.fixture);

    expect(s.q('[data-scroll]')).toBe(scroller);
    expect(scroller.scrollTop).toBe(before);
  });

  it('shows the same time when switching between week, days and day', async () => {
    const s = await setup({ scrollTime: '08:00' });
    (s.q('[data-scroll]') as HTMLElement).scrollTop = hours(840);

    await s.set('view', 'day');
    const day = s.q('[data-scroll]') as HTMLElement;
    expect(day.scrollTop).toBeCloseTo(hours(840), -1);
    await s.set('view', 'days');
    await s.set('view', 'week');
    expect((s.q('[data-scroll]') as HTMLElement).scrollTop).toBeCloseTo(
      hours(840),
      -1,
    );
  });
});

describe('AndesEventCalendar narrow screens and sideways scroll', () => {
  it('sets the narrowest column from `columnMinWidth`, in pixels or any CSS length', async () => {
    const s = await setup({ columnMinWidth: 96 });
    expect(
      s.root.style.getPropertyValue('--andes-event-calendar-column-min-width'),
    ).toBe('96px');

    await s.set('columnMinWidth', '6rem');
    expect(
      s.root.style.getPropertyValue('--andes-event-calendar-column-min-width'),
    ).toBe('6rem');

    await s.set('columnMinWidth', null);
    expect(
      s.root.style.getPropertyValue('--andes-event-calendar-column-min-width'),
    ).toBe('');
  });

  it('gives the day columns a floor in a calendar narrower than a phone screen, and scrolls', () => {
    const query = css.slice(css.indexOf('@container (max-width: 40rem)'));
    const rule = query.slice(0, query.indexOf('\n}\n'));

    expect(rule).toContain('--_col: max(var(--_col-min), var(--_col-narrow))');
    expect(css).toContain(
      '--_col-narrow: var(--andes-event-calendar-column-min-width, 5rem)',
    );
    expect(css).toContain('container-type: inline-size');
    // Everything that lays out the columns reads the same width, so the heads stay over their columns.
    expect(
      css.match(/minmax\(var\(--_col\), 1fr\)/g)?.length,
    ).toBeGreaterThanOrEqual(3);
    expect(css).toContain(
      '--_grid-min: calc(var(--_gutter) + var(--columns) * var(--_col))',
    );
    expect(css).not.toMatch(/minmax\(var\(--_col-min\)/);
  });

  it('keeps 21 columns (three resources over a week) at a width that makes the grid scroll', async () => {
    const s = await setup({ resources: ROOMS });

    expect(
      s
        .q('.andes-event-calendar__timegrid')
        ?.style.getPropertyValue('--columns'),
    ).toBe('21');
    // 21 columns of at least 7.5rem and the hours: 160rem, far past a 1024px (64rem) calendar.
    expect(css).toContain(
      '--_col-min: var(--andes-event-calendar-column-min-width, 7.5rem)',
    );
    const body = css
      .slice(css.indexOf('.andes-event-calendar__body {'))
      .split('}')[0];
    expect(body).toContain('min-inline-size: var(--_grid-min)');
    const header = css
      .slice(css.indexOf('.andes-event-calendar__header {'))
      .split('}')[0];
    expect(header).toContain('min-inline-size: var(--_grid-min)');
    const scroll = css
      .slice(css.indexOf('.andes-event-calendar__scroll {'))
      .split('}')[0];
    expect(scroll).toContain('overflow: auto');
  });
});
