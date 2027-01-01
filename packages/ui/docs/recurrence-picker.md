# recurrence-picker

## Use it for

Choosing how often something repeats and when it ends. It works with `formControlName` and `ngModel`; `valueFormat` picks an object or a string value.

## Not for

- Picking a single date: `andes-date-picker`.
- A calendar of events that repeat: `andes-event-calendar`.
- Showing the repeated events on a calendar: `andes-calendar` marks dates.

## Import

```ts
import { AndesRecurrenceFieldBoundary, AndesRecurrencePicker } from '@andes-ng/ui';
```

## Example

```html
<andes-recurrence-picker
  aria-label="Repeat"
  [start]="startDate"
  valueFormat="string"
  [(value)]="rule"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesRecurrenceFieldBoundary`](recurrence-picker/AndesRecurrenceFieldBoundary.md) | `[andesRecurrenceFieldBoundary]` |
| [`AndesRecurrencePicker`](recurrence-picker/AndesRecurrencePicker.md) | `andes-recurrence-picker` |

## Also exported

- `ANDES_RECURRENCE_EXPANDER`: The default expander: `andesExpandRecurrence`.
- `ANDES_RECURRENCE_FREQS`: The frequencies, shortest first.
- `ANDES_RECURRENCE_LABELS`: The English wording.
- `ANDES_RECURRENCE_PICKER_EXTRA_LABELS`: The English wording of the parts added after the first release.
- `ANDES_RECURRENCE_PICKER_LABELS`: The English wording.
- `andesDescribeRecurrence(rule: AndesRecurrenceRule | null | undefined, options?: AndesRecurrenceDescribeOptions): string`: The rule as a sentence, for a summary line, a tooltip or a screen reader: "Every 2 weeks on Monday and Wednesday, until 31 December 2026". `null` reads as `labels.doesNotRepeat`.
- `andesExpandRecurrence(rule: AndesRecurrenceRule, start: Date, from: Date, to: Date, limit?: number): Date[]`: The start of every occurrence of `rule` that begins in `[from, to)`, in order, with the start's wall-clock time. `rule.exceptions` are days left out of the result; they still count toward a rule's `count`. At most `limit` (1000) occurrences are returned.
- `andesFormatRecurrence(rule: AndesRecurrenceRule): string`: The rule as text, parts in a fixed order: `FREQ`, `INTERVAL`, `WKST`, `BYMONTH`, `BYMONTHDAY`, `BYDAY`, `BYSETPOS`, `UNTIL` (as a `YYYYMMDD` date), `COUNT`, then the `X-CYCLE` extension: `FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;COUNT=10`. Defaults (an interval of 1, a Monday week start) are left out. `exceptions` are not part of an `RRULE` (they are `EXDATE` lines) and are not written.
- `andesIsEqualRecurrence(a: AndesRecurrenceRule | null | undefined, b: AndesRecurrenceRule | null | undefined): boolean`: Whether two rules mean the same series (compared after normalizing).
- `andesIsRecurrenceOccurrence(rule: AndesRecurrenceRule, start: Date, date: Date): boolean`: Whether `date` is an occurrence of the series (by its day), exceptions aside.
- `andesNormalizeRecurrence(rule: AndesRecurrenceRule): AndesRecurrenceNormalizedRule`: The rule with every default written out and every list cleaned: values out of range are dropped, lists are sorted and de-duplicated, `cycle` is kept only for a daily rule and then replaces `interval` and the by-lists. Never throws; `andesValidateRecurrence` reports problems.
- `andesParseRecurrence(text: string): AndesRecurrenceRule | null`: Reads `FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261231` (a leading `RRULE:` is accepted, keys are case-insensitive). Returns `null` when the text is not a rule this library can express: no or an unknown `FREQ`, or a part with a malformed value. Parts it does not know are ignored.
- `andesParseRecurrenceDayKey(key: string): Date | null`: The local midnight of a `YYYY-MM-DD` key, or `null` when it is not a real day.
- `andesRecurrenceDayKey(date: Date): string`: `YYYY-MM-DD` of the local day of `date`.
- `andesRecurrenceDuration(time: AndesRecurrenceTime | null | undefined): AndesRecurrenceDuration | null`: `null` while either end is missing or unreadable.
- `andesRecurrenceMinutes(text: string): number | null`: Minutes after midnight of an `HH:mm` text, `null` when it is not a time.
- `andesRecurrenceMonthName(month: number, style?: "long" | "short", locale?: string | undefined): string`: The name of a month (`1` January).
- `andesRecurrenceTimeText(time: AndesRecurrenceTime | null | undefined, locale?: string | undefined, use12Hours?: boolean): string`: `22:00–06:00 +1`, in the locale's digits; empty while the time is incomplete.
- `andesRecurrenceWeekdayName(weekday: number, style?: "long" | "short" | "narrow", locale?: string | undefined): string`: The name of a weekday (`0` Sunday), `long` or `short`.
- `andesValidateRecurrence(rule: AndesRecurrenceRule): string[]`: The problems of a rule as short sentences; an empty list when the rule is usable.
- `andesWeekdayCode(weekday: number): AndesWeekdayCode`: The weekday code of `0` Sunday through `6` Saturday.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-text`, `--andes-color-warning`, `--andes-color-warning-text`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-px-1`, `--andes-px-2`, `--andes-px-3`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-recurrence-picker-gap`, `--andes-recurrence-picker-label-color`, `--andes-recurrence-picker-label-weight`, `--andes-recurrence-picker-label-width`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-112`, `--andes-size-26`, `--andes-size-30`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-44`, `--andes-size-5`, `--andes-size-56`, `--andes-size-6`, `--andes-size-8`, `--andes-size-80`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`
