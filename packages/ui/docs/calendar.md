# calendar

## Use it for

A date grid that is always visible on the page, to pick a day, a range or several dates, or to show content inside each day with a full-size layout.

## Not for

- Entering a date or a time in a form field: `andes-date-picker`.

## Import

```ts
import { AndesCalendar } from '@andes-ng/ui';
```

## Example

```html
<andes-calendar
  aria-label="Delivery date"
  [(value)]="deliveryDate"
  [min]="today"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesCalendar`](calendar/AndesCalendar.md) | `andes-calendar` |

## Also exported

- `andesResolveHighlight(highlight: AndesCalendarHighlight | undefined, date: Date | null, weekStartsOn: AndesWeekday): AndesCalendarSpan | null`: The first and last day (inclusive, local midnights) that `highlight` marks around `date`, or `null` when nothing is marked: no keyword target (`date` is `null`), or a range with no end.
- `andesStepNavigatorDate(date: Date, unit: "week" | "month" | "day", direction: 1 | -1): Date`: The date the calendar in navigator mode moves to when the view it follows steps a `unit` from `date`: a view bound to the same `date` needs no code for it, this is for an application that steps the view itself.

## Tokens it reads

`--andes-calendar-band`, `--andes-calendar-band-radius`, `--andes-calendar-cell`, `--andes-calendar-chip`, `--andes-calendar-chip-radius`, `--andes-calendar-chip-width`, `--andes-calendar-highlight`, `--andes-calendar-mark-color`, `--andes-color-accent`, `--andes-color-accent-hover`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-primary-text`, `--andes-font-family`, `--andes-font-size-lg`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-motion-duration-fast`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-12`, `--andes-size-15`, `--andes-size-16`, `--andes-size-22`, `--andes-size-24`, `--andes-size-26`, `--andes-size-3-5`, `--andes-size-4-5`, `--andes-size-6`, `--andes-size-8`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-behind`
