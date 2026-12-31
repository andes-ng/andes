# date-picker: AndesDatePicker

### `AndesDatePicker`

Selector: `andes-date-picker`

A date (or range) field with a calendar popover, wired into Angular forms.

This is a *composition*: `AndesCalendar` does the date work,
`AndesOverlayPrimitive`'s `popover` preset does the panel work, and this component
owns the field, typed-date parsing, the time columns, the commit rules and the
`ControlValueAccessor`.

## The field

Each input is an `<input role="combobox" aria-haspopup="dialog">`, the WAI-ARIA
APG "date picker combobox" pattern: the user can type a date in the display
format (or ISO `YYYY-MM-DD`), and the calendar follows as soon as the text
parses. Enter or leaving the field commits typed text; text that does not parse
is discarded. ArrowDown (or Alt+ArrowDown) moves focus into the calendar grid,
Escape closes the panel and returns focus to the input.

`range` mode renders two inputs in one field, grouped with `role="group"`; the
panel shows two months side by side and previews the range under the pointer.
`activePickerIndex` reports (and sets) which of the two is being edited,
`disabled` can lock one side (`[true, false]`), and `allowEmpty` lets a range be
committed with one side empty (`[start, null]`, `[null, end]`).

`multiple` mode selects any number of separate dates: each pick in the calendar
toggles a date, the field lists them as removable tags (`maxTagCount` collapses
the rest into a `+ N ...` tag whose popover lists them), and the value is a
`Date[]`. Typing a date and pressing Enter adds it; Backspace in the empty input
removes the last one.

Because the accessible name lives on the inner input(s) rather than the host,
`id`, `name`, `aria-*` and `required` are forwarded onto the input(s) and
nulled on the host, so `<label for>` reaches the real input and no id is ever
on two elements. In `range` mode `id` goes on the start input only; the rest
applies to both, since help or error text describes the whole range.

## Committing

Without `showTime`/`needConfirm` a pick commits at once and closes the panel
(after the second day in `range` mode). With `needConfirm` — on by default with
`showTime` — picks are pending until the OK button (or Enter), and
closing the panel any other way discards them.

## Time of day alone

`picker="time"` drops the calendar and keeps the time columns: the same
field, forms integration, range mode, presets and OK flow, selecting a time.
The value is still a `Date` — the time on the day already held, or today.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `mode` | input | `AndesCalendarMode` | `'single'` | One date (`single`), a span of dates (`range`), or any number of separate dates (`multiple`, value `Date[]`, shown as tags). `multiple` applies to the calendar pickers, not to `picker="time"`, and has no time of day. |
| `picker` | input | `AndesDatePickerType` | `'date'` | Selection granularity: `date`, `week`, `month`, `quarter`, `year`, or `time` for a time of day without a calendar. |
| `value` | input | `AndesDatePickerValue \| undefined` | `undefined` | The value, for use without Angular forms: `[value]` sets it and `[(value)]` keeps a field or signal in sync through `valueChange`. Left `undefined`, the picker holds its own value (or the form's, with `formControl`/`ngModel`, which should not be combined with this input). |
| `min` | input | `Date \| null` | `null` | Earliest selectable day, inclusive. |
| `max` | input | `Date \| null` | `null` | Latest selectable day, inclusive. |
| `locale` | input | `string \| undefined` | `undefined` | BCP 47 tag driving month/weekday names and the display format. |
| `weekStartsOn` | input | `AndesWeekday` | `0` | First column of the week, `0` = Sunday. Coerced the same way as `AndesCalendar`'s own `weekStartsOn` (which this value is passed straight through to): `numberAttribute` guards the bare `weekStartsOn="1"` attribute case, and `clampWeekday` keeps the result in the valid `0`-`6` range. See `AndesCalendar.weekStartsOn` for why an uncoerced string silently corrupts the grid. |
| `showOutsideDays` | input | `boolean` | `true` | Render the adjacent months' days in the calendar's leading/trailing cells. |
| `fixedWeeks` | input | `boolean` | `true` | Keep the panel a constant six rows tall across months, so it does not jump 36px when a five-week month gives way to a six-week one (the time columns follow its height). On by default; `[fixedWeeks]="false"` shrinks the panel to the weeks the month needs. |
| `numberOfMonths` | input | `number \| undefined` | `undefined` | Months shown side by side. Defaults to two for a `range` day/week picker, one otherwise. |
| `showWeek` | input | `boolean` | `false` | Prefix each week with its number (always on for `picker="week"`). |
| `dateDisabled` | input | `AndesDateDisabledFn \| null` | `null` | Per-date veto, applied on top of `min`/`max`. |
| `cellTemplate` | input | `TemplateRef<AndesCalendarCellContext> \| null` | `null` | Custom cell content, passed to the calendar. |
| `fullCellTemplate` | input | `TemplateRef<AndesCalendarCellContext> \| null` | `null` | Replaces the whole content of every calendar cell, the day number included, passed to the calendar. Takes precedence over `cellTemplate`. |
| `headerTemplate` | input | `TemplateRef<AndesCalendarHeaderContext> \| null` | `null` | Replaces the calendar's navigation header, passed to the calendar: its context can move to a month (`goTo`) and switch the grid (`setView`). |
| `timeCellTemplate` | input | `TemplateRef<AndesTimeCellContext> \| null` | `null` | Custom content of each time option (hours, minutes, seconds and AM/PM), rendered inside the option in place of its text; the context says which column it is in and whether it is selected or ruled out. It must not contain interactive elements. |
| `defaultMonth` | input | `Date \| null` | `null` | Month the panel opens on when there is no selection. Defaults to the selected value's month, else the current month. A range also takes a `[start, end]` pair, of which the first date counts: its two months are always side by side. |
| `pickerValue` | input | `Date \| null` | `null` | The month on show in the panel, controlled: the panel opens on (and goes back to) the month holding this date, the first of a range's two months. `[(pickerValue)]` follows the user's navigation through `pickerValueChange`, which emits the first visible month; `panelChange` reports the grid as well. Like `defaultMonth`, it takes a `[start, end]` pair, of which the first date counts. Left `null` (the default), the panel opens on the value's month each time. |
| `disabled` | input | `boolean \| readonly [boolean, boolean]` | `false` | Disables the field and the calendar (`true`), or, in `range` mode, one side of the range: `[true, false]` locks the start, `[false, true]` the end. A locked side keeps its value: its input is read-only, out of the Tab order and marked `aria-disabled`, the calendar never moves that boundary (and disables the days that would put the range out of order), and clearing leaves it alone. Pair it with a value on that side, or with `allowEmpty` for a locked empty side. Outside `range` mode a pair reads its first entry. With a forms directive on the same element (`formControl`, `formControlName`, `ngModel`), Angular binds `[disabled]` to that directive too, which only takes a boolean: lock a side through `disabledSides` there, and disable the whole field through the form control. |
| `disabledSides` | input | `readonly [boolean, boolean] \| null` | `null` | Locks one side of a range, like a `[start, end]` pair on `disabled`, under a name Angular's form directives do not also read: `[disabledSides]="[true, false]"` next to `formControl` or `ngModel` keeps the start fixed while the form control stays enabled. Combined with `disabled`, a side is locked when either locks it. |
| `allowEmpty` | input | `readonly [boolean, boolean]` | `[false, false]` | In `range` mode, which sides may be left empty: `true` for either, or a `[start, end]` pair. A range with an allowed empty side is committed as soon as its other side is picked or typed, as `[start, null]` or `[null, end]` (an open-ended range: "from" or "until" a date), and `needConfirm` confirms it. Without it (the default) half a range is never a value: the form holds `null` until both sides are set. |
| `maxTagCount` | input | `AndesDatePickerMaxTagCount \| undefined` | `undefined` | In `multiple` mode, how many date tags show before the rest collapse into a `+ N ...` tag, whose popover (on hover, focus or click) lists the hidden dates with their remove buttons. `responsive` keeps the tags on one row and shows as many as fit. Unset, every tag shows and the field wraps onto more rows. |
| `maxCount` | input | `number \| undefined` | `undefined` | In `multiple` mode, the most dates that can be selected. Once reached, the calendar disables the dates not yet picked and typed dates are not added; a selected date can still be removed. |
| `maxTagPopoverLabel` | input | `string` | `'{count} more selected'` | Accessible name of the `+ N ...` tag and of its popover; `{count}` stands for the number of hidden dates. |
| `removeTagLabel` | input | `string` | `'Remove {label}'` | Accessible name of each tag's remove button; `{label}` stands for the date. |
| `defaultOpen` | input | `boolean` | `false` | Opens the panel once, after the first render, as if the user had opened it. Later changes are ignored; bind `[(open)]` to drive it afterwards. |
| `autoFocus` | input | `boolean` | `false` | Focuses the input (the active one of a range) once the picker has rendered, like a native `autofocus`. It runs in the browser only, never during server-side rendering. |
| `panelClass` | input | `AndesDatePickerPanelClass` | `null` | Extra classes on the panel element, for styling one picker's panel - which renders in the overlay container, outside the picker's own DOM - from page CSS. |
| `changeOnBlur` | input | `boolean` | `false` | Commit what the field shows when focus leaves the picker, even when the panel never opened or `needConfirm` (or `showTime`) would otherwise ask for the OK button: a valid typed date, and pending calendar picks, become the value and emit `valueChange` without Enter or OK. How it combines with `preserveInvalidOnBlur`, for text in the input when focus leaves: \| `changeOnBlur` \| `preserveInvalidOnBlur` \| valid text \| invalid text \| \| --- \| --- \| --- \| --- \| \| `false` \| `false` \| committed, unless confirmation is required (then discarded) \| discarded, value restored \| \| `false` \| `true` \| committed, unless confirmation is required (then discarded) \| kept in the input, value unchanged \| \| `true` \| `false` \| committed \| discarded, value restored \| \| `true` \| `true` \| committed \| kept in the input, value unchanged \| Without confirmation a valid typed date already commits on blur; this input extends that to confirmed pickers, where leaving the field would otherwise drop it. An incomplete range (one side, without `allowEmpty`) is never committed. |
| `captionLayout` | input | `AndesCalendarCaptionLayout` | `'label'` | What the calendar's header shows in place of the plain caption: `label` (default), or month and/or year selects (`dropdown`, `dropdown-months`, `dropdown-years`) that jump straight to a month. Passed to the calendar. |
| `startYear` | input | `number \| undefined` | `undefined` | First year of the caption's year select. Defaults to `min`'s year, or 100 years back. |
| `endYear` | input | `number \| undefined` | `undefined` | Last year of the caption's year select. Defaults to `max`'s year, or 100 years on. |
| `placeholder` | input | `string \| readonly [string, string] \| undefined` | `undefined` | Input placeholder(s). A `[start, end]` pair in `range` mode; a single string applies to both inputs. Defaults to "Select a date" / "Start date"-"End date", with the noun following `picker`. |
| `rangeSeparator` | input | `string \| TemplateRef<unknown>` | `'→'` | What sits between the two inputs of a range: text, or a template (an icon, a word in another style). The default arrow turns round in a right-to-left field. |
| `tagTemplate` | input | `TemplateRef<AndesDatePickerTagContext> \| null` | `null` | Replaces each date tag of a `multiple` picker, in the field and in the `+ N ...` popover. The context holds the tag, a `remove()` to drop its date and whether the picker is disabled; a remove control in the template should call `remove($event)`. |
| `displayFormat` | input | `DateTimeFormatOptions \| null` | `null` | `Intl.DateTimeFormat` options for the display value, used when `format` is not set. Typed input in the same shape is parsed back. Defaults per `picker` (`{ dateStyle: 'medium' }` for days). |
| `format` | input | `AndesDateFormat \| null` | `null` | Token format(s) for display and typed input (`'DD/MM/YYYY'`, `['DD/MM/YYYY', 'DD/MM/YY']`, …; see `date-format.ts` for the tokens). The first pattern displays, every pattern parses. A function formats only; typing then accepts ISO dates. Takes precedence over `displayFormat`. `{ format: 'DD/MM/YYYY', type: 'mask' }` types through a mask: the input keeps the pattern's shape (also its placeholder), digits fill the number under the caret and move on, Left/Right switch numbers, Up/Down step one, Backspace empties it, and a mask that is not a whole date when focus leaves is put back to the value. Only fixed-width number tokens can be masked; a pattern with a month or weekday name formats and parses as a plain one. |
| `allowClear` | input | `boolean` | `true` | Show a clear button while there is a value. |
| `clearIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the clear button's icon. |
| `order` | input | `boolean` | `true` | Put a range's boundaries in order. Days are always ordered in the calendar; this governs the times: turn it off for a range that crosses midnight on the same day, such as a 22:00 to 06:00 shift in a time range. |
| `preserveInvalidOnBlur` | input | `boolean` | `false` | Keep text that does not parse in the input when focus leaves, instead of restoring the value, so the user can correct it. The value is unchanged either way. See `changeOnBlur` for how the two combine. |
| `previewValue` | input | `AndesDatePickerPreview` | `'hover'` | `hover` shows the day or preset under the pointer in the input, muted, before it is picked; `false` turns that off. |
| `size` | input | `AndesDatePickerSize` | `'md'` | Field height. |
| `status` | input | `AndesDatePickerStatus \| null` | `null` | Validation styling. |
| `variant` | input | `AndesDatePickerVariant` | `'outlined'` | Visual treatment of the field. |
| `placement` | input | `AndesDatePickerPlacement` | `'bottomLeft'` | Where the panel opens. |
| `showTime` | input | `AndesTimeOptions \| null` | `null` | Add hour/minute (and optionally second) columns to the panel. `true`, a bare attribute, or an {@link AndesTimeOptions} object. Only applies to `picker="date"`. |
| `timeDisabled` | input | `AndesTimeDisabledFn \| null` | `null` | Rules out hours, minutes or seconds of the time columns, per date (and per side of a range). A ruled-out time cannot be picked, typed or confirmed. |
| `needConfirm` | input | `boolean \| undefined` | `undefined` | Require the OK button to commit. Defaults to on with `showTime`, off without. |
| `showNow` | input | `boolean \| undefined` | `undefined` | A "Today" (or, with `showTime`, "Now") shortcut in the footer. Single mode only. Unset, it is on for the date and time pickers and off for the others; `false` hides it. |
| `presets` | input | `readonly AndesDatePickerPreset[]` | `[]` | One-click values listed beside the calendar. |
| `inputReadOnly` | input | `boolean` | `false` | Make the inputs read-only, e.g. to keep a phone's keyboard closed. |
| `prefix` | input | `TemplateRef<unknown> \| null` | `null` | Content before the input(s). |
| `suffixIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the calendar icon at the end of the field. |
| `extraFooter` | input | `TemplateRef<unknown> \| null` | `null` | Extra footer content in the panel. Its context ({@link AndesDatePickerFooterContext}) holds the grid on show (`date`, `month`, `quarter`, `year`) or `time` as `$implicit`, so it can follow the panel. |
| `panelTemplate` | input | `TemplateRef<AndesDatePickerPanelContext> \| null` | `null` | Wraps the panel's content: the template receives that content as `$implicit` and renders it with `ngTemplateOutlet`, adding whatever it needs around it (a heading, a side note, a tabbed switch). |
| `panelView` | input | `AndesCalendarView \| null` | `null` | The calendar grid to open on (`date`, `month`, `quarter` or `year`), passed to the calendar. Changing it switches the grid; `panelChange` reports the user's own moves. |
| `previousIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the calendar's single-step previous chevron. |
| `nextIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the calendar's single-step next chevron. |
| `fastPreviousIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the calendar's fast (year or decade) previous chevron. |
| `fastNextIcon` | input | `TemplateRef<unknown> \| null` | `null` | Replaces the calendar's fast (year or decade) next chevron. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name for the input (single) or the input group (range). |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | Points the input (single) or group (range) at an external label element. |
| `id` | input | `string \| AndesDatePickerIds \| undefined` | `undefined` | `id` of the input, for a `<label for>`. In `range` mode a string goes on the start input; `{ start, end }` gives each input its own. |
| `name` | input | `string \| undefined` | `undefined` | Native `name` of the input(s). |
| `required` | input | `boolean` | `false` | Puts the native `required` attribute on the input(s). |
| `aria-describedby` | input | `string \| undefined` | `undefined` | Points the input(s) at help or error text. |
| `aria-invalid` | input | `boolean` | `false` | Marks the input(s) invalid. `status="error"` does the same. |
| `aria-required` | input | `boolean` | `false` | Sets `aria-required` on the input(s), e.g. from a form field's validators. |
| `panelLabel` | input | `string \| undefined` | `undefined` | Accessible name for the panel. Defaults to "Choose a date", or "Choose a time" for `picker="time"`. |
| `startInputLabel` | input | `string` | `'Start date'` | Accessible name of a range's start input. |
| `endInputLabel` | input | `string` | `'End date'` | Accessible name of a range's end input. |
| `clearLabel` | input | `string` | `'Clear'` | Accessible name of the clear button. |
| `okLabel` | input | `string` | `'OK'` | Text of the confirm button. |
| `nowLabel` | input | `string \| undefined` | `undefined` | Text of the `showNow` button. Defaults to "Now" with `showTime`, else "Today". |
| `presetsLabel` | input | `string` | `'Presets'` | Accessible name of the presets list. |
| `hoursLabel` | input | `string` | `'Hours'` | Accessible names of the time columns. |
| `minutesLabel` | input | `string` | `'Minutes'` | — |
| `secondsLabel` | input | `string` | `'Seconds'` | — |
| `meridiemLabel` | input | `string` | `'AM/PM'` | — |
| `open` | two-way | `boolean` | `false` | Whether the panel is open. Two-way bindable (`[(open)]`); `openChange` fires whenever the picker opens or closes itself. |
| `activePickerIndex` | two-way | `AndesDatePickerActiveIndex` | `0` | In `range` mode, which input is active: `0` the start, `1` the end. It follows focus and the calendar (after the start is picked it moves to `1`), and `activePickerIndexChange` reports each move. Setting it makes that side the one the next pick edits - focusing its input when the picker holds focus - so a form can send the user to the end date. A side locked through `disabled` is never made active. |
| `valueChange` | output | `AndesDatePickerValue` | — | Emits the committed value: a `Date`, a complete `[start, end]`, or `null`. |
| `valueTextChange` | output | `AndesDatePickerValueText` | — | Emits the committed value in the display format right after `valueChange`: a string, a range's `[start, end]` strings, or a `multiple` picker's list (`''` or `[]` when empty). |
| `focused` | output | `AndesDatePickerFocusEvent` | — | Emits when an input takes focus from outside the picker, or focus moves to the other input of a range, with the side that has it. |
| `blurred` | output | `AndesDatePickerFocusEvent` | — | Emits when focus leaves the picker - its field and its panel - with the side that last had it. Moving between the inputs, or into the panel, is not a blur. |
| `clear` | output | `void` | — | Emits when the clear button (or clearing the text) empties the value. |
| `ok` | output | `AndesDatePickerValue` | — | Emits when the OK button confirms a pending value. |
| `calendarChange` | output | `AndesDatePickerCalendarChange` | — | Emits each boundary pick of a range (a day in the calendar, or a time in the time columns), before the range is committed: both boundaries, their display text, and which boundary the pick set. |
| `panelChange` | output | `AndesCalendarPanelChange` | — | Re-emits the calendar's panel navigation. |
| `pickerValueChange` | output | `Date` | — | Emits the first day of the first visible month whenever the panel shows another month, so `[(pickerValue)]` keeps a controlled panel in step with the user. |

## Types

```ts
type AndesDatePickerActiveIndex = 0 | 1;

interface AndesDatePickerCalendarChange {
  /** Both boundaries as they stand, with their times; an unpicked side is `null`. */
  readonly value: readonly [Date | null, Date | null];
  /** The same boundaries in the display format (`''` for an empty side). */
  readonly text: readonly [string, string];
  /** The boundary the pick set. */
  readonly range: AndesDatePickerRangeSide;
}

interface AndesDatePickerFocusEvent {
  readonly event: FocusEvent;
  /** The input that took focus, or that last had it; always `start` outside `range` mode. */
  readonly range: AndesDatePickerRangeSide;
}

interface AndesDatePickerIds {
  readonly start?: string;
  readonly end?: string;
}

type AndesDatePickerMaxTagCount = number | 'responsive';

type AndesDatePickerPanelClass = string | readonly string[] | null;

interface AndesDatePickerPanelContext {
  readonly $implicit: TemplateRef<unknown>;
}

type AndesDatePickerPlacement =
  'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';

interface AndesDatePickerPreset {
  readonly label: string;
  /** The value, or a function evaluated on click so "Last 7 days" stays current. */
  readonly value: AndesDatePickerValue | (() => AndesDatePickerValue);
}

type AndesDatePickerPreview = 'hover' | false;

type AndesDatePickerRangeSide = 'start' | 'end';

type AndesDatePickerRangeValue =
  readonly [Date, Date] | readonly [Date, null] | readonly [null, Date];

type AndesDatePickerSize = 'sm' | 'md' | 'lg';

type AndesDatePickerStatus = 'error' | 'warning';

interface AndesDatePickerTag {
  readonly date: Date;
  /** `YYYY-MM-DD`, stable for tracking. */
  readonly key: string;
  /** The date in the display format. */
  readonly label: string;
}

interface AndesDatePickerTagContext {
  /** The date the tag stands for, with its key and display label. */
  readonly $implicit: AndesDatePickerTag;
  /** Removes the date from the selection (as the default tag's remove button does). */
  readonly remove: (event?: Event) => void;
  /** Whether the picker is disabled, so the tag should not offer removal. */
  readonly disabled: boolean;
}

type AndesDatePickerType = AndesPickerType | 'time';

type AndesDatePickerValue =
  Date | AndesDatePickerRangeValue | readonly Date[] | null;

type AndesDatePickerValueText =
  string | readonly [string, string] | readonly string[];

type AndesDatePickerVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';

interface AndesDisabledTime {
  /** Hours (0-23) that cannot be picked. */
  readonly disabledHours?: () => readonly number[];
  /** Minutes that cannot be picked within `hour`. */
  readonly disabledMinutes?: (hour: number) => readonly number[];
  /** Seconds that cannot be picked within `hour:minute`. */
  readonly disabledSeconds?: (
    hour: number,
    minute: number,
  ) => readonly number[];
}

interface AndesTimeCellContext {
  /**
   * The option's number as shown: the hour (1-12 on a 12-hour clock), minute or second;
   * in the AM/PM column, `0` for the morning and `12` for the afternoon.
   */
  readonly $implicit: number;
  /** The column the option belongs to. */
  readonly unit: AndesTimeUnit;
  /** The option's own text (`09`, `PM`), what the cell shows without a template. */
  readonly text: string;
  /** The option holds the current time. */
  readonly selected: boolean;
  /** `timeDisabled` rules the option out. */
  readonly disabled: boolean;
}

type AndesTimeDisabledFn = (
  date: Date | null,
  info: AndesTimeDisabledInfo,
) => AndesDisabledTime | null | undefined;

interface AndesTimeDisabledInfo {
  /** The side being edited; always `start` in `single` mode. */
  readonly side: 'start' | 'end';
  /** While a range's end is edited: the start already chosen. */
  readonly from?: Date;
}

interface AndesTimeOptions {
  /**
   * Show the hours column. Default `true`. A token `format` with time tokens decides the
   * columns instead: `HH:mm` shows hours and minutes, `HH` hours alone.
   */
  readonly showHour?: boolean;
  /** Show the minutes column. Default `true`; a token `format` decides instead. */
  readonly showMinute?: boolean;
  /** Interval between hour options. Default `1`. */
  readonly hourStep?: number;
  /** Interval between minute options. Default `1`. */
  readonly minuteStep?: number;
  /** Interval between second options. Default `1`. */
  readonly secondStep?: number;
  /** Add a seconds column. Default `false`; a token `format` decides instead. */
  readonly showSecond?: boolean;
  /**
   * A 12-hour clock: hours run 12, 1-11 with an AM/PM column beside them, and
   * the displayed value uses the locale's 12-hour form. Default `false`: hours run
   * 00-23 and the displayed value is a 24-hour time, whatever the locale's own
   * habit, so the field and the columns always agree. A token `format` decides
   * instead: `h` or `a`/`A` in it is a 12-hour clock.
   */
  readonly use12Hours?: boolean;
  /**
   * Leave out the options `timeDisabled` rules out, instead of listing them as
   * disabled. Default `false`.
   */
  readonly hideDisabledOptions?: boolean;
  /**
   * Let the value follow the columns as they scroll: when a scrolled column comes to rest,
   * the option at its top is picked. Best paired with `needConfirm` (on by default with a
   * time), so scrolling through is not a commit. Default `false`.
   */
  readonly changeOnScroll?: boolean;
  /**
   * Time of day a freshly picked date starts at, instead of midnight. Only the
   * time part of the `Date` is read; a `[start, end]` pair sets each side of a
   * range (e.g. 09:00 to 18:00).
   */
  readonly defaultTime?: Date | readonly [Date, Date];
}

type AndesTimeUnit = 'hour' | 'minute' | 'second' | 'meridiem';
```
