import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';

import { AndesCalendar, type AndesWeekday } from '../calendar';
import { AndesSegmented } from '../segmented';
import type { AndesRecurrencePickerExtraLabels } from './recurrence-picker-labels';
import type { AndesRecurrencePreviewView } from './recurrence-picker-types';
import {
  andesExpandRecurrence,
  andesNormalizeRecurrence,
  andesRecurrenceDayKey,
  type AndesRecurrenceRule,
} from './recurrence-rule';

/** The most days a cycle strip draws; a longer cycle is not legible as one. */
const MAX_STRIP_DAYS = 56;

/** The dates of `AndesRecurrencePicker` as a list, a calendar or a cycle; not public. */
@Component({
  selector: 'andes-recurrence-preview',
  imports: [AndesCalendar, AndesSegmented],
  templateUrl: './recurrence-preview.html',
  styleUrl: './recurrence-preview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRecurrencePreview {
  readonly rule = input.required<AndesRecurrenceRule | null>();
  readonly start = input.required<Date>();
  readonly dates = input.required<readonly { key: string; label: string }[]>();
  /** The hours, written after each date. */
  readonly hours = input('');
  readonly views = input.required<readonly AndesRecurrencePreviewView[]>();
  readonly labels = input.required<AndesRecurrencePickerExtraLabels>();
  readonly nextLabel = input.required<string>();
  readonly idPrefix = input.required<string>();
  readonly locale = input<string | undefined>(undefined);
  readonly weekStartsOn = input<AndesWeekday>(1);

  /** A cycle strip needs a pattern that repeats by days: on/off blocks, or weeks. */
  private readonly stripLength = computed(() => {
    const rule = this.rule();
    if (!rule) {
      return 0;
    }
    const { cycle, freq, interval } = andesNormalizeRecurrence(rule);
    const length = cycle
      ? cycle.on + cycle.off
      : freq === 'WEEKLY'
        ? interval * 7
        : 0;
    return length <= MAX_STRIP_DAYS ? length : 0;
  });

  protected readonly available = computed(() =>
    this.views().filter((view) => view !== 'cycle' || this.stripLength() > 0),
  );

  private readonly chosen = signal<AndesRecurrencePreviewView | null>(null);
  protected readonly view = computed<AndesRecurrencePreviewView>(() => {
    const chosen = this.chosen();
    const available = this.available();
    return chosen && available.includes(chosen)
      ? chosen
      : (available[0] ?? 'list');
  });

  protected readonly viewOptions = computed(() => {
    const text = this.labels();
    const names = {
      list: text.viewList,
      calendar: text.viewCalendar,
      cycle: text.viewCycle,
    };
    return this.available().map((value) => ({ value, label: names[value] }));
  });

  protected choose(view: unknown): void {
    this.chosen.set(view as AndesRecurrencePreviewView);
  }

  private datesBetween(from: Date, to: Date): Set<string> {
    const rule = this.rule();
    return new Set(
      rule
        ? andesExpandRecurrence(rule, this.start(), from, to, 400).map(
            andesRecurrenceDayKey,
          )
        : [],
    );
  }

  /** One whole cycle, or the weeks of a weekly rule, from the week of the first day. */
  protected readonly strip = computed(() => {
    const length = this.stripLength();
    const rule = this.rule();
    if (!rule || !length) {
      return [];
    }
    const start = this.start();
    const back = andesNormalizeRecurrence(rule).cycle
      ? 0
      : (start.getDay() - this.weekStartsOn() + 7) % 7;
    const day = (offset: number) =>
      new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() - back + offset,
      );
    const on = this.datesBetween(day(0), day(length));
    const weekday = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'narrow',
    });
    const full = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const text = this.labels();
    return Array.from({ length }, (_, index) => {
      const date = day(index);
      const key = andesRecurrenceDayKey(date);
      return {
        key,
        on: on.has(key),
        weekday: weekday.format(date),
        number: date.getDate(),
        name: `${full.format(date)}: ${on.has(key) ? text.onDay : text.offDay}`,
      };
    });
  });

  /** The month on show: the first day's, until the user moves. */
  protected readonly month = linkedSignal(() => this.start());

  private readonly monthDates = computed(() => {
    const month = this.month();
    // The days of the neighbouring months that share the grid are included.
    return this.datesBetween(
      new Date(month.getFullYear(), month.getMonth(), -6),
      new Date(month.getFullYear(), month.getMonth() + 1, 8),
    );
  });

  protected isOccurrence(date: Date): boolean {
    return this.monthDates().has(andesRecurrenceDayKey(date));
  }
}
