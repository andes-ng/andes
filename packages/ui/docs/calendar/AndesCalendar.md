# calendar: AndesCalendar

### `AndesCalendar`

Selector: `andes-calendar`

A calendar: the date-selection surface, with no overlay of its own.

`AndesDatePicker` composes this inside a popover, but it is exported on its own
because an always-visible calendar (a booking page, a dashboard date filter, a
full-page event calendar via `fullscreen` + `cellTemplate`) is a legitimate use
that should not have to fight a popover.

## Modes

One component, three ways to use it:

- **Selection**: `mode` (`single`, `range`, `multiple`) with `value`, `min`, `max`, `dateDisabled`
  and `picker`; the bands of a range and its preview are drawn behind the day chips.
- **Panel**: the calendar as a surface of its own (`fullscreen`, `cellTemplate`, `headerTemplate`,
  `monthCount`, `captionLayout`), what the date picker puts in its popover.
- **Navigator**: `navigator` turns it into the small calendar beside a bigger view (a
  schedule, an agenda). Its inputs: `navigator`, `showToday` (on by default in this mode),
  `todayLabel`, `date` (two-way: the day the bigger view shows), `highlight` (`day`, `week`,
  `month` or a range: the days that view shows, drawn as one band with the chips), `marks` (days
  with events, a dot under the number, a bar for several) and `markedLabel`. The navigator mode
  keeps the chips of the other modes: the same rounded square, no circles.

## Styling

Hooks, read with a fallback: `--andes-calendar-chip-radius` (the radius of every day chip),
`--andes-calendar-band-radius` (the corners of a band; the chip radius by default, so they never
differ) and `--andes-calendar-mark-color` (the dot of a mark: the accent, and the color of text on
the accent over a filled chip).

## Grids

`picker` sets what is selected — a day, a week, a month, a quarter or a year —
and which grid opens. The caption is a button that climbs to the coarser grid
(days → months → years), and picking a cell in a coarser grid than `picker`
drills back down instead of selecting.

## Accessibility

Every grid follows the WAI-ARIA date-picker-dialog pattern: `role="grid"` with
`role="row"` rows, and each cell is a `<button role="gridcell">`. Putting the role
on the button — rather than wrapping a button in a separate `role="gridcell"`
element — is deliberate: `aria-selected`, `aria-disabled` and
`aria-current="date"` then live on the element that is actually focusable and
clickable, instead of on a non-interactive wrapper a screen reader never lands on.

Out-of-range cells carry `aria-disabled` rather than the native `disabled`
attribute, because a natively disabled button is unfocusable and would punch
holes in arrow-key navigation across the grid.

## Dates

Every date in and out of this component is a *local* midnight; see `date-utils.ts`
for why that invariant matters and how the arithmetic avoids the usual
leap-year/month-length/timezone traps.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `mode` | input | `AndesCalendarMode` | `'single'` | One day, a span of days, or (`multiple`) any number of separate days: in `multiple` mode each pick toggles its day in or out and `value` is a `Date[]`, kept in chronological order. |
| `picker` | input | `AndesPickerType` | `'date'` | The granularity selected. The value written back is always the first day of the chosen period (the Monday/Sunday of a week, the 1st of a month, January 1st of a year). |
| `value` | two-way | `AndesCalendarValue` | `null` | The current selection. A `Date` in `single` mode; `{ start, end }` (or a `[start, end]` tuple, which is accepted and normalized) in `range` mode, where `start` may be empty for an open-ended range; a `Date[]` in `multiple` mode. |
| `min` | input | `Date \| null` | `null` | Earliest selectable day, inclusive. |
| `max` | input | `Date \| null` | `null` | Latest selectable day, inclusive. |
| `locale` | input | `string \| undefined` | `undefined` | BCP 47 tag driving month and weekday names via `Intl`. Left `undefined` to use the runtime's own locale, which is the right default for an app that has not made a locale decision. |
| `weekStartsOn` | input | `AndesWeekday` | `0` | First column of the week, `0` = Sunday. `numberAttribute` guards against the bare-attribute case: `<andes-calendar weekStartsOn="1">` (no square brackets) passes Angular the literal string `"1"`, and left uncoerced that string reaches `weekdayNames`'s `+`-based offset arithmetic as a string, silently producing the wrong grid via JS string concatenation instead of addition. `clampWeekday` then falls back to `0` for anything that isn't a whole number in the valid `0`-`6` range. |
| `showOutsideDays` | input | `boolean` | `true` | Render the adjacent months' days in the leading/trailing cells. Ignored when more than one month is shown, where they would duplicate the next panel's days. |
| `fixedWeeks` | input | `boolean` | `false` | Always render six rows, so the panel's height does not change between months. |
| `numberOfMonths` | input | `number` | `1` | Months shown side by side in the day grid, as a range picker's two panels. |
| `showWeek` | input | `boolean` | `false` | Prefix each week with its week number. Always on for the `week` picker. |
| `fullscreen` | input | `boolean` | `false` | A roomy, full-width layout for page-level calendars, where each day has space for `cellTemplate` content under its number. |
| `disabled` | input | `boolean \| readonly [boolean, boolean]` | `false` | Disables the whole calendar (`true`), or, in `range` mode, one boundary of the range (`[true, false]` locks the start, `[false, true]` the end). A locked boundary never changes: every pick sets the other one, and the days that would put the range out of order (before a locked start, after a locked end) are disabled. Outside `range` mode a pair reads its first entry, the one boundary there is. |
| `editingSide` | input | `AndesCalendarRangeSide \| null` | `null` | In `range` mode, which boundary the next pick sets. `null` (the default) runs the usual two-step flow: with no range or a complete one a pick starts a new range, and the next pick closes it. `'end'` moves the end and keeps the start; `'start'` moves the start and keeps the end (either swaps the two into order when the pick lands on the far side). `AndesDatePicker` sets it from the input being edited, so a click after focusing the end input changes the end. A locked boundary (see `disabled`) overrides it. |
| `maxCount` | input | `number \| undefined` | `undefined` | In `multiple` mode, the most days that can be selected. Once reached, the unselected days are disabled (the selected ones can still be toggled off). Unset, there is no cap. |
| `captionLayout` | input | `AndesCalendarCaptionLayout` | `'label'` | What the day grid's header shows: `label` (default) is the caption button that climbs to the month grid; `dropdown` swaps it for a month select and a year select, which jump straight to any month; `dropdown-months` and `dropdown-years` keep only one select beside the other part as plain text. In the month and quarter grids, the year select stands in for the caption when the layout has one. Each visible month (`numberOfMonths`) gets its own selects; months and years outside `min`/`max` are disabled. The selects are `AndesSelect`s (small, borderless, not searchable, the list as wide as the trigger) rather than native ones, so they look and behave like every other control of the library; their lists open on the popover layer, above a date picker's panel, and `containsPanelNode` lets that panel treat them as its own. |
| `startYear` | input | `number \| undefined` | `undefined` | First year of the year select. Defaults to `min`'s year, or 100 years before the month the calendar opened on. The year on screen is always listed. |
| `endYear` | input | `number \| undefined` | `undefined` | Last year of the year select. Defaults to `max`'s year, or 100 years after the month the calendar opened on. |
| `dateDisabled` | input | `AndesDateDisabledFn \| null` | `null` | Per-date veto, applied on top of `min`/`max` (weekends, holidays, booked days). For month/quarter/year pickers it is called with each cell's first day and `info.type` set to the picker. |
| `cellTemplate` | input | `TemplateRef<AndesCalendarCellContext> \| null` | `null` | Custom cell content. Replaces the cell's text; in `fullscreen` it renders under the day number instead. Rendered inside the cell's button, so it must not contain interactive elements. |
| `fullCellTemplate` | input | `TemplateRef<AndesCalendarCellContext> \| null` | `null` | Replaces the whole content of every cell, the day number included: the template draws the cell from its context alone. Rendered inside the cell's button, so it must not contain interactive elements. Takes precedence over `cellTemplate`. |
| `headerTemplate` | input | `TemplateRef<AndesCalendarHeaderContext> \| null` | `null` | Replaces the whole navigation header. |
| `defaultMonth` | input | `Date \| null` | `null` | Month shown on first render. Defaults to the selection's month, else today's. |
| `date` | two-way | `Date \| null` | `null` | The date a bigger view beside the calendar is showing, two-way: bind the same field to this and to that view and the calendar is its navigator. In `single` mode a date given here becomes the selected day (and the month on show follows it), and picking a day writes it back. Left `null`, the calendar behaves as it does without it. |
| `highlight` | input | `AndesCalendarHighlight` | `null` | Marks the days the bigger view shows, behind the day cells: `week` the week of `date`, `month` its month, `day` the day, or a range of dates. In navigator mode beside a week view highlights the week it is showing. Nothing is marked when unset. |
| `navigator` | input | `boolean` | `false` | Navigator mode, the small calendar beside a bigger view: a bold title on the left, the arrows and a `Today` button on the right (all the library's buttons at their default size), larger day chips (the same rounded square as in the other modes), a filled selected day and a dot under the days in `marks`. The year arrows give way. Off by default: the calendar keeps its compact picker look. |
| `showToday` | input | `boolean \| undefined` | `undefined` | Shows a `Today` button in the header (always on in `navigator` mode unless set to `false`). |
| `todayLabel` | input | `string` | `'Today'` | The text of the `Today` button. |
| `marks` | input | `readonly AndesCalendarMark[]` | `[]` | Days to mark with a dot under the number, such as the days that hold events. Dates, or `{ date, count }`; a day with `count` above one gets a longer dot. |
| `markedLabel` | input | `string` | `'has events'` | Said after the date of a marked day, for assistive technology. |
| `month` | input | `Date \| null` | `null` | The month on show, controlled: the calendar shows the month holding this date (the first of several, with `numberOfMonths`) and goes back to it whenever it changes. Pair it with `monthChange` - `[(month)]` - to follow the user's navigation; left `null`, the calendar navigates on its own from `defaultMonth`. |
| `panelView` | input | `AndesCalendarView \| null` | `null` | The grid to show: `date` (days), `month`, `quarter` or `year`. Changing it switches the grid; the user can still climb and drill from there, and `panelChange` reports where they went. A grid finer than `picker`'s own (days for a month picker) is ignored. Unset, the grid follows `picker`. |
| `previousIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the single-step previous button's chevron. |
| `nextIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the single-step next button's chevron. |
| `fastPreviousIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the double chevron of the fast previous button: a year back in the day grid, a year or a decade back in the period grids. |
| `fastNextIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the double chevron of the fast next button. |
| `autoFocus` | input | `boolean` | `false` | Move focus into the grid once rendered. Used by `AndesDatePicker` on open. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name for the grid. Falls back to the visible caption. |
| `previousMonthLabel` | input | `string` | `'Previous month'` | Accessible label for the previous-month button. An input rather than a constant so a non-English app can localize it; `Intl` only covers the month and weekday names, not the surrounding control labels. |
| `nextMonthLabel` | input | `string` | `'Next month'` | Accessible label for the next-month button. |
| `previousYearLabel` | input | `string` | `'Previous year'` | Accessible label for the previous-year buttons. |
| `nextYearLabel` | input | `string` | `'Next year'` | Accessible label for the next-year buttons. |
| `previousDecadeLabel` | input | `string` | `'Previous decade'` | Accessible label for the previous-decade button. |
| `nextDecadeLabel` | input | `string` | `'Next decade'` | Accessible label for the next-decade button. |
| `weekNumberLabel` | input | `string` | `'Week'` | Header of the week-number column. |
| `monthSelectLabel` | input | `string` | `'Month'` | Accessible name of the caption's month select (`captionLayout`). |
| `yearSelectLabel` | input | `string` | `'Year'` | Accessible name of the caption's year select (`captionLayout`). |
| `monthChange` | output | `Date` | — | Emits the first day of the month whenever the visible month changes. |
| `daySelected` | output | `Date` | — | Emits the clicked day, even when it does not change `value`. |
| `panelChange` | output | `AndesCalendarPanelChange` | — | Emits whenever the visible period or grid changes. |
| `cellSelect` | output | `AndesCalendarSelectInfo` | — | Emits every cell pick with the grid it happened in, including picks in a coarser grid that only navigate (a year on the way to a day). |
| `cellHover` | output | `Date \| null` | — | Emits the date under the pointer (or keyboard focus) as it moves over selectable cells, and `null` when it leaves the grid. `AndesDatePicker` uses it to preview a date in its input. |

## Types

```ts
type AndesCalendarCaptionLayout =
  'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years';

interface AndesCalendarCell extends AndesCalendarDay {
  /** Which grid the cell belongs to. */
  readonly view: AndesCalendarView;
  /** The visible text: the day number, a short month name, `Q1`, or a year. */
  readonly text: string;
  /** Part of the current selection (either endpoint in range mode). */
  readonly selected: boolean;
  /** The range's opening boundary. */
  readonly rangeStart: boolean;
  /** The range's closing boundary. */
  readonly rangeEnd: boolean;
  /** Strictly between a complete range's boundaries. */
  readonly inRange: boolean;
  /** Inside the range the pointer (or keyboard focus) would close if picked now. */
  readonly inPreview: boolean;
  /** The first day of that previewed range (a half band runs from it, inwards). */
  readonly previewStart: boolean;
  /** The last day of that previewed range (a half band runs to it, from inside). */
  readonly previewEnd: boolean;
  /** Today — or, in the period views, the current month/quarter/year. */
  readonly isToday: boolean;
  /** Inside the days `highlight` marks (day cells only). */
  readonly highlighted: boolean;
  /** Listed in `marks` (day cells only). */
  readonly marked: boolean;
  /** Out of `min`/`max` bounds, rejected by `dateDisabled`, or the whole calendar is disabled. */
  readonly disabled: boolean;
  /** The single cell holding `tabindex="0"` (roving tabindex). */
  readonly active: boolean;
  /** Full localized name, used as the cell's accessible name. */
  readonly label: string;
  readonly classes: string;
}

interface AndesCalendarCellContext {
  /** The cell's date: the day, or the first day of its month/quarter/year. */
  readonly $implicit: Date;
  readonly cell: AndesCalendarCell;
  readonly view: AndesCalendarView;
}

interface AndesCalendarDay {
  /** Local midnight of the day this cell represents. */
  readonly date: Date;
  /** Stable `YYYY-MM-DD` key, used for `@for` tracking and DOM lookup. */
  readonly key: string;
  /** Day of the month, 1-31. */
  readonly dayOfMonth: number;
  /** Whether the day belongs to a month other than the one being displayed. */
  readonly outside: boolean;
}

interface AndesCalendarHeaderContext {
  /** First day of the (first) visible month. */
  readonly $implicit: Date;
  readonly view: AndesCalendarView;
  /** Jump the calendar to the month containing `date`. */
  readonly goTo: (date: Date) => void;
  /** Switch the visible grid. */
  readonly setView: (view: AndesCalendarView) => void;
}

type AndesCalendarHighlight =
  'day' | 'week' | 'month' | AndesDateRange | AndesOpenDateRange | null;

type AndesCalendarMark =
  Date | { readonly date: Date; readonly count?: number };

type AndesCalendarMode = 'single' | 'range' | 'multiple';

interface AndesCalendarPanelChange {
  readonly date: Date;
  readonly view: AndesCalendarView;
}

type AndesCalendarRangeSide = 'start' | 'end';

interface AndesCalendarSelectInfo {
  /** The cell's date: the selected period's first day, or the period drilled into. */
  readonly date: Date;
  /**
   * The grid the pick happened in. A pick in a coarser grid than `picker` (a year
   * or month on the way down to a day) navigates rather than selects; `source`
   * tells the two apart.
   */
  readonly source: AndesCalendarView;
}

type AndesCalendarValue =
  | Date
  | AndesDateRange
  | AndesOpenDateRange
  | readonly [Date | null, Date | null]
  | readonly Date[]
  | null;

type AndesCalendarView = 'date' | 'month' | 'quarter' | 'year';

type AndesDateDisabledFn = (
  date: Date,
  info: AndesDateDisabledInfo,
) => boolean;

interface AndesDateDisabledInfo {
  /** The granularity the date is being offered at. */
  readonly type: AndesPickerType;
  /**
   * In `range` mode, while the end is being picked: the start already chosen.
   * Lets a predicate cap a range's length ("at most 7 days from the start").
   */
  readonly from?: Date;
}

interface AndesDateRange {
  readonly start: Date;
  readonly end: Date | null;
}

interface AndesOpenDateRange {
  readonly start: Date | null;
  readonly end: Date | null;
}

type AndesPickerType = 'date' | 'week' | 'month' | 'quarter' | 'year';

type AndesWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
```
