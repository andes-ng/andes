# recurrence-picker: AndesRecurrencePicker

### `AndesRecurrencePicker`

Selector: `andes-recurrence-picker`

A form control that defines how an event repeats: "every N days, weeks, months or years, on
these days, until a date or after N times", or a block of days on followed by days off ("14
on, 7 off", `cycle`).

The value is a plain rule (`AndesRecurrenceRule`, JSON-serializable) or, with
`valueFormat="string"`, its `FREQ=...` text; `null` means "does not repeat". Both are
accepted on the way in whatever `valueFormat` says. The rule is expanded into dates with
`andesExpandRecurrence`, which has no dependency on this component.

`start` is the first day of the series: it gives the defaults (the weekday of a weekly rule,
the day of a monthly one) and the first day of the list of next dates, and the end date cannot
be before it.

For a work shift or any timed event, `timeRange` adds the hours (`[(time)]`), `fields` adds
the application's own fields (`[(fieldValues)]`) and `templates` offers ready-made choices;
these live beside the value, which stays the rule alone. `sectioned` titles each block and
`hiddenSections` leaves blocks out.

Works with `ngModel`, reactive forms and `andes-form-field`. It is one `role="group"`; a
summary sentence is announced politely whenever the rule changes.

Styling hooks: `--andes-recurrence-picker-gap`, `--andes-recurrence-picker-label-width`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `AndesRecurrenceValue` | `null` | The rule, its text, or `null`. Two-way bindable; also set by `ngModel` / forms. |
| `start` | input | `Date \| null` | `null` | The first day of the series: gives the defaults and the first of the next dates. Today when left out. Two-way bindable, for `startEditable`. |
| `startChange` | output | `Date` | — | The first day the user picked, with `startEditable`. |
| `startEditable` | input | `boolean` | `false` | Offers the first day of the series as a control of the validity block. |
| `sectioned` | input | `boolean` | `false` | Titles each block and separates them, for a form with more than the repeat itself. |
| `hiddenSections` | input | `readonly AndesRecurrenceSection[]` | `[]` | The blocks to leave out, whatever else asks for them. |
| `timeRange` | input | `boolean` | `false` | Adds the hours of each occurrence: start, end, break and the time worked. |
| `time` | two-way | `AndesRecurrenceTime \| null` | `null` | The hours, beside the value. Two-way bindable; shown with `timeRange`. |
| `timeOptions` | input | `AndesTimeOptions \| null` | `null` | Passed to the time pickers: `minuteStep`, `use12Hours`, ... |
| `fields` | input | `readonly AndesRecurrenceField[]` | `[]` | Fields the application declares; each goes to the block its `section` names. |
| `fieldValues` | two-way | `Readonly<Record<string, AndesRecurrenceFieldValue>>` | `{}` | What the application's fields hold, by key. Two-way bindable. |
| `templates` | input | `readonly AndesRecurrenceTemplate[]` | `[]` | Ready-made choices offered at the top. |
| `previewViews` | input | `readonly AndesRecurrencePreviewView[]` | `[ 'list', ]` | How the dates can be drawn; with more than one, the user switches between them. |
| `freqs` | input | `readonly AndesRecurrenceFreq[]` | `[ 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', ]` | The frequencies the first list offers. `HOURLY` is left out by default. |
| `presets` | input | `boolean` | `true` | Adds "Every weekday" to the first list: a weekly rule from Monday to Friday. |
| `cycle` | input | `boolean` | `true` | Adds the choice of a block of days on and days off ("14 on, 7 off") to the first list. |
| `endModes` | input | `readonly AndesRecurrenceEndMode[]` | `[ 'never', 'count', 'until', ]` | How the series may end. With only `never` the end is left out. |
| `valueFormat` | input | `AndesRecurrenceValueFormat` | `'object'` | Whether `valueChange` and the form value carry the rule as an object or as text. |
| `weekStart` | input | `number \| undefined` | `undefined` | The first day of the week in the weekday buttons and in the rules written, `0` Sunday. The locale's when left out. |
| `locale` | input | `string \| undefined` | `undefined` | The BCP 47 locale of the weekday, month and date names. The runtime's when left out. |
| `preview` | input | `number` | `5` | How many of the next dates are listed under the summary. `0` hides the list. |
| `compact` | input | `boolean` | `false` | The layout for a popover or a narrow column: each label sits above its control, the gaps are tighter and the list of next dates is left out. The controls keep their normal size. |
| `stacked` | input | `boolean` | `false` | Each label sits above its control and the controls take the whole width, as in a form of labelled fields; unlike `compact`, the list of next dates stays. |
| `exceptions` | input | `boolean` | `false` | Lets the user list days to skip ("except on ..."): a date picker adds one, each is a tag that removes it. They are written to the rule's `exceptions`, so they need `valueFormat="object"` (the `FREQ=...` text has no place for them) and the section is left out otherwise. |
| `cyclePresets` | input | `readonly { on: number; off: number; }[]` | `[ { on: 5, off: 2 }, { on: 14, off: 7 }, { on: 21, off: 7 }, ]` | The quick picks of a cycle, as days on and days off; the first row of the cycle controls. An empty list leaves them out. |
| `showSummary` | input | `boolean` | `true` | Shows the summary sentence under the controls. |
| `labels` | input | `Partial<AndesRecurrencePickerLabels>` | `{}` | Replaces any of the words (see `AndesRecurrencePickerLabels`), the summary sentence included. |
| `size` | input | `RecurrenceSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `disabled` | input | `boolean` | `false` | — |
| `readonly` | input | `boolean` | `false` | Shows the rule without letting the user change it. |
| `required` | input | `boolean` | `false` | A value of `null` ("does not repeat") is an error: `{ required: true }`. |
| `status` | input | `"warning" \| "error" \| undefined` | `undefined` | The validation state to paint; the enclosing field's wins when this is not set. |
| `id` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |

## Types

```ts
type AndesRecurrenceChoice =
  | 'none'
  | 'hourly'
  | 'daily'
  | 'weekday'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'cycle';

interface AndesRecurrenceCycle {
  /** Consecutive days with an occurrence, at least 1. */
  readonly on: number;
  /** Consecutive days without one that follow, `0` or more. */
  readonly off: number;
}

interface AndesRecurrenceDay {
  readonly day: AndesWeekdayCode;
  /**
   * `1` to `5`, or `-1` to `-5` counting from the end of the month (`-1` is the last).
   * Left out, the rule means every such weekday.
   */
  readonly nth?: number;
}

type AndesRecurrenceEndMode = 'never' | 'count' | 'until';

type AndesRecurrenceField = FieldBase &
  (
    | { readonly type: 'text'; readonly placeholder?: string }
    | {
        readonly type: 'number';
        readonly min?: number;
        readonly max?: number;
        readonly step?: number;
        /** Written after the number: "people", "min". */
        readonly unit?: string;
      }
    | {
        readonly type: 'select';
        readonly options: readonly {
          readonly value: string;
          readonly label: string;
        }[];
        readonly placeholder?: string;
      }
    | { readonly type: 'switch' }
    | {
        readonly type: 'color';
        /** The colors to offer as swatches; without them, any color can be chosen. */
        readonly colors?: readonly {
          readonly value: string;
          readonly label: string;
        }[];
      }
  );

type AndesRecurrenceFieldValue = string | number | boolean | null;

type AndesRecurrenceFieldValues = Readonly<
  Record<string, AndesRecurrenceFieldValue>
>;

type AndesRecurrenceFreq =
  'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

interface AndesRecurrenceLabels {
  /** Said for no rule. */
  readonly doesNotRepeat: string;
  /** The lead of the sentence: "Every day", "Every 3 weeks". */
  readonly every: (frequency: AndesRecurrenceFreq, interval: number) => string;
  /** "on Monday and Wednesday", "on day 1 and the last day". `list` is already joined. */
  readonly on: (list: string) => string;
  /** A day of the month inside that list: "day 15". */
  readonly monthDay: (day: number) => string;
  /** The last day of the month inside that list: "the last day". */
  readonly lastDay: string;
  /** "on the second Tuesday". */
  readonly onNthWeekday: (nth: string, weekday: string) => string;
  /** The name of a position in the month: `1` first, `2` second, `-1` last, `-2` second to last. */
  readonly ordinal: (position: number) => string;
  /** "in March and September". `list` is already joined. */
  readonly inMonths: (list: string) => string;
  /** "until 31 December 2026". `date` is already formatted. */
  readonly until: (date: string) => string;
  /** "6 times". */
  readonly times: (count: number) => string;
  /** "14 days on, 7 days off". */
  readonly cycle: (on: number, off: number) => string;
}

interface AndesRecurrencePickerExtraLabels {
  /** The name of the quick picks of a cycle. */
  readonly cyclePresets: string;
  /** One quick pick: "14 on, 7 off". */
  readonly cyclePreset: (on: number, off: number) => string;
  /** The name of the list of skipped dates. */
  readonly exceptions: string;
  /** The placeholder of the date picker that adds one. */
  readonly addException: string;
  /** The name of the button that removes a skipped date. */
  readonly removeException: (date: string) => string;
  /** Said when the series has no dates left. */
  readonly noOccurrences: string;
  /** Why: the line under `noOccurrences`. */
  readonly noOccurrencesWhy: string;
  /** Headings of the sections, and the name of each block. */
  readonly templatesSection: string;
  readonly repeatSection: string;
  readonly timeSection: string;
  readonly validitySection: string;
  readonly exceptionsSection: string;
  /** Block of the fields that name no section of their own. */
  readonly fieldsSection: string;
  readonly summarySection: string;
  /** The hours. */
  readonly startTime: string;
  readonly endTime: string;
  readonly breakMinutes: string;
  readonly minutes: string;
  readonly worked: (hours: number, minutes: number) => string;
  readonly overnight: string;
  readonly breakTooLong: string;
  /** The first day of the series, when it can be edited. */
  readonly startsOn: string;
  /** The switch between the views of the dates. */
  readonly views: string;
  readonly viewList: string;
  readonly viewCalendar: string;
  readonly viewCycle: string;
  /** Said of a day of the calendar or the cycle that is in the series. */
  readonly onDay: string;
  readonly offDay: string;
}

interface AndesRecurrencePickerLabels
  extends AndesRecurrenceLabels, Partial<AndesRecurrencePickerExtraLabels> {
  /** The name of the whole control, spoken when focus enters it. */
  readonly group: string;
  /** The name of the first list. */
  readonly repeat: string;
  /** The entries of the first list. */
  readonly choices: Readonly<Record<AndesRecurrenceChoice, string>>;
  /** The lead of the interval row: "Repeat every". */
  readonly interval: string;
  /** The unit after the interval: "days", "weeks" (singular for 1). */
  readonly unit: (frequency: AndesRecurrenceFreq, count: number) => string;
  /** The name of the weekday buttons. */
  readonly weekdays: string;
  /** The three monthly patterns. */
  readonly monthlyOnDay: (day: number) => string;
  readonly monthlyOnNth: (nth: string, weekday: string) => string;
  readonly monthlyOnLast: string;
  /** The name of the monthly pattern group. */
  readonly monthlyPattern: string;
  /** The yearly row: month list and day number. */
  readonly month: string;
  readonly day: string;
  /** The days on and the days off of a cycle. */
  readonly daysOn: string;
  readonly daysOff: string;
  /** The end of the series. */
  readonly ends: string;
  readonly endsNever: string;
  readonly endsOnDate: string;
  readonly endsAfter: string;
  readonly occurrences: (count: number) => string;
  /** The names of the date and the number of the two last ends. */
  readonly endDate: string;
  readonly endCount: string;
  /** The heading of the list of the next dates. */
  readonly next: string;
  /** The message of an end date before the start. */
  readonly untilBeforeStart: string;
}

type AndesRecurrencePreviewView = 'list' | 'calendar' | 'cycle';

interface AndesRecurrenceRule {
  readonly freq: AndesRecurrenceFreq;
  /** Every `interval`-th period (every 2 weeks). At least 1; `1` when left out. */
  readonly interval?: number;
  /** The number of occurrences, counting the ones an exception removes. Excludes `until`. */
  readonly count?: number;
  /**
   * The last day an occurrence may fall on (inclusive). A string is read as its calendar day
   * (`2026-12-31` or `2026-12-31T23:59:59`): the part before the `T`, not a converted instant.
   */
  readonly until?: Date | string;
  /** The weekdays the series falls on: a code means every such weekday, an object may carry `nth`. */
  readonly byDay?: readonly (AndesWeekdayCode | AndesRecurrenceDay)[];
  /** Days of the month, `1` to `31`, or `-1` (last) to `-31` counting from the end. */
  readonly byMonthDay?: readonly number[];
  /** Months of the year, `1` (January) to `12`. */
  readonly byMonth?: readonly number[];
  /**
   * Keeps only the given positions (1-based, negative from the end) of the days a period
   * produces: `-1` with the weekdays Monday to Friday is "the last weekday of the month".
   */
  readonly bySetPos?: readonly number[];
  /** The day a week starts on, for weekly rules with an interval above 1. `MO` when left out. */
  readonly weekStart?: AndesWeekdayCode;
  /** Days the series skips (`EXDATE`), as dates or `YYYY-MM-DD` days. They still count toward `count`. */
  readonly exceptions?: readonly (Date | string)[];
  /** "N days on, M days off". `DAILY` only; it replaces `interval`, `byDay` and the like. */
  readonly cycle?: AndesRecurrenceCycle;
}

type AndesRecurrenceSection =
  | 'templates'
  | 'repeat'
  | 'time'
  | 'validity'
  | 'exceptions'
  | 'fields'
  | 'summary'
  | 'preview';

interface AndesRecurrenceTemplate {
  readonly id: string;
  readonly label: string;
  /** A second line: "06:00 to 14:00", "14 on, 7 off". */
  readonly hint?: string;
  readonly rule: AndesRecurrenceRule | null;
  readonly time?: AndesRecurrenceTime;
  /** Merged over the current values. */
  readonly fieldValues?: AndesRecurrenceFieldValues;
}

interface AndesRecurrenceTime {
  readonly start: string;
  readonly end: string;
  /** Minutes of rest inside the span. */
  readonly breakMinutes?: number;
}

type AndesRecurrenceValue = AndesRecurrenceRule | string | null;

type AndesRecurrenceValueFormat = 'object' | 'string';

type AndesWeekdayCode = 'SU' | 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA';
```
