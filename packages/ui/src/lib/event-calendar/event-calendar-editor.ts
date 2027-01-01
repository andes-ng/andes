import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';

import {
  colorFromPicker,
  pickerColorOf,
  PALETTE_SWATCHES,
} from './event-calendar-color';
import { AndesButton } from '../button';
import { AndesColorPicker } from '../color-picker';
import type { AndesColorPreset } from '../color-picker';
import { AndesDatePicker } from '../date-picker';
import { AndesDialogFooter } from '../dialog';
import { AndesFormField } from '../form-field';
import { AndesInput } from '../input';
import {
  AndesRecurrencePicker,
  andesParseRecurrence,
  type AndesRecurrenceValue,
} from '../recurrence-picker';
import type { AndesRecurrenceRule } from '../recurrence-picker';
import { AndesSelect } from '../select';
import { AndesSwitch } from '../switch';
import type { AndesCalendarResource } from './event-calendar-model';
import {
  ANDES_EVENT_CALENDAR_LABELS,
  type AndesEventCalendarDraft,
  type AndesEventCalendarLabels,
} from './event-calendar-types';

function addDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes(),
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * The form inside the event calendar's dialog: a title, the start and end (dates only for an
 * all-day event), a color, a resource and the repeat rule. It writes nothing itself; `saved`
 * carries the draft, `deleted` and `cancelled` say what the user chose.
 */
@Component({
  selector: 'andes-event-calendar-editor',
  imports: [
    AndesButton,
    AndesColorPicker,
    AndesDatePicker,
    AndesDialogFooter,
    AndesFormField,
    AndesInput,
    AndesRecurrencePicker,
    AndesSelect,
    AndesSwitch,
  ],
  templateUrl: './event-calendar-editor.html',
  styleUrl: './event-calendar-editor.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'event-calendar-editor' },
})
export class AndesEventCalendarEditor {
  readonly draft = input.required<AndesEventCalendarDraft>();
  readonly resources = input<readonly AndesCalendarResource[]>([]);
  readonly deletable = input(false);
  readonly locale = input<string | undefined>(undefined);
  readonly weekStart = input<number | undefined>(undefined);
  readonly labels = input<AndesEventCalendarLabels>(
    ANDES_EVENT_CALENDAR_LABELS,
  );

  /** The draft the user confirmed. */
  readonly saved = output<AndesEventCalendarDraft>();
  readonly deleted = output<void>();
  readonly cancelled = output<void>();

  protected readonly title = linkedSignal(() => this.draft().title);
  protected readonly allDay = linkedSignal(() => this.draft().allDay);
  protected readonly start = linkedSignal(() => this.draft().start);
  /** Exclusive end of the draft; an all-day event shows its last day instead. */
  protected readonly end = linkedSignal(() => this.draft().end);
  protected readonly color = linkedSignal(() => this.draft().color ?? '');
  protected readonly resourceId = linkedSignal(
    () => this.draft().resourceId ?? '',
  );
  protected readonly recurrence = linkedSignal<AndesRecurrenceRule | null>(
    () => this.draft().recurrence,
  );

  /** Whether Save was pressed, so the messages only show once the user tried. */
  protected readonly attempted = signal(false);

  /** What the end picker shows: the last day for an all-day event, the exclusive end otherwise. */
  protected readonly endShown = computed(() =>
    this.allDay() ? addDays(this.end(), -1) : this.end(),
  );

  protected readonly titleError = computed(() =>
    this.attempted() && !this.title().trim()
      ? this.labels().titleRequired
      : null,
  );
  protected readonly endError = computed(() =>
    this.end().getTime() <= this.start().getTime()
      ? this.labels().endBeforeStart
      : null,
  );

  /** The color the picker shows: never empty (the default when the event has none). */
  protected readonly pickerColor = computed(() => pickerColorOf(this.color()));

  /** The palette as swatches under the picker. */
  /** The words of the repeat control, written by the same `labels`. */
  protected readonly repeatLabels = computed(
    () => this.labels().recurrence ?? {},
  );

  protected readonly colorPresets = computed<readonly AndesColorPreset[]>(
    () => [
      {
        label: this.labels().fieldColor,
        colors: PALETTE_SWATCHES,
        collapsible: false,
      },
    ],
  );

  /** A color was picked: a swatch of the palette is stored by its name, any other as its hex. */
  protected setColor(value: unknown): void {
    const color = colorFromPicker(value);
    if (color) {
      this.color.set(color);
    }
  }

  protected readonly resourceOptions = computed(() => [
    { value: '', label: this.labels().noResource },
    ...this.resources().map((resource) => ({
      value: resource.id,
      label: resource.label,
    })),
  ]);

  protected setResource(value: unknown): void {
    this.resourceId.set(typeof value === 'string' ? value : '');
  }

  protected setRecurrence(value: AndesRecurrenceValue): void {
    this.recurrence.set(
      typeof value === 'string' ? andesParseRecurrence(value) : value,
    );
  }

  protected setAllDay(allDay: boolean): void {
    this.allDay.set(allDay);
    if (allDay) {
      this.start.set(startOfDay(this.start()));
      this.end.set(
        addDays(
          startOfDay(this.end()),
          this.end().getTime() > startOfDay(this.end()).getTime() ? 1 : 0,
        ),
      );
      if (this.end().getTime() <= this.start().getTime()) {
        this.end.set(addDays(this.start(), 1));
      }
    } else if (this.end().getTime() - this.start().getTime() >= 86_400_000) {
      this.end.set(new Date(this.start().getTime() + 3_600_000));
    }
  }

  protected setStart(value: unknown): void {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      return;
    }
    const length = this.end().getTime() - this.start().getTime();
    this.start.set(value);
    // Moving the start moves the end with it, so the length is kept.
    this.end.set(new Date(value.getTime() + Math.max(length, 0)));
    if (this.allDay()) {
      this.start.set(startOfDay(value));
      this.end.set(
        addDays(
          startOfDay(value),
          Math.max(1, Math.round(length / 86_400_000)),
        ),
      );
    }
  }

  protected setEnd(value: unknown): void {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      return;
    }
    this.end.set(this.allDay() ? addDays(startOfDay(value), 1) : value);
  }

  protected save(): void {
    this.attempted.set(true);
    if (this.titleError() || !this.title().trim() || this.endError()) {
      return;
    }
    this.saved.emit({
      id: this.draft().id,
      title: this.title().trim(),
      start: this.start(),
      end: this.end(),
      allDay: this.allDay(),
      color: this.color() || null,
      resourceId: this.resourceId() || null,
      recurrence: this.recurrence(),
    });
  }
}
