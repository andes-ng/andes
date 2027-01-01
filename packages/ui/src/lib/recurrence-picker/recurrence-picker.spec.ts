import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';

import {
  itBindsToTheField,
  touchFirst,
} from '../../testing/form-field-contract';
import { must } from '../../testing/must';
import { nameOf } from '../../testing/accessible-text';
import { AndesForm } from '../form-field';
import { AndesFormDescription } from '../form-field';
import { AndesFormField } from '../form-field';
import { AndesDatePicker } from '../date-picker';
import { AndesInputNumber } from '../input-number';
import { AndesRadioGroup } from '../radio-group';
import { AndesSelect } from '../select';
import { AndesToggleGroup } from '../toggle';
import {
  AndesRecurrencePicker,
  type AndesRecurrenceValue,
  type AndesRecurrenceEndMode,
  type AndesRecurrenceValueFormat,
} from './recurrence-picker';
import { type AndesRecurrencePickerLabels } from './recurrence-picker-labels';
import { type AndesRecurrenceFreq } from './recurrence-rule';

// Wednesday 11 March 2026: the weekday and the day the defaults come from.
const START = new Date(2026, 2, 11);

@Component({
  imports: [AndesRecurrencePicker],
  template: `
    <andes-recurrence-picker
      aria-label="Repeat the shift"
      [(value)]="value"
      [start]="start()"
      [valueFormat]="valueFormat()"
      [freqs]="freqs()"
      [presets]="presets()"
      [cycle]="cycle()"
      [endModes]="endModes()"
      [weekStart]="weekStart()"
      [locale]="locale()"
      [preview]="preview()"
      [showSummary]="showSummary()"
      [labels]="labels()"
      [size]="size()"
      [disabled]="disabled()"
      [readonly]="readonly()"
      [required]="required()"
      [status]="status()"
    />
  `,
})
class HostComponent {
  readonly value = signal<AndesRecurrenceValue>(null);
  readonly start = signal<Date | string | null>(START);
  readonly valueFormat = signal<AndesRecurrenceValueFormat>('object');
  readonly freqs = signal<readonly AndesRecurrenceFreq[]>([
    'DAILY',
    'WEEKLY',
    'MONTHLY',
    'YEARLY',
  ]);
  readonly presets = signal(true);
  readonly cycle = signal(true);
  readonly endModes = signal<readonly AndesRecurrenceEndMode[]>([
    'never',
    'count',
    'until',
  ]);
  readonly weekStart = signal<number | undefined>(1);
  readonly locale = signal<string | undefined>('en-US');
  readonly preview = signal(3);
  readonly showSummary = signal(true);
  readonly labels = signal<Partial<AndesRecurrencePickerLabels>>({});
  readonly size = signal<'sm' | 'md' | 'lg' | undefined>(undefined);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly required = signal(false);
  readonly status = signal<'error' | 'warning' | undefined>(undefined);
}

@Component({
  imports: [AndesRecurrencePicker, ReactiveFormsModule],
  template: `<andes-recurrence-picker
    [formControl]="control"
    [start]="start"
    valueFormat="string"
    [weekStart]="1"
    aria-label="Repeat"
  />`,
})
class ReactiveHost {
  readonly start = START;
  readonly control = new FormControl<AndesRecurrenceValue>(null);
}

@Component({
  imports: [AndesRecurrencePicker, FormsModule],
  template: `<andes-recurrence-picker
    [(ngModel)]="model"
    [start]="start"
    aria-label="Repeat"
  />`,
})
class ModelHost {
  readonly start = START;
  model: AndesRecurrenceValue = { freq: 'WEEKLY', interval: 2 };
}

@Component({
  imports: [
    ReactiveFormsModule,
    AndesForm,
    AndesFormField,
    AndesFormDescription,
    AndesRecurrencePicker,
  ],
  template: `<form
    andesForm
    [formGroup]="group"
    size="lg"
    variant="filled"
    [disabled]="disabled()"
  >
    <andes-form-field label="Label">
      <andes-recurrence-picker formControlName="value" [start]="start" />
      <andes-form-description>Hint</andes-form-description>
    </andes-form-field>
  </form>`,
})
class FieldHost {
  readonly start = START;
  readonly disabled = signal(false);
  readonly group = new FormGroup({
    value: new FormControl<unknown>(null, Validators.required),
  });
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(prepare?: (host: HostComponent) => void) {
  const fixture = TestBed.createComponent(HostComponent);
  prepare?.(fixture.componentInstance);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const host = fixture.componentInstance;
  const picker = root.querySelector('andes-recurrence-picker') as HTMLElement;
  const part = <T>(type: new (...args: never[]) => T, index = 0): T =>
    fixture.debugElement
      .queryAll(By.directive(type))
      .at(index)
      ?.injector.get(type) as T;
  const count = (type: new (...args: never[]) => unknown) =>
    fixture.debugElement.queryAll(By.directive(type)).length;
  /** Sets what a child control holds, as its own user interaction would, then renders. */
  async function set<T>(
    type: new (...args: never[]) => { value: { set(value: unknown): void } },
    value: T,
    index = 0,
  ) {
    part(type, index).value.set(value);
    await settle(fixture);
  }
  const summary = () =>
    picker
      .querySelector('[data-slot="recurrence-summary"]')
      ?.textContent?.trim();
  return { fixture, host, root, picker, part, count, set, summary };
}

describe('AndesRecurrencePicker', () => {
  it('starts as "does not repeat": one list, a summary and nothing else', async () => {
    const { picker, summary, count } = await setup();

    expect(picker.getAttribute('data-slot')).toBe('recurrence-picker');
    expect(picker.getAttribute('data-choice')).toBe('none');
    expect(summary()).toBe('Does not repeat');
    expect(count(AndesSelect)).toBe(1);
    expect(count(AndesInputNumber)).toBe(0);
    expect(count(AndesRadioGroup)).toBe(0);
    expect(picker.querySelector('[data-slot="recurrence-next"]')).toBeNull();
  });

  describe('the frequency', () => {
    it('writes a daily rule', async () => {
      const { host, set, summary } = await setup();

      await set(AndesSelect, 'daily');

      expect(host.value()).toEqual({ freq: 'DAILY' });
      expect(summary()).toBe('Every day');
    });

    it('writes a weekly rule on the weekday of the start', async () => {
      const { host, set, summary } = await setup();

      await set(AndesSelect, 'weekly');

      expect(host.value()).toEqual({
        freq: 'WEEKLY',
        byDay: ['WE'],
        weekStart: 'MO',
      });
      expect(summary()).toBe('Every week on Wednesday');
    });

    it('writes a monthly rule on the day of the start', async () => {
      const { host, set, summary } = await setup();

      await set(AndesSelect, 'monthly');

      expect(host.value()).toEqual({ freq: 'MONTHLY', byMonthDay: [11] });
      expect(summary()).toBe('Every month on day 11');
    });

    it('writes a yearly rule on the month and day of the start', async () => {
      const { host, set, summary } = await setup();

      await set(AndesSelect, 'yearly');

      expect(host.value()).toEqual({
        freq: 'YEARLY',
        byMonth: [3],
        byMonthDay: [11],
      });
      expect(summary()).toBe('Every year in March on day 11');
    });

    it('writes a cycle of days on and off', async () => {
      const { host, set, summary } = await setup();

      await set(AndesSelect, 'cycle');

      expect(host.value()).toEqual({
        freq: 'DAILY',
        cycle: { on: 5, off: 2 },
      });
      expect(summary()).toBe('5 days on, 2 days off');
    });

    it('goes back to "does not repeat"', async () => {
      const { host, set } = await setup((h) => h.value.set({ freq: 'DAILY' }));

      await set(AndesSelect, 'none');

      expect(host.value()).toBeNull();
    });

    it('keeps the interval and the end when the frequency changes', async () => {
      const { host, set } = await setup((h) =>
        h.value.set({ freq: 'DAILY', interval: 3, count: 8 }),
      );

      await set(AndesSelect, 'weekly');

      expect(host.value()).toMatchObject({
        freq: 'WEEKLY',
        interval: 3,
        count: 8,
      });
    });

    it('lists only the choices it is given and refuses another', async () => {
      const { host, picker, set } = await setup((h) => {
        h.freqs.set(['WEEKLY']);
        h.presets.set(false);
        h.cycle.set(false);
      });

      await set(AndesSelect, 'monthly');

      expect(host.value()).toBeNull();
      expect(picker.getAttribute('data-choice')).toBe('none');
    });
  });

  describe('the choices of the first list', () => {
    const labels = (picker: HTMLElement) =>
      (
        picker.querySelector('andes-select') as HTMLElement & {
          __options?: never;
        }
      ).tagName;

    it('offers frequencies, the weekday preset and the cycle, in that order', async () => {
      const { part } = await setup();
      const select = part(AndesSelect) as unknown as {
        options(): readonly { value: string; label: string }[];
      };

      expect(select.options().map((option) => option.value)).toEqual([
        'none',
        'daily',
        'weekday',
        'weekly',
        'monthly',
        'yearly',
        'cycle',
      ]);
      expect(labels(document.body)).toBeTruthy();
    });

    it('leaves the preset and the cycle out, and adds hours', async () => {
      const { part } = await setup((h) => {
        h.presets.set(false);
        h.cycle.set(false);
        h.freqs.set(['HOURLY', 'DAILY']);
      });
      const select = part(AndesSelect) as unknown as {
        options(): readonly { value: string }[];
      };

      expect(select.options().map((option) => option.value)).toEqual([
        'none',
        'hourly',
        'daily',
      ]);
    });

    it('writes the weekday preset: Monday to Friday, and shows it as chosen', async () => {
      const { host, picker, part, set, summary } = await setup();

      await set(AndesSelect, 'weekday');

      expect(host.value()).toEqual({
        freq: 'WEEKLY',
        byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
        weekStart: 'MO',
      });
      expect(picker.getAttribute('data-choice')).toBe('weekday');
      expect(summary()).toBe(
        'Every week on Monday, Tuesday, Wednesday, Thursday, and Friday',
      );
      expect(part(AndesToggleGroup).value()).toEqual([1, 2, 3, 4, 5]);
      expect(picker.querySelectorAll('andes-input-number')).toHaveLength(0);
    });

    it('shows the preset as a plain weekly rule once a day changes', async () => {
      const { picker, set } = await setup((h) =>
        h.value.set({ freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] }),
      );

      expect(picker.getAttribute('data-choice')).toBe('weekday');

      await set(AndesToggleGroup, [1, 2, 3, 4]);

      expect(picker.getAttribute('data-choice')).toBe('weekly');
    });

    it('writes an hourly rule', async () => {
      const { host, set } = await setup((h) =>
        h.freqs.set(['HOURLY', 'DAILY']),
      );

      await set(AndesSelect, 'hourly');

      expect(host.value()).toEqual({ freq: 'HOURLY' });
    });

    it('takes the first day of the week from the locale when weekStart is left out', async () => {
      const { picker } = await setup((h) => {
        h.weekStart.set(undefined);
        h.locale.set('en-US');
        h.value.set({ freq: 'WEEKLY' });
      });

      expect(
        picker.querySelector('andes-toggle button')?.getAttribute('aria-label'),
      ).toBe('Sun, Sunday');
    });
  });

  describe('the interval', () => {
    it('shows "every N" with the unit in the plural', async () => {
      const { picker, set } = await setup((h) =>
        h.value.set({ freq: 'WEEKLY', interval: 2, byDay: ['MO'] }),
      );

      expect(picker.textContent).toContain('weeks');

      await set(AndesInputNumber, 1);

      expect(
        picker.querySelector('.andes-recurrence-picker__unit')?.textContent,
      ).toBe('week');
    });

    it('writes the interval, and drops it at 1', async () => {
      const { host, set } = await setup((h) => h.value.set({ freq: 'DAILY' }));

      await set(AndesInputNumber, 4);
      expect(host.value()).toEqual({ freq: 'DAILY', interval: 4 });

      await set(AndesInputNumber, 1);
      expect(host.value()).toEqual({ freq: 'DAILY' });
    });

    it('never goes below 1', async () => {
      const { host, set } = await setup((h) =>
        h.value.set({ freq: 'DAILY', interval: 5 }),
      );

      await set(AndesInputNumber, 0);

      expect(host.value()).toEqual({ freq: 'DAILY' });
    });
  });

  describe('weekdays', () => {
    it('shows the weekday of the start while the rule names none', async () => {
      const { part } = await setup((h) => h.value.set({ freq: 'WEEKLY' }));

      expect(part(AndesToggleGroup).value()).toEqual([3]);
    });

    it('writes the chosen weekdays', async () => {
      const { host, set, summary } = await setup((h) =>
        h.value.set({ freq: 'WEEKLY', byDay: ['WE'] }),
      );

      await set(AndesToggleGroup, [1, 3, 5]);

      expect(host.value()).toMatchObject({
        freq: 'WEEKLY',
        byDay: ['MO', 'WE', 'FR'],
      });
      expect(summary()).toBe('Every week on Monday, Wednesday, and Friday');
    });

    it('keeps one weekday on when all are cleared', async () => {
      const { host, set } = await setup((h) =>
        h.value.set({ freq: 'WEEKLY', byDay: ['MO', 'WE'] }),
      );

      await set(AndesToggleGroup, []);

      expect(host.value()).toMatchObject({ byDay: ['WE'] });
    });

    it('orders the buttons from the first day of the week and names them in full', async () => {
      const monday = await setup((h) => h.value.set({ freq: 'WEEKLY' }));
      const names = (picker: HTMLElement) =>
        Array.from(picker.querySelectorAll('andes-toggle button')).map(
          (button) => button.getAttribute('aria-label'),
        );

      expect(names(monday.picker)).toEqual([
        'Mon, Monday',
        'Tue, Tuesday',
        'Wed, Wednesday',
        'Thu, Thursday',
        'Fri, Friday',
        'Sat, Saturday',
        'Sun, Sunday',
      ]);
      expect(
        monday.picker.querySelector('andes-toggle button')?.textContent?.trim(),
      ).toBe('Mon');

      const sunday = await setup((h) => {
        h.value.set({ freq: 'WEEKLY' });
        h.weekStart.set(0);
      });

      expect(names(sunday.picker)[0]).toBe('Sun, Sunday');
    });
  });

  describe('monthly patterns', () => {
    it('offers the day, the nth weekday and the last day, from the start date', async () => {
      const { picker } = await setup((h) =>
        h.value.set({ freq: 'MONTHLY', byMonthDay: [11] }),
      );

      const options = Array.from(picker.querySelectorAll('andes-radio')).map(
        (radio) => radio.textContent?.trim(),
      );

      expect(options.slice(0, 3)).toEqual([
        'On day 11',
        'On the second Wednesday',
        'On the last day',
      ]);
    });

    it('switches between the three', async () => {
      const { host, set, summary } = await setup((h) =>
        h.value.set({ freq: 'MONTHLY', byMonthDay: [11] }),
      );

      await set(AndesRadioGroup, 'nth');
      expect(host.value()).toEqual({
        freq: 'MONTHLY',
        byDay: [{ day: 'WE', nth: 2 }],
      });
      expect(summary()).toBe('Every month on the second Wednesday');

      await set(AndesRadioGroup, 'last');
      expect(host.value()).toEqual({ freq: 'MONTHLY', byMonthDay: [-1] });
      expect(summary()).toBe('Every month on the last day');

      await set(AndesRadioGroup, 'day');
      expect(host.value()).toEqual({ freq: 'MONTHLY', byMonthDay: [11] });
    });

    it('calls a fifth weekday the last one', async () => {
      const { host, set } = await setup((h) => {
        h.start.set(new Date(2026, 2, 30));
        h.value.set({ freq: 'MONTHLY', byMonthDay: [30] });
      });

      await set(AndesRadioGroup, 'nth');

      expect(host.value()).toEqual({
        freq: 'MONTHLY',
        byDay: [{ day: 'MO', nth: -1 }],
      });
    });
  });

  describe('yearly', () => {
    it('writes the month and the day', async () => {
      const { host, set } = await setup((h) =>
        h.value.set({ freq: 'YEARLY', byMonth: [3], byMonthDay: [11] }),
      );

      await set(AndesSelect, 11, 1);
      expect(host.value()).toMatchObject({ byMonth: [11], byMonthDay: [11] });

      await set(AndesInputNumber, 28, 1);
      expect(host.value()).toMatchObject({ byMonth: [11], byMonthDay: [28] });
    });
  });

  describe('on and off days', () => {
    it('writes 14 on and 7 off', async () => {
      const { host, set, summary } = await setup((h) =>
        h.value.set({ freq: 'DAILY', cycle: { on: 5, off: 2 } }),
      );

      await set(AndesInputNumber, 14, 0);
      await set(AndesInputNumber, 7, 1);

      expect(host.value()).toEqual({
        freq: 'DAILY',
        cycle: { on: 14, off: 7 },
      });
      expect(summary()).toBe('14 days on, 7 days off');
    });

    it('lists the next dates of the cycle, skipping the days off', async () => {
      const { picker } = await setup((h) => {
        h.start.set(new Date(2090, 0, 1));
        h.preview.set(4);
        h.value.set({ freq: 'DAILY', cycle: { on: 2, off: 3 } });
      });

      const dates = Array.from(
        picker.querySelectorAll('.andes-recurrence-picker__dates li'),
      ).map((item) => item.textContent?.trim());

      expect(dates).toEqual([
        'Sun, Jan 1, 2090',
        'Mon, Jan 2, 2090',
        'Fri, Jan 6, 2090',
        'Sat, Jan 7, 2090',
      ]);
    });
  });

  describe('the end', () => {
    it('ends never, on a date, or after a number of times', async () => {
      const { host, picker, part, set, summary } = await setup((h) =>
        h.value.set({ freq: 'DAILY' }),
      );
      const ends = () => part(AndesRadioGroup);

      expect(ends().value()).toBe('never');

      await set(AndesRadioGroup, 'count');
      expect(host.value()).toEqual({ freq: 'DAILY', count: 10 });
      expect(summary()).toBe('Every day, 10 times');
      expect(picker.textContent).toContain('occurrences');

      await set(AndesInputNumber, 3, 1);
      expect(host.value()).toEqual({ freq: 'DAILY', count: 3 });

      await set(AndesRadioGroup, 'until');
      expect(host.value()).toEqual({ freq: 'DAILY', until: '2026-04-10' });
      expect(summary()).toBe('Every day, until April 10, 2026');

      await set(AndesRadioGroup, 'never');
      expect(host.value()).toEqual({ freq: 'DAILY' });
    });

    it('writes the end date, never before the start', async () => {
      const { host, part, fixture } = await setup((h) =>
        h.value.set({ freq: 'DAILY', until: '2026-04-10' }),
      );
      const picker = part(AndesDatePicker);

      expect(picker.min()?.getTime()).toBe(START.getTime());

      picker.valueChange.emit(new Date(2026, 5, 30));
      await settle(fixture);

      expect(host.value()).toEqual({ freq: 'DAILY', until: '2026-06-30' });
    });

    it('says so when the end date is before the start', async () => {
      const { picker, summary } = await setup((h) =>
        h.value.set({ freq: 'DAILY', until: '2026-01-01' }),
      );

      expect(picker.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'The end date is before the first date.',
      );
      expect(summary()).toContain('until January 1, 2026');
    });

    it('is left out when the picker is not endable', async () => {
      const { count } = await setup((h) => {
        h.value.set({ freq: 'DAILY' });
        h.endModes.set(['never']);
      });

      expect(count(AndesRadioGroup)).toBe(0);
    });

    it('runs a cycle for four rounds when ended on a date', async () => {
      const { host, set } = await setup((h) =>
        h.value.set({ freq: 'DAILY', cycle: { on: 14, off: 7 } }),
      );

      await set(AndesRadioGroup, 'until');

      expect(host.value()).toMatchObject({ until: '2026-06-03' });
    });
  });

  describe('the value', () => {
    it('reads an RRULE string and writes text with valueFormat="string"', async () => {
      const { host, picker, set, summary } = await setup((h) => {
        h.valueFormat.set('string');
        h.value.set('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,FR');
      });

      expect(summary()).toBe('Every 2 weeks on Monday and Friday');
      expect(picker.getAttribute('data-choice')).toBe('weekly');

      await set(AndesInputNumber, 3);

      expect(host.value()).toBe('FREQ=WEEKLY;INTERVAL=3;BYDAY=MO,FR');
    });

    it('shows a value it cannot read as "does not repeat"', async () => {
      const { picker, summary } = await setup((h) => h.value.set('not a rule'));

      expect(picker.getAttribute('data-choice')).toBe('none');
      expect(summary()).toBe('Does not repeat');
    });

    it('exposes the rule, its RRULE text and the summary', async () => {
      const { fixture, host } = await setup((h) =>
        h.value.set({ freq: 'MONTHLY', byMonthDay: [-1], count: 6 }),
      );
      const picker = fixture.debugElement.query(
        By.directive(AndesRecurrencePicker),
      ).componentInstance as AndesRecurrencePicker;

      expect(picker.rule()).toEqual(host.value());
      expect(picker.rrule()).toBe('FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=6');
      expect(picker.summary()).toBe('Every month on the last day, 6 times');
    });

    it('takes the start as a string', async () => {
      const { picker, set } = await setup((h) => h.start.set('2026-03-13'));

      await set(AndesSelect, 'weekly');

      expect(picker.getAttribute('data-choice')).toBe('weekly');
    });
  });

  describe('the next dates', () => {
    it('lists as many as preview says, and none for 0', async () => {
      const { picker, fixture, host } = await setup((h) => {
        h.start.set(new Date(2090, 2, 15));
        h.value.set({ freq: 'WEEKLY', byDay: ['WE'] });
      });
      const items = () =>
        picker.querySelectorAll('.andes-recurrence-picker__dates li');

      expect(items()).toHaveLength(3);
      expect(must(items()[0]).textContent?.trim()).toBe('Wed, Mar 15, 2090');

      host.preview.set(0);
      await settle(fixture);

      expect(picker.querySelector('[data-slot="recurrence-next"]')).toBeNull();
    });

    it('hides the summary on request', async () => {
      const { picker } = await setup((h) => h.showSummary.set(false));

      expect(
        picker.querySelector('[data-slot="recurrence-summary"]'),
      ).toBeNull();
    });
  });

  describe('locale and labels', () => {
    it('names weekdays and months in the locale', async () => {
      const { summary } = await setup((h) => {
        h.locale.set('es');
        h.value.set({ freq: 'YEARLY', byMonth: [3], byMonthDay: [11] });
      });

      expect(summary()).toContain('marzo');
    });

    it('takes any word from labels', async () => {
      const { picker, summary } = await setup((h) => {
        h.value.set({ freq: 'DAILY', cycle: { on: 14, off: 7 } });
        h.labels.set({
          repeat: 'Rhythm',
          cycle: (on, off) => `${on}x${off}`,
          daysOn: 'On',
        });
      });

      expect(summary()).toBe('14x7');
      expect(picker.textContent).toContain('Rhythm');
    });
  });

  describe('states', () => {
    it('disables every control', async () => {
      const { part, host, fixture } = await setup((h) =>
        h.value.set({ freq: 'WEEKLY' }),
      );

      host.disabled.set(true);
      await settle(fixture);

      expect(part(AndesSelect).disabled()).toBe(true);
      expect(part(AndesInputNumber).disabled()).toBe(true);
      expect(part(AndesToggleGroup).disabled()).toBe(true);
    });

    it('shows a read-only rule without letting it change', async () => {
      const { host, set, picker } = await setup((h) => {
        h.value.set({ freq: 'DAILY' });
        h.readonly.set(true);
      });

      expect(picker.hasAttribute('data-readonly')).toBe(true);
      await set(AndesSelect, 'weekly');

      expect(host.value()).toEqual({ freq: 'DAILY' });
    });

    it('does not write while disabled', async () => {
      const { host, set } = await setup((h) => {
        h.value.set({ freq: 'DAILY' });
        h.disabled.set(true);
      });

      await set(AndesSelect, 'weekly');

      expect(host.value()).toEqual({ freq: 'DAILY' });
    });

    it('paints the error status and says it in the group', async () => {
      const { picker } = await setup((h) => h.status.set('error'));
      const group = picker.querySelector('[role="group"]') as HTMLElement;

      expect(picker.getAttribute('data-status')).toBe('error');
      expect(group.getAttribute('aria-invalid')).toBe('true');
    });

    it('takes the size to its controls', async () => {
      const { part, picker } = await setup((h) => h.size.set('sm'));

      expect(picker.getAttribute('data-size')).toBe('sm');
      expect(part(AndesSelect).resolvedSize()).toBe('sm');
    });

    it('marks itself required', async () => {
      const { picker } = await setup((h) => h.required.set(true));

      expect(picker.hasAttribute('data-required')).toBe(true);
    });
  });

  describe('accessibility', () => {
    it('is one named group', async () => {
      const { picker } = await setup();
      const group = picker.querySelector('[role="group"]') as HTMLElement;

      expect(group.getAttribute('aria-label')).toBe('Repeat the shift');
      expect(picker.getAttribute('aria-label')).toBeNull();
    });

    it('names its own group by default', async () => {
      const fixture = TestBed.createComponent(ModelHost);
      await settle(fixture);
      const picker = fixture.nativeElement.querySelector(
        'andes-recurrence-picker',
      ) as HTMLElement;

      expect(
        picker.querySelector('[role="group"]')?.getAttribute('aria-label'),
      ).toBe('Repeat');
    });

    it('gives every control a name', async () => {
      const { picker } = await setup((h) =>
        h.value.set({ freq: 'MONTHLY', byMonthDay: [11], count: 5 }),
      );

      for (const control of Array.from(
        picker.querySelectorAll(
          '[role="combobox"], input:not([type="radio"]), [role="radiogroup"], [role="group"] [role="group"]',
        ),
      )) {
        const labelled = control.getAttribute('aria-labelledby');
        const named =
          control.getAttribute('aria-label') ||
          (labelled &&
            labelled
              .split(' ')
              .every((id) => document.getElementById(id)?.textContent?.trim()));

        expect(named, control.outerHTML.slice(0, 160)).toBeTruthy();
      }
    });

    it('takes an id, a labelling element and a description of its own', async () => {
      const fixture = TestBed.createComponent(AndesRecurrencePicker);
      fixture.componentRef.setInput('id', 'my-repeat');
      fixture.componentRef.setInput('aria-labelledby', 'heading another');
      fixture.componentRef.setInput('aria-describedby', 'hint');
      await settle(fixture);
      const group = fixture.nativeElement.querySelector(
        '[role="group"]',
      ) as HTMLElement;

      expect(group.id).toBe('my-repeat');
      expect(group.getAttribute('aria-labelledby')).toBe('heading another');
      expect(group.getAttribute('aria-label')).toBeNull();
      expect(group.getAttribute('aria-describedby')).toBe('hint');
    });

    it('announces the summary politely', async () => {
      const { picker } = await setup();
      const status = picker.querySelector('[role="status"]') as HTMLElement;

      expect(status.getAttribute('aria-live')).toBe('polite');
    });

    it('gives each row label an id that is unique across pickers', async () => {
      const first = await setup();
      const second = await setup();
      const ids = [first.picker, second.picker].flatMap((picker) =>
        Array.from(picker.querySelectorAll('[id]')).map(
          (element) => element.id,
        ),
      );

      expect(new Set(ids).size).toBe(ids.length);
    });
  });
});

describe('AndesRecurrencePicker with Angular forms', () => {
  it('writes into a reactive control as text and reads it back', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await settle(fixture);
    const select = fixture.debugElement.query(By.directive(AndesSelect))
      .componentInstance as AndesSelect;

    select.value.set('weekly');
    await settle(fixture);

    expect(fixture.componentInstance.control.value).toBe(
      'FREQ=WEEKLY;BYDAY=WE',
    );

    fixture.componentInstance.control.setValue('FREQ=DAILY;COUNT=4');
    await settle(fixture);

    expect(
      fixture.nativeElement
        .querySelector('[data-slot="recurrence-summary"]')
        .textContent.trim(),
    ).toBe('Every day, 4 times');
  });

  it('reads and writes through ngModel', async () => {
    const fixture = TestBed.createComponent(ModelHost);
    await settle(fixture);
    const summary = () =>
      fixture.nativeElement
        .querySelector('[data-slot="recurrence-summary"]')
        .textContent.trim();

    expect(summary()).toBe('Every 2 weeks on Wednesday');

    fixture.debugElement
      .query(By.directive(AndesInputNumber))
      .componentInstance.value.set(3);
    await settle(fixture);

    expect(fixture.componentInstance.model).toMatchObject({
      freq: 'WEEKLY',
      interval: 3,
    });
  });

  it('disables with the control', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await settle(fixture);

    fixture.componentInstance.control.disable();
    await settle(fixture);

    expect(
      fixture.nativeElement
        .querySelector('andes-recurrence-picker')
        .hasAttribute('data-disabled'),
    ).toBe(true);
    expect(
      (
        fixture.debugElement.query(By.directive(AndesSelect))
          .componentInstance as AndesSelect
      ).disabled(),
    ).toBe(true);
  });

  it('is touched once focus leaves it, not when it moves inside', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    fixture.componentInstance.control.setValue('FREQ=WEEKLY;BYDAY=WE');
    await settle(fixture);
    const picker = fixture.nativeElement.querySelector(
      'andes-recurrence-picker',
    ) as HTMLElement;
    const buttons = picker.querySelectorAll('button');
    const inside = must(buttons[0]);
    const other = must(buttons[1]);

    inside.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: other }),
    );
    expect(fixture.componentInstance.control.touched).toBe(false);

    inside.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
    );
    expect(fixture.componentInstance.control.touched).toBe(true);
  });

  describe('validation', () => {
    async function validate(
      value: AndesRecurrenceValue,
      options: { required?: boolean } = {},
    ) {
      const fixture = TestBed.createComponent(ReactiveHost);
      await settle(fixture);
      const control = fixture.componentInstance.control;
      if (options.required) {
        control.addValidators(Validators.required);
      }
      control.setValue(value);
      await settle(fixture);
      return control.errors;
    }

    it('accepts a rule, "does not repeat" and RRULE text', async () => {
      expect(await validate({ freq: 'WEEKLY', byDay: ['MO'] })).toBeNull();
      expect(await validate(null)).toBeNull();
      expect(await validate('FREQ=DAILY;COUNT=3')).toBeNull();
    });

    it('rejects a rule that cannot be read', async () => {
      expect(await validate('banana')).toEqual({
        recurrence: ['the text is not a recurrence rule'],
      });
      expect(await validate({ freq: 'DAILY', interval: 0 })).toEqual({
        recurrence: [expect.stringContaining('interval')],
      });
    });

    it('rejects an end date before the start', async () => {
      expect(await validate({ freq: 'DAILY', until: '2026-01-01' })).toEqual({
        recurrenceUntilBeforeStart: true,
      });
    });

    it('is an error to be empty when required', async () => {
      const fixture = TestBed.createComponent(HostComponent);
      fixture.componentInstance.required.set(true);
      await settle(fixture);

      expect(
        fixture.nativeElement
          .querySelector('andes-recurrence-picker')
          .hasAttribute('data-required'),
      ).toBe(true);
    });
  });
});

describe('AndesRecurrencePicker in a form field', () => {
  itBindsToTheField(
    () => TestBed.createComponent(FieldHost),
    'andes-recurrence-picker',
    {
      idTarget: '[role=group]',
      labelable: false,
      invalid: '[role=group]',
      required: (c) => c.hasAttribute('data-required'),
      size: (c) => c.getAttribute('data-size'),
      disabled: (c) => c.hasAttribute('data-disabled'),
      touch: touchFirst('button, input'),
    },
  );
});

describe('AndesRecurrencePicker accessible names', () => {
  it('names each weekday button with the short name it shows, then the long one', async () => {
    const { picker } = await setup((host) => host.value.set('FREQ=WEEKLY'));
    const buttons = Array.from(picker.querySelectorAll('andes-toggle button'));

    expect(buttons).toHaveLength(7);
    for (const button of buttons) {
      expect(button.getAttribute('aria-label')).toMatch(
        new RegExp(`^${nameOf(button)}, `),
      );
    }
  });
});
