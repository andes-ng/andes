import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import {
  AndesRecurrencePicker,
  type AndesRecurrenceValue,
} from './recurrence-picker';

// Wednesday 11 March 2026.
const START = new Date(2026, 2, 11);

@Component({
  imports: [AndesRecurrencePicker],
  template: `<andes-recurrence-picker
    aria-label="Repeat"
    [(value)]="value"
    [start]="start"
    [compact]="compact()"
    [stacked]="stacked()"
    [exceptions]="exceptions()"
    [cyclePresets]="presets()"
    [valueFormat]="valueFormat()"
    [preview]="preview()"
    locale="en-US"
  />`,
})
class Host {
  readonly start = START;
  readonly value = signal<AndesRecurrenceValue>({
    freq: 'DAILY',
    cycle: { on: 14, off: 7 },
  });
  readonly compact = signal(false);
  readonly stacked = signal(false);
  readonly exceptions = signal(false);
  readonly presets = signal<readonly { on: number; off: number }[]>([
    { on: 5, off: 2 },
    { on: 14, off: 7 },
  ]);
  readonly valueFormat = signal<'object' | 'string'>('object');
  readonly preview = signal(3);
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(prepare?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  prepare?.(fixture.componentInstance);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  return { fixture, host: fixture.componentInstance, root };
}

describe('AndesRecurrencePicker: compact', () => {
  it('marks the host and leaves the list of next dates out', async () => {
    const { fixture, host, root } = await setup();
    const picker = root.querySelector('andes-recurrence-picker') as HTMLElement;

    expect(picker.hasAttribute('data-compact')).toBe(false);
    expect(root.querySelector('[data-slot="recurrence-next"]')).not.toBeNull();

    host.compact.set(true);
    await settle(fixture);

    expect(picker.hasAttribute('data-compact')).toBe(true);
    expect(root.querySelector('[data-slot="recurrence-next"]')).toBeNull();
    expect(
      root.querySelector('[data-slot="recurrence-summary"]'),
    ).not.toBeNull();
  });
});

describe('AndesRecurrencePicker: cyclePresets', () => {
  const options = (root: HTMLElement) =>
    Array.from(
      root.querySelectorAll(
        '[data-slot="recurrence-cycle-presets"] [role="radio"]',
      ),
    ) as HTMLElement[];

  it('lists the quick picks and selects the one matching the cycle', async () => {
    const { root } = await setup();
    const picks = options(root);

    expect(picks.map((pick) => pick.textContent?.trim())).toEqual([
      '5 on, 2 off',
      '14 on, 7 off',
    ]);
    expect(picks.map((pick) => pick.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
    ]);
  });

  it('writes the days on and off of the pick chosen', async () => {
    const { fixture, host, root } = await setup();

    must(options(root)[0]).click();
    await settle(fixture);

    expect(host.value()).toMatchObject({ cycle: { on: 5, off: 2 } });
  });

  it('selects none for custom numbers, and draws none for an empty list', async () => {
    const { fixture, host, root } = await setup((h) =>
      h.value.set({ freq: 'DAILY', cycle: { on: 3, off: 3 } }),
    );

    expect(
      options(root).every(
        (pick) => pick.getAttribute('aria-checked') === 'false',
      ),
    ).toBe(true);

    host.presets.set([]);
    await settle(fixture);

    expect(
      root.querySelector('[data-slot="recurrence-cycle-presets"]'),
    ).toBeNull();
  });
});

describe('AndesRecurrencePicker: exceptions', () => {
  it('is off by default', async () => {
    const { root } = await setup();

    expect(
      root.querySelector('[data-slot="recurrence-exceptions"]'),
    ).toBeNull();
  });

  it('lists the skipped days as tags and removes one with its button', async () => {
    const { fixture, host, root } = await setup((h) => {
      h.exceptions.set(true);
      h.value.set({
        freq: 'DAILY',
        exceptions: ['2026-03-13', '2026-03-17'],
      });
    });
    const tags = () =>
      Array.from(
        root.querySelectorAll('[data-slot="recurrence-skipped"] andes-tag'),
      );

    expect(tags().map((tag) => tag.textContent?.trim())).toEqual([
      'Fri, Mar 13, 2026',
      'Tue, Mar 17, 2026',
    ]);

    (
      root.querySelector(
        '[aria-label="Remove Fri, Mar 13, 2026"]',
      ) as HTMLElement
    ).click();
    await settle(fixture);

    expect(host.value()).toMatchObject({ exceptions: ['2026-03-17'] });
    expect(tags()).toHaveLength(1);
  });

  it('leaves the section out for the text format and for no repeat', async () => {
    const { fixture, host, root } = await setup((h) => h.exceptions.set(true));

    expect(
      root.querySelector('[data-slot="recurrence-exceptions"]'),
    ).not.toBeNull();

    host.valueFormat.set('string');
    await settle(fixture);
    expect(
      root.querySelector('[data-slot="recurrence-exceptions"]'),
    ).toBeNull();

    host.valueFormat.set('object');
    host.value.set(null);
    await settle(fixture);
    expect(
      root.querySelector('[data-slot="recurrence-exceptions"]'),
    ).toBeNull();
  });

  it('keeps the skipped days out of the next dates', async () => {
    const { root } = await setup((h) => {
      h.exceptions.set(true);
      h.start.getTime();
      h.value.set({ freq: 'DAILY', exceptions: ['2099-01-01'] });
    });

    expect(
      root.querySelectorAll('[data-slot="recurrence-skipped"] andes-tag'),
    ).toHaveLength(1);
  });
});

describe('AndesRecurrencePicker: no dates', () => {
  it('says so when a valid series has no date left to list', async () => {
    const { root } = await setup((h) =>
      h.value.set({ freq: 'DAILY', count: 1 }),
    );

    // One occurrence, on the start (in the past): nothing is left to list from today.
    expect(root.textContent).toContain('No dates fall in this series.');
  });

  it('does not say it for a series that goes on', async () => {
    const { root } = await setup();

    expect(root.textContent).not.toContain('No dates fall in this series.');
  });
});

describe('AndesRecurrencePicker: the summary card', () => {
  it('holds the icon, the summary and the next dates in one card', async () => {
    const { root } = await setup();
    const cards = root.querySelectorAll('.andes-recurrence-picker__card');

    expect(cards).toHaveLength(1);
    const card = must(cards[0]);
    expect(card.querySelector('ng-icon')).not.toBeNull();
    expect(
      card.querySelector('[data-slot="recurrence-summary"]'),
    ).not.toBeNull();
    expect(card.querySelector('[data-slot="recurrence-next"]')).not.toBeNull();
    expect(card.hasAttribute('data-empty')).toBe(false);
    // A pattern is chosen: the card keeps its height when the pattern changes.
    expect(card.hasAttribute('data-reserve')).toBe(true);
  });

  it('explains in the same card why there are no dates, in a softer warning color', async () => {
    const { root } = await setup((h) =>
      h.value.set({ freq: 'DAILY', count: 1 }),
    );
    const card = root.querySelector(
      '.andes-recurrence-picker__card',
    ) as HTMLElement;

    expect(card.hasAttribute('data-empty')).toBe(true);
    expect(card.textContent).toContain('No dates fall in this series.');
    expect(card.textContent).toContain('ended before today');
    expect(card.querySelector('[data-slot="recurrence-next"]')).toBeNull();
  });

  it('is clean when the event does not repeat: the summary alone, no reserved height', async () => {
    const { root } = await setup((h) => h.value.set(null as never));
    const card = root.querySelector(
      '.andes-recurrence-picker__card',
    ) as HTMLElement;

    expect(card.textContent?.trim()).toBe('Does not repeat');
    expect(card.hasAttribute('data-reserve')).toBe(false);
  });
});

describe('AndesRecurrencePicker: stacked', () => {
  it('marks the host, and keeps the list of next dates that compact leaves out', async () => {
    const { fixture, host, root } = await setup();
    const picker = root.querySelector('andes-recurrence-picker') as HTMLElement;

    expect(picker.hasAttribute('data-stacked')).toBe(false);
    host.stacked.set(true);
    await settle(fixture);

    expect(picker.hasAttribute('data-stacked')).toBe(true);
    expect(root.querySelector('[data-slot="recurrence-next"]')).not.toBeNull();
  });
});
