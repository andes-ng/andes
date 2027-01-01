import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AndesDatePicker, type AndesTimeOptions } from '../date-picker';
import { AndesInputNumber } from '../input-number';
import { AndesTag } from '../tag';
import type { AndesRecurrencePickerExtraLabels } from './recurrence-picker-labels';
import {
  andesRecurrenceDuration,
  andesRecurrenceMinutes,
  type AndesRecurrenceTime,
} from './recurrence-time';

/** The hours block of `AndesRecurrencePicker`; not part of the public API. */
@Component({
  selector: 'andes-recurrence-time-fields',
  imports: [AndesDatePicker, AndesInputNumber, AndesTag],
  templateUrl: './recurrence-time-fields.html',
  styleUrl: './recurrence-parts.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRecurrenceTimeFields {
  readonly time = model<AndesRecurrenceTime | null>(null);
  readonly labels = input.required<AndesRecurrencePickerExtraLabels>();
  readonly idPrefix = input.required<string>();
  readonly timeOptions = input<AndesTimeOptions | null>(null);
  readonly locale = input<string | undefined>(undefined);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly disabled = input(false);

  protected readonly startDate = computed(() => toClock(this.time()?.start));
  protected readonly endDate = computed(() => toClock(this.time()?.end));
  protected readonly duration = computed(() =>
    andesRecurrenceDuration(this.time()),
  );
  protected readonly worked = computed(() => {
    const minutes = this.duration()?.workMinutes ?? 0;
    return this.labels().worked(Math.floor(minutes / 60), minutes % 60);
  });
  protected readonly breakTooLong = computed(() => {
    const duration = this.duration();
    return !!duration && duration.breakMinutes > duration.spanMinutes;
  });

  protected setClock(side: 'start' | 'end', value: unknown): void {
    const text =
      value instanceof Date && !Number.isNaN(value.getTime())
        ? `${pad(value.getHours())}:${pad(value.getMinutes())}`
        : '';
    this.patch({ [side]: text });
  }

  protected setBreak(value: unknown): void {
    const minutes = Math.max(0, Math.trunc(Number(value) || 0));
    this.patch({ breakMinutes: minutes });
  }

  private patch(change: Partial<AndesRecurrenceTime>): void {
    if (this.disabled()) {
      return;
    }
    const next = { start: '', end: '', ...this.time(), ...change };
    this.time.set(next.start || next.end || next.breakMinutes ? next : null);
  }
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A `Date` holding the wall-clock time, as the time picker reads it. */
function toClock(text: string | undefined): Date | null {
  const minutes = andesRecurrenceMinutes(text ?? '');
  return minutes === null ? null : new Date(2000, 0, 1, 0, minutes);
}
