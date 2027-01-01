import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  effect,
  forwardRef,
  input,
  model,
  numberAttribute,
  afterNextRender,
  inject,
  Injector,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarX, lucideRepeat } from '@ng-icons/lucide';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';

import {
  andesIdRefs,
  injectAndesFieldBinding,
  provideAndesFieldBoundary,
} from '../form-field';
import { AndesSegmented } from '../segmented';
import { AndesTag } from '../tag';
import { AndesDatePicker, type AndesTimeOptions } from '../date-picker';
import { AndesInputNumber } from '../input-number';
import { AndesRadio } from '../radio-group';
import { AndesRadioGroup } from '../radio-group';
import { AndesSelect } from '../select';
import { AndesToggle } from '../toggle';
import { AndesToggleGroup } from '../toggle';
import { AndesRecurrenceCustomFields } from './recurrence-custom-fields';
import { AndesRecurrencePreview } from './recurrence-preview';
import { AndesRecurrenceTimeFields } from './recurrence-time-fields';
import {
  andesRecurrenceTimeText,
  type AndesRecurrenceTime,
} from './recurrence-time';
import type {
  AndesRecurrenceField,
  AndesRecurrenceFieldValues,
  AndesRecurrencePreviewView,
  AndesRecurrenceSection,
  AndesRecurrenceTemplate,
} from './recurrence-picker-types';
import {
  andesDescribeRecurrence,
  andesRecurrenceMonthName,
  andesRecurrenceWeekdayName,
} from './recurrence-describe';
import {
  ANDES_RECURRENCE_PICKER_EXTRA_LABELS,
  ANDES_RECURRENCE_PICKER_LABELS,
  type AndesRecurrenceChoice,
  type AndesRecurrencePickerExtraLabels,
  type AndesRecurrencePickerLabels,
} from './recurrence-picker-labels';
import {
  andesExpandRecurrence,
  andesFormatRecurrence,
  andesIsEqualRecurrence,
  andesNormalizeRecurrence,
  andesParseRecurrence,
  andesParseRecurrenceDayKey,
  andesRecurrenceDayKey,
  andesValidateRecurrence,
  andesWeekdayCode,
  type AndesRecurrenceFreq,
  type AndesRecurrenceRule,
} from './recurrence-rule';

/** What the picker holds and reports: a rule, its text, or `null` for "does not repeat". */
export type AndesRecurrenceValue = AndesRecurrenceRule | string | null;

/** Whether `value` / `ngModel` carry the rule as an object or as `FREQ=...` text. */
export type AndesRecurrenceValueFormat = 'object' | 'string';

/** How a series can end. */
export type AndesRecurrenceEndMode = 'never' | 'count' | 'until';

/** The monthly patterns the picker edits. */
type MonthlyPattern = 'day' | 'nth' | 'last';

type RecurrenceSize = 'sm' | 'md' | 'lg';

type Plain = {
  -readonly [K in keyof AndesRecurrenceRule]: AndesRecurrenceRule[K];
};

const WORKDAYS = [1, 2, 3, 4, 5];

let nextId = 0;

function toDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

function toRule(value: unknown): AndesRecurrenceRule | null {
  if (typeof value === 'string') {
    return andesParseRecurrence(value);
  }
  return value && typeof value === 'object'
    ? (value as AndesRecurrenceRule)
    : null;
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/** The first day of the week of a locale (`0` Sunday), `1` when the runtime cannot say. */
function localeWeekStart(locale: string | undefined): number {
  try {
    const info = new Intl.Locale(
      locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
    ) as unknown as {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const first = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    return typeof first === 'number' ? first % 7 : 1;
  } catch {
    return 1;
  }
}

/**
 * Marks the element it is on: the selects, numbers and date picker inside are parts of the
 * picker, not controls of the enclosing form field, so they must not take the field's id and
 * ARIA. (`viewProviders` on the picker would hide the field from the picker itself too.)
 */
@Directive({
  selector: '[andesRecurrenceFieldBoundary]',
  providers: [provideAndesFieldBoundary()],
})
export class AndesRecurrenceFieldBoundary {}

/**
 * A form control that defines how an event repeats: "every N days, weeks, months or years, on
 * these days, until a date or after N times", or a block of days on followed by days off ("14
 * on, 7 off", `cycle`).
 *
 * The value is a plain rule (`AndesRecurrenceRule`, JSON-serializable) or, with
 * `valueFormat="string"`, its `FREQ=...` text; `null` means "does not repeat". Both are
 * accepted on the way in whatever `valueFormat` says. The rule is expanded into dates with
 * `andesExpandRecurrence`, which has no dependency on this component.
 *
 * `start` is the first day of the series: it gives the defaults (the weekday of a weekly rule,
 * the day of a monthly one) and the first day of the list of next dates, and the end date cannot
 * be before it.
 *
 * For a work shift or any timed event, `timeRange` adds the hours (`[(time)]`), `fields` adds
 * the application's own fields (`[(fieldValues)]`) and `templates` offers ready-made choices;
 * these live beside the value, which stays the rule alone. `sectioned` titles each block and
 * `hiddenSections` leaves blocks out.
 *
 * Works with `ngModel`, reactive forms and `andes-form-field`. It is one `role="group"`; a
 * summary sentence is announced politely whenever the rule changes.
 *
 * Styling hooks: `--andes-recurrence-picker-gap`, `--andes-recurrence-picker-label-width`.
 */
@Component({
  selector: 'andes-recurrence-picker',
  viewProviders: [provideIcons({ lucideRepeat, lucideCalendarX })],
  imports: [
    NgIcon,
    AndesSegmented,
    AndesTag,
    AndesRecurrenceFieldBoundary,
    AndesSelect,
    AndesInputNumber,
    AndesToggleGroup,
    AndesToggle,
    AndesRadioGroup,
    AndesRadio,
    AndesDatePicker,
    AndesRecurrenceTimeFields,
    AndesRecurrenceCustomFields,
    AndesRecurrencePreview,
  ],
  templateUrl: './recurrence-picker.html',
  styleUrl: './recurrence-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AndesRecurrencePicker),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => AndesRecurrencePicker),
      multi: true,
    },
  ],
  host: {
    'data-slot': 'recurrence-picker',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-status]': 'resolvedStatus() ?? null',
    '[attr.data-required]': 'isRequired() ? "" : null',
    '[attr.data-size]': 'resolvedSize()',
    '[attr.data-compact]': 'compact() ? "" : null',
    '[attr.data-stacked]': 'stacked() ? "" : null',
    '[attr.data-sectioned]': 'sectioned() ? "" : null',
    '[attr.data-choice]': 'choice()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class AndesRecurrencePicker implements ControlValueAccessor, Validator {
  /** The rule, its text, or `null`. Two-way bindable; also set by `ngModel` / forms. */
  readonly value = model<AndesRecurrenceValue>(null);

  /**
   * The first day of the series: gives the defaults and the first of the next dates. Today when
   * left out. Two-way bindable, for `startEditable`.
   */
  readonly start = input<Date | null, unknown>(null, { transform: toDate });

  /** The first day the user picked, with `startEditable`. */
  readonly startChange = output<Date>();

  /** Offers the first day of the series as a control of the validity block. */
  readonly startEditable = input(false, { transform: booleanAttribute });

  /** Titles each block and separates them, for a form with more than the repeat itself. */
  readonly sectioned = input(false, { transform: booleanAttribute });

  /** The blocks to leave out, whatever else asks for them. */
  readonly hiddenSections = input<readonly AndesRecurrenceSection[]>([]);

  /** Adds the hours of each occurrence: start, end, break and the time worked. */
  readonly timeRange = input(false, { transform: booleanAttribute });

  /** The hours, beside the value. Two-way bindable; shown with `timeRange`. */
  readonly time = model<AndesRecurrenceTime | null>(null);

  /** Passed to the time pickers: `minuteStep`, `use12Hours`, ... */
  readonly timeOptions = input<AndesTimeOptions | null>(null);

  /** Fields the application declares; each goes to the block its `section` names. */
  readonly fields = input<readonly AndesRecurrenceField[]>([]);

  /** What the application's fields hold, by key. Two-way bindable. */
  readonly fieldValues = model<AndesRecurrenceFieldValues>({});

  /** Ready-made choices offered at the top. */
  readonly templates = input<readonly AndesRecurrenceTemplate[]>([]);

  /** How the dates can be drawn; with more than one, the user switches between them. */
  readonly previewViews = input<readonly AndesRecurrencePreviewView[]>([
    'list',
  ]);

  /** The frequencies the first list offers. `HOURLY` is left out by default. */
  readonly freqs = input<readonly AndesRecurrenceFreq[]>([
    'DAILY',
    'WEEKLY',
    'MONTHLY',
    'YEARLY',
  ]);

  /** Adds "Every weekday" to the first list: a weekly rule from Monday to Friday. */
  readonly presets = input(true, { transform: booleanAttribute });

  /** Adds the choice of a block of days on and days off ("14 on, 7 off") to the first list. */
  readonly cycle = input(true, { transform: booleanAttribute });

  /** How the series may end. With only `never` the end is left out. */
  readonly endModes = input<readonly AndesRecurrenceEndMode[]>([
    'never',
    'count',
    'until',
  ]);

  /** Whether `valueChange` and the form value carry the rule as an object or as text. */
  readonly valueFormat = input<AndesRecurrenceValueFormat>('object');

  /**
   * The first day of the week in the weekday buttons and in the rules written, `0` Sunday.
   * The locale's when left out.
   */
  readonly weekStart = input<number | undefined, unknown>(undefined, {
    transform: (value: unknown) => {
      const day = numberAttribute(value, Number.NaN);
      return day >= 0 && day <= 6 ? Math.trunc(day) : undefined;
    },
  });

  /** The BCP 47 locale of the weekday, month and date names. The runtime's when left out. */
  readonly locale = input<string | undefined>(undefined);

  /** How many of the next dates are listed under the summary. `0` hides the list. */
  readonly preview = input(5, { transform: numberAttribute });

  /**
   * The layout for a popover or a narrow column: each label sits above its control, the gaps
   * are tighter and the list of next dates is left out. The controls keep their normal size.
   */
  readonly compact = input(false, { transform: booleanAttribute });

  /**
   * Each label sits above its control and the controls take the whole width, as in a form of
   * labelled fields; unlike `compact`, the list of next dates stays.
   */
  readonly stacked = input(false, { transform: booleanAttribute });

  /**
   * Lets the user list days to skip ("except on ..."): a date picker adds one, each is a tag that
   * removes it. They are written to the rule's `exceptions`, so they need `valueFormat="object"`
   * (the `FREQ=...` text has no place for them) and the section is left out otherwise.
   */
  readonly exceptions = input(false, { transform: booleanAttribute });

  /**
   * The quick picks of a cycle, as days on and days off; the first row of the cycle controls.
   * An empty list leaves them out.
   */
  readonly cyclePresets = input<readonly { on: number; off: number }[]>([
    { on: 5, off: 2 },
    { on: 14, off: 7 },
    { on: 21, off: 7 },
  ]);

  /** Shows the summary sentence under the controls. */
  readonly showSummary = input(true, { transform: booleanAttribute });

  /** Replaces any of the words (see `AndesRecurrencePickerLabels`), the summary sentence included. */
  readonly labels = input<Partial<AndesRecurrencePickerLabels>>({});

  /** `md` unless set, or the enclosing `andesForm`'s `size`. */
  readonly size = input<RecurrenceSize | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the rule without letting the user change it. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** A value of `null` ("does not repeat") is an error: `{ required: true }`. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The validation state to paint; the enclosing field's wins when this is not set. */
  readonly status = input<'error' | 'warning' | undefined>(undefined);

  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaLabelledby = input<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  readonly ariaDescribedby = input<string | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  private readonly injector = inject(Injector);
  /** The date just picked to skip, held until the picker is emptied for the next one. */
  protected readonly draft = signal<Date | null>(null);
  private readonly uid = `andes-recurrence-picker-${nextId++}`;
  private readonly cvaDisabled = signal(false);
  private onChangeFn: (value: AndesRecurrenceValue) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;
  private onValidatorChangeFn: () => void = () => undefined;
  private validatorReady = false;

  /** The enclosing form field and form: id, ARIA, status, size and disabled. */
  protected readonly field = injectAndesFieldBinding();

  constructor() {
    // The validators depend on `required`, `start` and the value: ask the control to run them
    // again when one changes after it was set up.
    effect(() => {
      this.required();
      this.startDate();
      this.value();
      if (this.validatorReady) {
        this.onValidatorChangeFn();
      }
      this.validatorReady = true;
    });
  }

  // --- Derived state ---------------------------------------------------------------------------

  protected readonly text = computed<
    AndesRecurrencePickerLabels & AndesRecurrencePickerExtraLabels
  >(() => ({
    ...ANDES_RECURRENCE_PICKER_LABELS,
    ...ANDES_RECURRENCE_PICKER_EXTRA_LABELS,
    ...this.labels(),
  }));

  protected readonly resolvedSize = computed<RecurrenceSize>(
    () => this.size() ?? this.field.size() ?? 'md',
  );
  protected readonly resolvedStatus = computed(
    () => this.status() ?? this.field.status(),
  );
  protected readonly controlId = computed(() => this.id() ?? this.field.id());
  protected readonly labelledBy = computed(
    () =>
      this.ariaLabelledby() ??
      (this.ariaLabel() ? undefined : this.field.labelledBy()),
  );
  protected readonly describedBy = computed(() =>
    andesIdRefs(this.ariaDescribedby(), this.field.describedBy()),
  );
  protected readonly isRequired = computed(
    () => this.required() || this.field.required(),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || this.field.disabled(),
  );
  protected readonly interactive = computed(
    () => !this.isDisabled() && !this.readonly(),
  );
  protected readonly invalid = computed(
    () => this.resolvedStatus() === 'error',
  );

  /** The first day of the week in effect: `weekStart`, else the locale's. */
  protected readonly firstDay = computed(
    () =>
      (this.weekStart() ?? localeWeekStart(this.locale())) as
        0 | 1 | 2 | 3 | 4 | 5 | 6,
  );

  /** `start`, or the day picked since. */
  private readonly startDraft = linkedSignal(() => this.start());

  /** The first day of the series: `start`, else today. */
  protected readonly startDate = computed(() => {
    const start = this.startDraft() ?? new Date();
    return new Date(start.getFullYear(), start.getMonth(), start.getDate());
  });

  /** The rule being edited, `null` for "does not repeat". */
  readonly rule = computed<AndesRecurrenceRule | null>(() =>
    toRule(this.value()),
  );

  /** The rule as text, `null` for "does not repeat". */
  readonly rrule = computed(() => {
    const rule = this.rule();
    return rule ? andesFormatRecurrence(rule) : null;
  });

  private readonly normalized = computed(() => {
    const rule = this.rule();
    return rule ? andesNormalizeRecurrence(rule) : null;
  });

  /** Monday to Friday, every week: what the "every weekday" preset writes. */
  private readonly isWeekdayRule = computed(() => {
    const rule = this.normalized();
    return (
      !!rule &&
      rule.freq === 'WEEKLY' &&
      rule.interval === 1 &&
      !rule.cycle &&
      rule.byDay.length === WORKDAYS.length &&
      rule.byDay.every(
        (day, index) =>
          day.nth === undefined && day.weekday === WORKDAYS[index],
      )
    );
  });

  protected readonly choice = computed<AndesRecurrenceChoice>(() => {
    const rule = this.normalized();
    if (!rule) {
      return 'none';
    }
    if (rule.cycle) {
      return 'cycle';
    }
    if (this.presets() && this.isWeekdayRule()) {
      return 'weekday';
    }
    return rule.freq.toLowerCase() as AndesRecurrenceChoice;
  });

  protected readonly choiceOptions = computed(() => {
    const text = this.text().choices;
    const freqs = this.freqs();
    const values: AndesRecurrenceChoice[] = ['none'];
    for (const freq of ['HOURLY', 'DAILY'] as const) {
      if (freqs.includes(freq)) {
        values.push(freq.toLowerCase() as AndesRecurrenceChoice);
      }
    }
    if (this.presets()) {
      values.push('weekday');
    }
    for (const freq of ['WEEKLY', 'MONTHLY', 'YEARLY'] as const) {
      if (freqs.includes(freq)) {
        values.push(freq.toLowerCase() as AndesRecurrenceChoice);
      }
    }
    if (this.cycle()) {
      values.push('cycle');
    }
    return values.map((value) => ({ value, label: text[value] }));
  });

  protected readonly interval = computed(
    () => this.normalized()?.interval ?? 1,
  );
  protected readonly freq = computed(() => this.normalized()?.freq ?? 'DAILY');
  protected readonly unit = computed(() =>
    this.text().unit(this.freq(), this.interval()),
  );

  protected readonly cycleOn = computed(
    () => this.normalized()?.cycle?.on ?? 1,
  );
  protected readonly cycleOff = computed(
    () => this.normalized()?.cycle?.off ?? 0,
  );

  /** Whether the weekday buttons are shown. */
  protected readonly showWeekdays = computed(() => {
    const choice = this.choice();
    return choice === 'weekly' || choice === 'weekday';
  });

  /** The weekday buttons, from the first day of the week. */
  protected readonly weekdayButtons = computed(() => {
    const locale = this.locale();
    return Array.from({ length: 7 }, (_, index) => {
      const weekday = (this.firstDay() + index) % 7;
      return {
        weekday,
        short: andesRecurrenceWeekdayName(weekday, 'short', locale),
        long: andesRecurrenceWeekdayName(weekday, 'long', locale),
        // The short name is what the button shows, so the accessible name starts with it.
        name: `${andesRecurrenceWeekdayName(weekday, 'short', locale)}, ${andesRecurrenceWeekdayName(weekday, 'long', locale)}`,
      };
    });
  });

  /** The weekdays on: the rule's, or the weekday of the start while it names none. */
  protected readonly selectedWeekdays = computed<number[]>(() => {
    const days = this.normalized()?.byDay.map((day) => day.weekday) ?? [];
    return days.length ? days : [this.startDate().getDay()];
  });

  protected readonly monthlyPattern = computed<MonthlyPattern>(() => {
    const rule = this.normalized();
    if (rule?.byDay.some((day) => day.nth !== undefined)) {
      return 'nth';
    }
    return rule?.byMonthDay.length === 1 && rule.byMonthDay[0] === -1
      ? 'last'
      : 'day';
  });

  /** The position of the start's weekday in its month: 1 to 4, or -1 for a fifth. */
  private readonly startNth = computed(() => {
    const position = Math.ceil(this.startDate().getDate() / 7);
    return position > 4 ? -1 : position;
  });

  protected readonly monthlyOptions = computed(() => {
    const text = this.text();
    const start = this.startDate();
    return [
      { value: 'day', label: text.monthlyOnDay(start.getDate()) },
      {
        value: 'nth',
        label: text.monthlyOnNth(
          text.ordinal(this.startNth()),
          andesRecurrenceWeekdayName(start.getDay(), 'long', this.locale()),
        ),
      },
      { value: 'last', label: text.monthlyOnLast },
    ] as const;
  });

  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, index) => ({
      value: index + 1,
      label: andesRecurrenceMonthName(index + 1, 'long', this.locale()),
    })),
  );
  protected readonly yearlyMonth = computed(
    () => this.normalized()?.byMonth[0] ?? this.startDate().getMonth() + 1,
  );
  protected readonly yearlyDay = computed(
    () => this.normalized()?.byMonthDay[0] ?? this.startDate().getDate(),
  );

  protected readonly endKind = computed<AndesRecurrenceEndMode>(() => {
    const rule = this.normalized();
    if (rule?.until) {
      return 'until';
    }
    return rule?.count != null ? 'count' : 'never';
  });
  /** Whether the end is offered: more than "never" is allowed. */
  protected readonly showEnd = computed(
    () => this.choice() !== 'none' && this.endModes().length > 1,
  );

  /** The blocks of the application's fields, one per `section`, in order of appearance. */
  protected readonly fieldGroups = computed(() => {
    const groups = new Map<string, AndesRecurrenceField[]>();
    for (const field of this.fields()) {
      const title = field.section ?? this.text().fieldsSection;
      groups.set(title, [...(groups.get(title) ?? []), field]);
    }
    return Array.from(groups, ([title, fields], index) => ({
      index,
      title,
      fields,
    }));
  });

  /** Which blocks are drawn: asked for, with something in them, and not hidden. */
  protected readonly shown = computed(() => {
    const hidden = new Set(this.hiddenSections());
    const on = (section: AndesRecurrenceSection, wanted = true) =>
      wanted && !hidden.has(section);
    return {
      templates: on('templates', this.templates().length > 0),
      repeat: on('repeat'),
      time: on('time', this.timeRange()),
      validity: on('validity', this.startEditable() || this.showEnd()),
      exceptions: on('exceptions', this.showExceptions()),
      fields: on('fields', this.fields().length > 0),
      summary: on('summary', this.showSummary()),
      preview: on('preview', !this.compact()),
    };
  });

  protected readonly hours = computed(() =>
    this.timeRange()
      ? andesRecurrenceTimeText(
          this.time(),
          this.locale(),
          this.timeOptions()?.use12Hours,
        )
      : '',
  );

  /** The dates have somewhere to be drawn: the list needs one, a calendar only a rule. */
  protected readonly showPreview = computed(
    () =>
      this.shown().preview &&
      !!this.rule() &&
      this.preview() > 0 &&
      this.nextDates().length > 0,
  );

  protected readonly templateOptions = computed(() => {
    const current = this.rule();
    const time = this.time();
    const values = this.fieldValues();
    const bare = (rule: AndesRecurrenceRule) => {
      const {
        until: _until,
        count: _count,
        exceptions: _exceptions,
        ...pattern
      } = rule;
      return pattern;
    };
    return this.templates().map((template) => ({
      template,
      selected:
        (template.rule && current
          ? andesIsEqualRecurrence(bare(template.rule), bare(current))
          : template.rule === current) &&
        (!template.time ||
          (template.time.start === time?.start &&
            template.time.end === time.end &&
            (template.time.breakMinutes ?? 0) === (time.breakMinutes ?? 0))) &&
        Object.entries(template.fieldValues ?? {}).every(
          ([key, value]) => values[key] === value,
        ),
    }));
  });
  protected readonly canEndOn = computed(() =>
    this.endModes().includes('until'),
  );
  protected readonly canEndAfter = computed(() =>
    this.endModes().includes('count'),
  );
  protected readonly untilDate = computed(() => {
    const until = this.normalized()?.until;
    return until ? andesParseRecurrenceDayKey(until) : null;
  });
  protected readonly count = computed(() => this.normalized()?.count ?? 1);

  protected readonly untilBeforeStart = computed(() => {
    const until = this.normalized()?.until;
    return !!until && until < andesRecurrenceDayKey(this.startDate());
  });

  /** The quick picks of a cycle, as the segmented's options. */
  protected readonly cycleOptions = computed(() =>
    this.cyclePresets().map(({ on, off }) => ({
      value: `${on}:${off}`,
      label: this.text().cyclePreset(on, off),
    })),
  );
  /** The quick pick matching the days on and off now, `null` when they are custom. */
  protected readonly cycleKey = computed(() => {
    const key = `${this.cycleOn()}:${this.cycleOff()}`;
    return this.cycleOptions().some((option) => option.value === key)
      ? key
      : null;
  });

  /** The skipped days, as `YYYY-MM-DD`, in order. */
  protected readonly exceptionDays = computed(() => {
    const labels = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return (this.normalized()?.exceptions ?? []).map((key) => {
      const date = andesParseRecurrenceDayKey(key);
      return { key, label: date ? labels.format(date) : key };
    });
  });
  /** Whether the skipped-dates section is drawn: asked for, and the text format can hold it. */
  protected readonly showExceptions = computed(
    () =>
      this.exceptions() &&
      this.choice() !== 'none' &&
      this.valueFormat() === 'object',
  );

  /** Whether the rule is valid but leaves no date to list or reach: worth saying. */
  protected readonly noDates = computed(() => {
    const rule = this.rule();
    return (
      !!rule &&
      this.preview() > 0 &&
      !this.untilBeforeStart() &&
      andesValidateRecurrence(rule).length === 0 &&
      this.nextDates().length === 0
    );
  });

  /** The summary sentence. */
  readonly summary = computed(() =>
    andesDescribeRecurrence(this.rule(), {
      start: this.startDate(),
      ...(this.locale() ? { locale: this.locale() as string } : {}),
      labels: this.text(),
    }),
  );

  /** The next dates of the series, from today or the start, whichever is later. */
  protected readonly nextDates = computed(() => {
    const rule = this.rule();
    const total = Math.max(0, Math.floor(this.preview()));
    if (!rule || !total) {
      return [];
    }
    const start = this.startDate();
    const today = new Date();
    const from = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const format = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return andesExpandRecurrence(
      rule,
      start,
      from > start ? from : start,
      new Date(start.getFullYear() + 10, start.getMonth(), start.getDate()),
      total,
    ).map((date) => ({
      key: andesRecurrenceDayKey(date),
      label: format.format(date),
    }));
  });

  // --- Edits -----------------------------------------------------------------------------------

  private commit(rule: AndesRecurrenceRule | null): void {
    if (!this.interactive()) {
      return;
    }
    const next =
      rule && this.valueFormat() === 'string'
        ? andesFormatRecurrence(rule)
        : rule;
    this.value.set(next);
    this.onChangeFn(next);
  }

  /** The rule with `patch` written over it; a key set to `undefined` is removed. */
  private edit(
    patch: Partial<Record<keyof AndesRecurrenceRule, unknown>>,
  ): void {
    const rule = this.rule();
    if (!rule) {
      return;
    }
    const next: Record<string, unknown> = { ...rule, ...patch };
    for (const key of Object.keys(next)) {
      if (next[key] === undefined) {
        delete next[key];
      }
    }
    this.commit(next as unknown as AndesRecurrenceRule);
  }

  protected setChoice(choice: unknown): void {
    const kind = choice as AndesRecurrenceChoice;
    const options = this.choiceOptions();
    if (!options.some((option) => option.value === kind) || kind === 'none') {
      this.commit(null);
      return;
    }
    const previous = this.rule();
    const start = this.startDate();
    const code = andesWeekdayCode(start.getDay());
    const weekStart = andesWeekdayCode(this.firstDay());
    const end: Partial<Plain> = {};
    for (const key of ['until', 'count', 'exceptions'] as const) {
      if (previous?.[key] !== undefined) {
        Object.assign(end, { [key]: previous[key] });
      }
    }
    const kept = previous?.interval && kind !== 'cycle' ? previous.interval : 1;
    const interval: Partial<Plain> = kept > 1 ? { interval: kept } : {};
    const rules: Record<Exclude<AndesRecurrenceChoice, 'none'>, Plain> = {
      hourly: { freq: 'HOURLY', ...interval },
      daily: { freq: 'DAILY', ...interval },
      weekday: {
        freq: 'WEEKLY',
        byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
        weekStart,
      },
      weekly: { freq: 'WEEKLY', ...interval, byDay: [code], weekStart },
      monthly: { freq: 'MONTHLY', ...interval, byMonthDay: [start.getDate()] },
      yearly: {
        freq: 'YEARLY',
        ...interval,
        byMonth: [start.getMonth() + 1],
        byMonthDay: [start.getDate()],
      },
      cycle: {
        freq: 'DAILY',
        cycle: { on: previous?.cycle?.on ?? 5, off: previous?.cycle?.off ?? 2 },
      },
    };
    this.commit({ ...rules[kind], ...end });
  }

  protected setInterval(value: unknown): void {
    const interval = Math.max(1, Math.trunc(Number(value) || 1));
    this.edit({ interval: interval > 1 ? interval : undefined });
  }

  protected setCycle(side: 'on' | 'off', value: unknown): void {
    const cycle = this.normalized()?.cycle ?? { on: 1, off: 0 };
    const number = Math.trunc(Number(value));
    const next =
      side === 'on'
        ? { ...cycle, on: Math.max(1, Number.isFinite(number) ? number : 1) }
        : { ...cycle, off: Math.max(0, Number.isFinite(number) ? number : 0) };
    this.edit({ cycle: next });
  }

  protected setWeekdays(value: unknown): void {
    const days = (Array.isArray(value) ? value : value == null ? [] : [value])
      .map(Number)
      .filter((day) => day >= 0 && day <= 6);
    this.edit({
      byDay: (days.length ? days : [this.startDate().getDay()]).map(
        andesWeekdayCode,
      ),
      weekStart: andesWeekdayCode(this.firstDay()),
    });
  }

  protected setMonthlyPattern(value: unknown): void {
    const start = this.startDate();
    if (value === 'nth') {
      this.edit({
        byMonthDay: undefined,
        byDay: [
          { day: andesWeekdayCode(start.getDay()), nth: this.startNth() },
        ],
      });
    } else if (value === 'last') {
      this.edit({ byMonthDay: [-1], byDay: undefined });
    } else {
      this.edit({ byMonthDay: [start.getDate()], byDay: undefined });
    }
  }

  protected setYearlyMonth(value: unknown): void {
    const month = Number(value);
    if (month >= 1 && month <= 12) {
      this.edit({ byMonth: [month] });
    }
  }

  protected setYearlyDay(value: unknown): void {
    const day = Math.trunc(Number(value));
    if (day >= 1 && day <= 31) {
      this.edit({ byMonthDay: [day] });
    }
  }

  protected setEnd(value: unknown): void {
    if (value === 'until') {
      const rule = this.normalized();
      const days = rule?.cycle ? (rule.cycle.on + rule.cycle.off) * 4 : 30;
      this.edit({
        count: undefined,
        until: andesRecurrenceDayKey(addDays(this.startDate(), days)),
      });
    } else if (value === 'count') {
      this.edit({
        until: undefined,
        count: this.normalized()?.cycle?.on ?? 10,
      });
    } else {
      this.edit({ until: undefined, count: undefined });
    }
  }

  protected setUntil(value: unknown): void {
    const date =
      value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;
    if (date) {
      this.edit({ until: andesRecurrenceDayKey(date), count: undefined });
    }
  }

  protected setCyclePreset(value: unknown): void {
    const [on = Number.NaN, off = Number.NaN] = String(value ?? '')
      .split(':')
      .map(Number);
    if (Number.isFinite(on) && Number.isFinite(off) && on >= 1 && off >= 0) {
      this.edit({ cycle: { on, off } });
    }
  }

  protected addException(value: unknown): void {
    const date =
      value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;
    if (!date) {
      return;
    }
    const key = andesRecurrenceDayKey(date);
    const keys = this.normalized()?.exceptions ?? [];
    if (!keys.includes(key)) {
      this.edit({ exceptions: [...keys, key].sort() });
    }
    // Emptied once drawn, so the picker is ready for the next date.
    this.draft.set(date);
    afterNextRender(() => this.draft.set(null), { injector: this.injector });
  }

  protected removeException(key: string): void {
    const keys = (this.normalized()?.exceptions ?? []).filter(
      (day) => day !== key,
    );
    this.edit({ exceptions: keys.length ? keys : undefined });
  }

  protected setStart(value: unknown): void {
    if (
      this.interactive() &&
      value instanceof Date &&
      !Number.isNaN(value.getTime())
    ) {
      this.startDraft.set(value);
      this.startChange.emit(value);
    }
  }

  protected pickTemplate(id: string, chip: AndesToggle): void {
    this.applyTemplate(id);
    // A chip flips itself on a click; it has to keep saying whether its template is the one in use.
    chip.pressed.set(
      this.templateOptions().some(
        (item) => item.template.id === id && item.selected,
      ),
    );
  }

  /** Writes all a template holds. Its rule keeps the current end and skipped dates. */
  private applyTemplate(id: string): void {
    const template = this.templates().find((item) => item.id === id);
    if (!template || !this.interactive()) {
      return;
    }
    let rule = template.rule;
    const previous = this.rule();
    if (rule && previous) {
      const ownEnd = rule.until !== undefined || rule.count !== undefined;
      const { until, count, exceptions } = previous;
      rule = {
        ...(exceptions ? { exceptions } : {}),
        ...(!ownEnd && until !== undefined ? { until } : {}),
        ...(!ownEnd && count !== undefined ? { count } : {}),
        ...rule,
      };
    }
    this.commit(rule);
    if (template.time) {
      this.time.set(template.time);
    }
    if (template.fieldValues) {
      this.fieldValues.set({ ...this.fieldValues(), ...template.fieldValues });
    }
  }

  protected setCount(value: unknown): void {
    const count = Math.trunc(Number(value));
    if (Number.isFinite(count) && count >= 1) {
      this.edit({ count, until: undefined });
    }
  }

  // --- Focus -----------------------------------------------------------------------------------

  protected onFocusOut(event: FocusEvent): void {
    const host = event.currentTarget as HTMLElement;
    const next = event.relatedTarget as Node | null;
    // Touched once focus leaves the picker, not when it moves between its own controls.
    if (!next || !host.contains(next)) {
      this.onTouchedFn();
    }
  }

  // --- ControlValueAccessor --------------------------------------------------------------------

  writeValue(value: unknown): void {
    this.value.set(
      typeof value === 'string' || (value && typeof value === 'object')
        ? (value as AndesRecurrenceValue)
        : null,
    );
  }

  registerOnChange(fn: (value: AndesRecurrenceValue) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  // --- Validator -------------------------------------------------------------------------------

  validate(control: AbstractControl): ValidationErrors | null {
    const raw = control.value as unknown;
    const rule = toRule(raw);
    if (!rule) {
      // A string that is not a rule is an error of its own; `null` is only an error when required.
      if (typeof raw === 'string' && raw.trim() !== '') {
        return { recurrence: ['the text is not a recurrence rule'] };
      }
      return this.isRequired() ? { required: true } : null;
    }
    const problems = andesValidateRecurrence(rule);
    if (problems.length) {
      return { recurrence: problems };
    }
    const until = andesNormalizeRecurrence(rule).until;
    if (until && until < andesRecurrenceDayKey(this.startDate())) {
      return { recurrenceUntilBeforeStart: true };
    }
    return null;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChangeFn = fn;
  }

  // --- Template helpers ------------------------------------------------------------------------

  protected idFor(part: string): string {
    return `${this.uid}-${part}`;
  }
}
