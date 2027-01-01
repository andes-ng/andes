import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { must } from '../../testing/must';
import { AndesDatePicker } from '../date-picker';
import { AndesInput } from '../input';
import { AndesInputNumber } from '../input-number';
import { AndesSelect } from '../select';
import { AndesSwitch } from '../switch';
import { AndesRecurrencePicker } from './recurrence-picker';
import type {
  AndesRecurrenceField,
  AndesRecurrenceFieldValues,
  AndesRecurrencePreviewView,
  AndesRecurrenceSection,
  AndesRecurrenceTemplate,
} from './recurrence-picker-types';
import type { AndesRecurrenceRule } from './recurrence-rule';
import type { AndesRecurrenceTime } from './recurrence-time';

@Component({
  imports: [AndesRecurrencePicker],
  template: `<andes-recurrence-picker
    aria-label="Shift"
    locale="en-GB"
    [(value)]="value"
    [(time)]="time"
    [(fieldValues)]="fieldValues"
    [(start)]="start"
    [timeRange]="timeRange()"
    [startEditable]="startEditable()"
    [sectioned]="sectioned()"
    [hiddenSections]="hidden()"
    [fields]="fields()"
    [templates]="templates()"
    [previewViews]="views()"
    [exceptions]="true"
    [preview]="3"
    [disabled]="disabled()"
  />`,
})
class Host {
  readonly value = signal<AndesRecurrenceRule | string | null>({
    freq: 'DAILY',
    cycle: { on: 6, off: 1 },
  });
  readonly time = signal<AndesRecurrenceTime | null>(null);
  readonly fieldValues = signal<AndesRecurrenceFieldValues>({});
  readonly start = signal<Date>(new Date(2090, 2, 11));
  readonly timeRange = signal(false);
  readonly startEditable = signal(false);
  readonly sectioned = signal(false);
  readonly hidden = signal<readonly AndesRecurrenceSection[]>([]);
  readonly fields = signal<readonly AndesRecurrenceField[]>([]);
  readonly templates = signal<readonly AndesRecurrenceTemplate[]>([]);
  readonly views = signal<readonly AndesRecurrencePreviewView[]>(['list']);
  readonly disabled = signal(false);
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
  const section = (name: string) =>
    root.querySelector<HTMLElement>(`[data-section="${name}"]`);
  const all = <T>(type: new (...args: never[]) => T, within = 'fields') =>
    fixture.debugElement
      .queryAll(By.css(`[data-section="${within}"]`))
      .flatMap((block) => block.queryAll(By.directive(type)))
      .map((found) => found.injector.get(type) as T);
  return { fixture, host: fixture.componentInstance, root, section, all };
}

const texts = (root: Element, selector: string) =>
  Array.from(root.querySelectorAll(selector), (item) =>
    item.textContent?.replace(/\s+/g, ' ').trim(),
  );

describe('AndesRecurrencePicker: sections', () => {
  it('shows no hours, custom fields or templates until asked for', async () => {
    const { section } = await setup();

    expect(section('time')).toBeNull();
    expect(section('fields')).toBeNull();
    expect(section('templates')).toBeNull();
    expect(section('repeat')).not.toBeNull();
    expect(section('validity')).not.toBeNull();
    expect(section('exceptions')).not.toBeNull();
  });

  it('titles each block when sectioned', async () => {
    const { root } = await setup((h) => {
      h.sectioned.set(true);
      h.timeRange.set(true);
    });

    expect(texts(root, '.andes-recurrence-picker__heading')).toEqual([
      'Repeat',
      'Hours',
      'Validity',
      'Skipped dates',
      'Summary',
    ]);
  });

  it('leaves out the sections the application hides', async () => {
    const { section, root } = await setup((h) => {
      h.timeRange.set(true);
      h.hidden.set([
        'repeat',
        'time',
        'validity',
        'exceptions',
        'summary',
        'preview',
      ]);
    });

    for (const name of ['repeat', 'time', 'validity', 'exceptions']) {
      expect(section(name)).toBeNull();
    }
    expect(root.querySelector('.andes-recurrence-picker__card')).toBeNull();
  });
});

describe('AndesRecurrencePicker: hours', () => {
  it('reads the duration, the next day and a break too long', async () => {
    const { fixture, host, section } = await setup((h) => {
      h.timeRange.set(true);
      h.time.set({ start: '22:00', end: '06:00', breakMinutes: 30 });
    });
    const text = () => section('time')?.textContent?.replace(/\s+/g, ' ');

    expect(text()).toContain('7 h 30 min worked');
    expect(text()).toContain('Ends the next day');

    host.time.set({ start: '09:00', end: '09:30', breakMinutes: 60 });
    await settle(fixture);

    expect(text()).toContain('The break is longer than the shift.');
    expect(text()).not.toContain('Ends the next day');
  });

  it('writes the times and the break typed into the time model', async () => {
    const { fixture, host, all } = await setup((h) => h.timeRange.set(true));
    const [start, end] = all(AndesDatePicker, 'time');

    must(start).valueChange.emit(new Date(2000, 0, 1, 7, 5));
    must(end).valueChange.emit(new Date(2000, 0, 1, 15, 0));
    must(all(AndesInputNumber, 'time')[0]).value.set(45);
    await settle(fixture);

    expect(host.time()).toEqual({
      start: '07:05',
      end: '15:00',
      breakMinutes: 45,
    });
  });

  it('puts the hours beside each next date', async () => {
    const { root } = await setup((h) => {
      h.timeRange.set(true);
      h.time.set({ start: '22:00', end: '06:00' });
    });

    expect(texts(root, '[data-slot="recurrence-next"] li')[0]).toBe(
      'Sat, 11 Mar 2090 22:00–06:00 +1',
    );
  });
});

describe('AndesRecurrencePicker: validity', () => {
  it('edits the first day of the series and reports it', async () => {
    const { fixture, host, all } = await setup((h) =>
      h.startEditable.set(true),
    );

    must(all(AndesDatePicker, 'validity')[0]).valueChange.emit(
      new Date(2090, 3, 1),
    );
    await settle(fixture);

    expect(host.start()).toEqual(new Date(2090, 3, 1));
  });
});

describe('AndesRecurrencePicker: fields of the application', () => {
  const FIELDS: readonly AndesRecurrenceField[] = [
    { key: 'site', label: 'Site', type: 'text' },
    { key: 'seats', label: 'People needed', type: 'number', min: 1 },
    {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: [{ value: 'nurse', label: 'Nurse' }],
    },
    { key: 'paid', label: 'Paid', type: 'switch' },
    {
      key: 'color',
      label: 'Color',
      type: 'color',
      colors: [
        { value: '#2563eb', label: 'Blue' },
        { value: '#16a34a', label: 'Green' },
      ],
      section: 'Appearance',
    },
  ];

  it('draws one block per group the application names', async () => {
    const { root } = await setup((h) => {
      h.sectioned.set(true);
      h.fields.set(FIELDS);
    });

    expect(texts(root, '.andes-recurrence-picker__heading')).toEqual(
      expect.arrayContaining(['Details', 'Appearance']),
    );
  });

  it('writes what each control reports under the key of its field', async () => {
    const { fixture, host, all, root } = await setup((h) =>
      h.fields.set(FIELDS),
    );

    must(all(AndesInput)[0]).value.set('North');
    must(all(AndesInputNumber)[0]).value.set(3);
    must(all(AndesSelect)[0]).value.set('nurse');
    must(all(AndesSwitch)[0]).checked.set(true);
    await settle(fixture);
    must(root.querySelector<HTMLElement>('button[aria-label="Green"]')).click();
    await settle(fixture);

    expect(host.fieldValues()).toEqual({
      site: 'North',
      seats: 3,
      role: 'nurse',
      paid: true,
      color: '#16a34a',
    });
  });
});

describe('AndesRecurrencePicker: templates', () => {
  const TEMPLATES: readonly AndesRecurrenceTemplate[] = [
    {
      id: 'night',
      label: 'Night',
      hint: '4 on, 4 off',
      rule: { freq: 'DAILY', cycle: { on: 4, off: 4 } },
      time: { start: '22:00', end: '06:00' },
      fieldValues: { color: 'blue' },
    },
  ];

  it('fills the rule, the hours and the fields at once, keeping the skipped dates', async () => {
    const { fixture, host, root } = await setup((h) => {
      h.templates.set(TEMPLATES);
      h.value.set({ freq: 'DAILY', exceptions: ['2090-03-12'] });
      h.fieldValues.set({ site: 'North' });
    });

    const button = () =>
      must(
        root.querySelector<HTMLElement>('[data-section="templates"] button'),
      );
    button().click();
    await settle(fixture);

    expect(host.value()).toEqual({
      freq: 'DAILY',
      cycle: { on: 4, off: 4 },
      exceptions: ['2090-03-12'],
    });
    expect(host.time()).toEqual({ start: '22:00', end: '06:00' });
    expect(host.fieldValues()).toEqual({ site: 'North', color: 'blue' });
    expect(button().getAttribute('aria-pressed')).toBe('true');
  });

  it('changes nothing while disabled', async () => {
    const { fixture, host, root } = await setup((h) => {
      h.templates.set(TEMPLATES);
      h.disabled.set(true);
    });

    root
      .querySelector<HTMLElement>('[data-section="templates"] button')
      ?.click();
    await settle(fixture);

    expect(host.time()).toBeNull();
  });
});

describe('AndesRecurrencePicker: preview views', () => {
  it('draws the cycle as its days on and off, from the first day', async () => {
    const { root } = await setup((h) => h.views.set(['cycle']));
    const days = Array.from(
      root.querySelectorAll('[data-slot="recurrence-cycle"] li'),
      (day) => day.hasAttribute('data-on'),
    );

    expect(days).toEqual([true, true, true, true, true, true, false]);
  });

  it('marks the dates of the series on a month calendar', async () => {
    const { root } = await setup((h) => h.views.set(['calendar']));
    const on = texts(
      root,
      '[data-slot="recurrence-calendar"] [data-occurrence]',
    );

    // March 2090 from the 11th: 21 days, with three rest days (17, 24 and 31).
    expect(on).toHaveLength(18);
    expect(on[0]).toBe('11');
    expect(on).not.toContain('17');
  });

  it('offers a switch between the views and falls back where a cycle has no meaning', async () => {
    const { fixture, host, root } = await setup((h) =>
      h.views.set(['list', 'cycle']),
    );

    expect(root.querySelector('[data-slot="recurrence-views"]')).not.toBeNull();

    host.value.set({ freq: 'MONTHLY', byMonthDay: [1] });
    await settle(fixture);

    expect(root.querySelector('[data-slot="recurrence-views"]')).toBeNull();
    expect(root.querySelector('[data-slot="recurrence-next"]')).not.toBeNull();
  });
});
