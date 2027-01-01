# event-calendar

## Use it for

Events placed in time: a month grid, a week or a day with hours, a list and a year, with an optional column per resource. It is controlled: it reports what the user changed and never changes `events`. Every event needs an `id`, a `title` and a `start`.

## Not for

- Picking a date or a range of dates: `andes-calendar` or `andes-date-picker`.
- Rows of records that happen to have a date: `andes-table`.

## Import

```ts
import { AndesEventCalendar, AndesEventCalendarEditor, AndesEventDraggable } from '@andes-ng/ui';
```

## Example

```html
<andes-event-calendar
  aria-label="Studio calendar"
  view="week"
  editable
  [events]="events()"
  [(date)]="date"
  (eventCreate)="create($event)"
  (eventChange)="save($event)"
  (eventDelete)="remove($event)"
/>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesEventCalendar`](event-calendar/AndesEventCalendar.md) | `andes-event-calendar` |
| [`AndesEventCalendarEditor`](event-calendar/AndesEventCalendarEditor.md) | `andes-event-calendar-editor` |
| [`AndesEventDraggable`](event-calendar/AndesEventDraggable.md) | `[andesEventDraggable]` |

## Also exported

- `ANDES_EVENT_CALENDAR_DATA_LABELS`: The English wording of the data features.
- `ANDES_EVENT_CALENDAR_LABELS`: The English wording.
- `ANDES_EVENT_CALENDAR_VIEWS`: All the views, in the order the toolbar lists them.
- `andesBandsOnDay(backgrounds: readonly AndesCalendarOccurrence[], day: Date, resourceId: string | null): readonly AndesEventCalendarBand[]`: The bands the background events draw on `day`. A `background` event draws its own hours; an `inverse-background` event draws what is left of the day around them. An event that names a resource draws only in that resource's column (`resourceId` is `null` without resource columns).
- `andesBlockBox(startMinutes: number, endMinutes: number, fromMinutes: number, toMinutes: number): AndesBlockBox`: Where a span of the day sits in the column, in percent of the hours shown, less the line and the air. The line of an hour is the 1px (`--_line-w`) at the top of its row, so a block starts under that line with `--_gap-y` of air (2px; `--andes-event-calendar-block-gap`) and ends `--_gap-y` above the line that closes it: the same air above and below, the lines of the grid whole, and a slit of twice that between two blocks that follow each other.
- `andesCleanHiddenDays(days: readonly number[] | null | undefined): readonly number[]`: The weekdays (`0` Sunday to `6`) to hide, cleaned up: whole numbers only, no repeats. Hiding all seven days would leave nothing to show, so then none is hidden.
- `andesConstraintOk(constraint: AndesCalendarConstraint | null | undefined, context: AndesEventCalendarConstraintContext, start: Date, end: Date, allDay: boolean, resourceId: string | null): boolean`: Whether `[start, end)` satisfies `constraint`: `'businessHours'` (always true when no business hours are set), the id of a background event, or a range of hours. No constraint always passes.
- `andesDaysBetween(a: Date, b: Date): number`: Whole calendar days from `a` to `b`, by local year, month and day.
- `andesEventComparator(order: AndesEventOrder | null | undefined): AndesEventCompare | null`: The compare function an `eventOrder` stands for, or `null` for the built-in order.
- `andesExpandOccurrences(events: readonly AndesCalendarEvent[], from: Date, to: Date, options?: { readonly expander?: AndesRecurrenceExpander | null | undefined; readonly slotMinutes?: number | undefined; }): AndesCalendarOccurrence[]`: The occurrences of `events` that touch `[from, to)`, sorted for display. A repeating event is expanded with `expander` from its start; every occurrence keeps the event's duration (whole days for an all-day event, the same span of time otherwise).
- `AndesExternalEventDrag`: What is being carried to a calendar: set while an `andesEventDraggable` element is dragged or picked up with the keyboard, read by every calendar that is `droppable`.
  - `begin(payload: AndesExternalEvent, armed?: boolean): void`
  - `end(): void`
- `andesFromZonedWall(wall: Date, zone: string | null): Date`: The instant at which the wall clock of `zone` shows the local fields of `wall`.
- `andesGroupByDay(occurrences: readonly AndesCalendarOccurrence[]): Map<string, AndesCalendarOccurrence[]>`: The occurrences per day (`YYYY-MM-DD`), each listed under every day it touches.
- `andesInsideHours(ranges: readonly AndesEventCalendarHoursRange[], start: Date, end: Date, allDay: boolean): boolean`: Whether `[start, end)` lies entirely inside the ranges (every day it touches).
- `andesKeepColumns(layout: AndesCalendarRowLayout, keep: readonly number[]): AndesCalendarRowLayout`: Re-draws a layout made over seven consecutive days for the columns that are left once the hidden ones are gone. `keep` lists, in order, the original columns that stay. A bar that ran over hidden days shrinks to the days that remain; one that lived only on hidden days is dropped.
- `andesLayoutColumn(occurrences: readonly AndesCalendarOccurrence[], day: Date, fromMinutes?: number, toMinutes?: number, minMinutes?: number, compare?: (a: AndesCalendarOccurrence, b: AndesCalendarOccurrence) => number): AndesCalendarBlock[]`: Lays the timed occurrences that touch `day` in a column of the hours `fromMinutes` to `toMinutes`. Occurrences that overlap share the width, side by side; a block shorter than `minMinutes` is drawn that tall.
- `andesLayoutRow(occurrences: readonly AndesCalendarOccurrence[], rowStart: Date, columns: number, lanes?: number, compare?: (a: AndesCalendarOccurrence, b: AndesCalendarOccurrence) => number): AndesCalendarRowLayout`: Lays occurrences over `columns` consecutive days from `rowStart`, one lane each so that bars of a lane never overlap. A bar is the whole run of days of the row it covers. `lanes` is how many fit; the rest are counted in `hidden` per column (`Infinity` shows all).
- `andesNormalizeHours(hours: AndesCalendarHours | readonly AndesCalendarHours[] | null | undefined): readonly AndesEventCalendarHoursRange[]`: The ranges of hours given as one, or as a list, parsed; the ones that are not times are left out.
- `andesNormalizeTimeZone(zone: string | null | undefined): string | null`: The zone to draw in: an IANA name, or `null` for the local one (`undefined`, `null`, `'local'`, a name the runtime does not know, or the machine's own zone).
- `andesOrderOccurrences(occurrences: readonly AndesCalendarOccurrence[], order: AndesEventOrder | null | undefined): readonly AndesCalendarOccurrence[]`: `occurrences` in the order of `order` (a copy); unchanged when there is no rule.
- `andesOverlapOk(occurrences: readonly AndesCalendarOccurrence[], start: Date, end: Date, resourceId: string | null, moving: AndesCalendarEvent | null, overlap: boolean | AndesEventCalendarOverlap): boolean`: Whether `[start, end)` may sit over the other `occurrences`. `moving` is the event being moved (or `null` for a selection); `overlap` is the calendar-wide rule: `true`, `false` or a function of the event that stays and the one that moves. An event with `overlap: false` is never covered and never covers.
- `andesRangeOfView(view: AndesEventCalendarView, date: Date, weekStart: AndesWeekday, days?: number): AndesCalendarRange`: The days of `view` around `date`. The month grid and the agenda are whole weeks of the month; `week` is the week of `date`; `year` is the calendar year.
- `andesStackBlocks<T extends AndesStackItem>(items: readonly T[], maxStack?: number): AndesStackLayout<T>`: Lays `items` out in one column. `maxStack` is the most levels a cluster of overlapping events may use before the rest go behind a "+N" tab (`Infinity`, or less than `1`, for no limit). Placements come in start order (the longest first when two begin together).
- `andesStepView(view: AndesEventCalendarView, date: Date, direction: 1 | -1, days?: number): Date`: `date` one step along `view`: a month, a week, a day, a month, a year.
- `andesTitleOfView(view: AndesEventCalendarView, date: Date, weekStart: AndesWeekday, locale?: string | undefined, days?: number): string`: The title of a period: "March 2026", "8 - 14 March 2026", "Wednesday, 11 March 2026", "2026".
- `andesToZonedWall(instant: Date, zone: string | null): Date`: The instant `instant` as the wall clock of `zone`, in a `Date`'s local fields.

## Tokens it reads

`--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-picker-width`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-text`, `--andes-color-warning`, `--andes-date-picker-width`, `--andes-em-0-01`, `--andes-em-0-04`, `--andes-event-calendar-block-gap`, `--andes-event-calendar-border`, `--andes-event-calendar-column-min-width`, `--andes-event-calendar-event-color`, `--andes-event-calendar-event-height`, `--andes-event-calendar-gutter`, `--andes-event-calendar-height`, `--andes-event-calendar-holiday-background`, `--andes-event-calendar-hour-height`, `--andes-event-calendar-off-background`, `--andes-event-calendar-scroll-height`, `--andes-event-calendar-today-color`, `--andes-event-calendar-weekend-background`, `--andes-font-family`, `--andes-font-size-2xl`, `--andes-font-size-lg`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-normal`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-line-height-2xl`, `--andes-line-height-sm`, `--andes-line-height-xs`, `--andes-motion-duration-0-01ms`, `--andes-motion-duration-1100ms`, `--andes-motion-duration-160ms`, `--andes-motion-duration-fast`, `--andes-motion-ease-out-quint`, `--andes-motion-ease-standard`, `--andes-px-1`, `--andes-px-10`, `--andes-px-12`, `--andes-px-2`, `--andes-px-4`, `--andes-px-6`, `--andes-px-7`, `--andes-px-8`, `--andes-radius-full`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-recurrence-picker-label-color`, `--andes-recurrence-picker-label-weight`, `--andes-shadow-md`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-14`, `--andes-size-144`, `--andes-size-16`, `--andes-size-2`, `--andes-size-2-75`, `--andes-size-22`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-30`, `--andes-size-32`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-44`, `--andes-size-48`, `--andes-size-5`, `--andes-size-52`, `--andes-size-56`, `--andes-size-6`, `--andes-size-60`, `--andes-size-64`, `--andes-size-7`, `--andes-size-88`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-6`, `--andes-spacing-2`, `--andes-spacing-3`, `--andes-swatch-black`, `--andes-z-index-behind`, `--andes-z-index-lifted`, `--andes-z-index-pinned-head`, `--andes-z-index-pinned-mark`, `--andes-z-index-pinned-side`, `--andes-z-index-pinned-tab`, `--andes-z-index-raised`, `--andes-z-index-raised-high`, `--andes-z-index-raised-top`
