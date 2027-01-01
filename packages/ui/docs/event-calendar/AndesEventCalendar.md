# event-calendar: AndesEventCalendar

### `AndesEventCalendar`

Selector: `andes-event-calendar`

A calendar of events in five views: a month grid, a week and a day with hours, a list and a
year. With `resources` the week and day views get one column per resource.

The calendar is controlled: it never changes `events`. When the user drags a range, moves or
resizes an event, or saves the editor, an output says what changed and the application stores
it. `editable` turns on all of that: drag over empty days or slots to create (`slotSelect`,
then the editor), drag an event to move it, drag its edge to resize it. Without `editable`
the calendar only shows and navigates.

## Toolbar

The toolbar reads left to right: a primary "Add event" button (only on an `editable` calendar,
`showAddEvent`), Today, the previous and next arrows, the title as the range of dates, and a
segmented control for the views. `showWeekNumbers` draws the week-number chip over the hours of
the week and day views and beside each row of the stacked and continuous years.

## Years and "+N more"

`yearLayout` sets the year view: `grid` (twelve small months), `stacked` (twelve full months one
above the other) or `continuous` (the weeks of the year in one scrolling grid). In the month grid
`moreLink` decides what "+N more" opens: a popover that lists the day (the default) or the day
view. `moreClick` fires either way.

## Keyboard

Every view is a `role="grid"` with one tab stop and arrow-key movement: the arrows move by day
(or slot and column), Home and End go to the start and end of the row, PageUp and PageDown to
the previous and next period; Shift with an arrow extends a selection, Enter confirms it
(`slotSelect` and the editor) and Escape cancels it. On an event, Enter opens its details and
Alt with the arrows moves it, Alt and Shift resize it, Delete asks to remove it. Arrows follow
the reading direction, so Left and Right swap in right-to-left layouts.

## Dates

Every date is a local date; days are compared by their local year, month and day, never by 24
hours, so a daylight-saving change cannot move an event. Names and formats go through `Intl`
in `locale`. `date` is two-way and shared with `andes-calendar`: bind the same field to both and
choosing a day in the small calendar moves this one.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `events` | input | `AndesEventCalendarFeed \| readonly AndesCalendarEvent[]` | `[]` | The events. The calendar never changes them: it reports changes and the application stores them. |
| `resources` | input | `readonly AndesCalendarResource[]` | `[]` | With resources the week and day views get one column per resource. |
| `view` | two-way | `AndesEventCalendarView` | `'month'` | The view shown. Two-way. |
| `date` | two-way | `Date \| null` | `startOfDay(new Date())` | The day shown, or inside the period shown, and the day the keyboard is on. Two-way and the same contract as `andes-calendar`'s `date`: bind one field to both. |
| `dayCount` | input | `number` | `2` | How many days the `days` view shows, from the date shown (the "2-Day" view): 1 to 7. With `resources` the toolbar offers the view next to Day and Week; without them it is offered only when `views` lists it. |
| `views` | input | `readonly AndesEventCalendarView[]` | `ANDES_EVENT_CALENDAR_VIEWS` | Which views the toolbar offers. |
| `showToolbar` | input | `boolean` | `true` | Shows the toolbar (title, navigation and view switch). `toolbarTemplate` replaces it. |
| `showAddEvent` | input | `boolean` | `true` | Shows the primary "Add event" button in the toolbar of an `editable` calendar. It opens the editor on the next free hour of the day shown (or reports `slotSelect` with `editor="none"`). |
| `showWeekNumbers` | input | `boolean` | `true` | Shows the week-number chip: over the hours of the week and day views, and in the stacked and continuous years. |
| `moreLink` | input | `"day" \| "popover"` | `'popover'` | What "+N more" opens in the month grid: a popover with the events of the day, or the day view. |
| `yearLayout` | input | `AndesEventCalendarYearLayout` | `'grid'` | How the year view lays out its months: small grids, full months stacked, or one continuous grid. |
| `today` | input | `Date \| null` | `null` | What "today" is. The clock when left out; fix it for a story or a test. |
| `locale` | input | `string \| undefined` | `undefined` | The BCP 47 locale of every name and format. The runtime's when left out. |
| `weekStart` | input | `AndesWeekday \| undefined` | `undefined` | The first day of the week, `0` Sunday. The locale's when left out. |
| `weekend` | input | `readonly number[] \| undefined` | `undefined` | The days painted as weekend, `0` Sunday. The locale's when left out. |
| `holidays` | input | `readonly (string \| Date)[] \| ((date: Date) => boolean)` | `[]` | Days painted as holidays: dates, `YYYY-MM-DD` strings, or a predicate. |
| `workingHours` | input | `AndesEventCalendarWorkingHours \| null` | `null` | The working hours of the week and day views; the rest of the day is shaded. |
| `hourRange` | input | `readonly [number, number]` | `[0, 24]` | The hours the week and day views show, `[from, to]`, e.g. `[7, 20]`. |
| `slotMinutes` | input | `number` | `30` | Minutes a row of the week and day views stands for: 15, 30 or 60. |
| `maxEventsPerDay` | input | `number` | `3` | Events a day of the month grid shows before "+N more". |
| `eventMaxStack` | input | `number` | `MAX_STACK` | Events that may overlap side by side in a column of the hours before the rest go behind a "+N" tab that opens their list. The room is also limited to what stays legible (72px each). `0` shows every one. |
| `scrollTime` | input | `string \| null` | `null` | The time the week and day views scroll to when they are first drawn, `HH:MM` (the start of the working hours, or 08:00, when left out). Setting it again scrolls there again. Afterwards the time at the top is kept while moving between periods and views. |
| `columnMinWidth` | input | `string \| number \| null` | `null` | The narrowest a day column of the week and day views gets, a number of pixels or a CSS length (`'6rem'`); narrower than that the hours scroll sideways, under sticky headings. Left out, it is 7.5rem with resources and, in a calendar narrower than 40rem (a phone), 5rem, so a block never shrinks to a sliver. |
| `snapMinutes` | input | `number \| null` | `null` | The minutes a dragged or resized event snaps to in the week and day views; `slotMinutes` when left out. A smaller step than the row (`15` in 30-minute rows) is read from where the pointer is inside the row. |
| `hiddenDays` | input | `readonly number[]` | `[]` | Weekdays (`0` Sunday) the month, week and few-days views leave out, with their columns, e.g. `[0, 6]` for a working week. The day view still shows a hidden day when it is the one chosen. |
| `eventOrder` | input | `AndesEventOrder \| null` | `null` | How events are ordered within a day or a slot: a list of fields (`['start', '-duration', 'title']`, `-` for descending; `start`, `end`, `duration`, `allDay`, `title`, `id` or any key of the event) or a compare function over two occurrences. |
| `navLinks` | input | `boolean` | `true` | Makes the day numbers, the day headings and the week-number chips links that jump to that day or week (`navLinkClick`). Turn it off for a calendar that only shows. |
| `editable` | input | `boolean` | `false` | Allows the user to create (drag over empty days or slots), move (drag an event) and resize (drag its edge) events. The calendar reports each change; it does not apply it. |
| `editor` | input | `"none" \| "dialog"` | `'dialog'` | What an editable calendar opens after a range is chosen or an event edited: the dialog, or nothing. |
| `createMode` | input | `"dialog" \| "draft"` | `'draft'` | What choosing an empty range makes (drag over empty slots or days, double-click one, Enter on one, or the "Add event" button) in an editable calendar with `editor="dialog"`: - `draft` (the default): a DRAFT, an event in the making that stays in the grid as a block with a solid outline, which can be moved, resized and edited like any event, and a quick popover anchored to it (title, dates and hours, all day, color, resource, Save, Cancel and "More options", which opens the whole editor). While the pointer drags, the same block is the live preview of the range (red when the place is refused). One draft at a time; Escape or a click outside discards it. Saving emits `eventCreate`, as the editor does. - `dialog`: nothing stays in the grid; the editor dialog opens when the range is chosen. `slotSelect` fires in both. |
| `detail` | input | `"none" \| "popover"` | `'popover'` | What clicking an event opens: its details in a popover, or nothing (`eventClick` still fires). |
| `recurrenceExpander` | input | `AndesRecurrenceExpander \| null` | `null` | Expands repeating events. The recurrence picker's own engine when left out. |
| `eventTemplate` | input | `TemplateRef<AndesEventCalendarEventContext> \| null` | `null` | Draws the inside of an event. It gets the event, its dates, resource, view and `time`, and how much room it has: `compact` (one line, about 44px or less: title with an ellipsis and the time small beside it), `narrow` (under 7rem: no time) and `height` in pixels. Its content sits in a box that never grows past the event, aligned at the start and clipped at the end, so what does not fit is cut off at the end. In a block too short for a normal line (a quarter hour) the box takes a smaller font size and line height that fit: let the text inherit them (no line height, block padding or larger size of your own there) and it is never cut in half. |
| `dayTemplate` | input | `TemplateRef<AndesEventCalendarDayContext> \| null` | `null` | Draws extra content in a day cell of the month and year views. |
| `toolbarTemplate` | input | `TemplateRef<AndesEventCalendarToolbarContext> \| null` | `null` | Replaces the whole toolbar. |
| `detailTemplate` | input | `TemplateRef<AndesEventCalendarDetailContext> \| null` | `null` | The body of the popover an event opens. |
| `labels` | input | `Partial<AndesEventCalendarLabels & AndesEventCalendarDataLabels>` | `{}` | Replaces any of the words the calendar writes. |
| `aria-label` | input | `string \| undefined` | `undefined` | The name of the grid, spoken on entering it. The period title when left out. |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `eventClick` | output | `AndesEventCalendarClick` | — | An event was activated. |
| `slotSelect` | output | `AndesEventCalendarSlotSelect` | — | An empty range was chosen (dragged, or confirmed with the keyboard). |
| `eventChange` | output | `AndesEventCalendarChange` | — | An event was moved, resized or edited. |
| `eventCreate` | output | `AndesEventCalendarCreate` | — | The editor made a new event. |
| `draftChange` | output | `AndesEventCalendarDraft \| null` | — | The draft changed: a range was chosen, the draft was moved, resized or edited; `null` when it is gone. |
| `draftDiscard` | output | `void` | — | The user discarded the draft (Escape, a click outside, Cancel). Not emitted when it is saved. |
| `eventDelete` | output | `AndesEventCalendarDelete` | — | The editor, the details or the Delete key asked to remove an event. |
| `moreClick` | output | `AndesEventCalendarMore` | — | "+N more" was activated. |
| `visibleRangeChange` | output | `AndesEventCalendarRange` | — | The days the view shows changed. |
| `dateClick` | output | `AndesEventCalendarDateClick` | — | An empty slot, all-day cell or day cell was clicked. |
| `eventHover` | output | `AndesEventCalendarHover` | — | The pointer entered an event. |
| `eventLeave` | output | `AndesEventCalendarHover` | — | The pointer left an event. |
| `navLinkClick` | output | `AndesEventCalendarNavLink` | — | A day number, a day heading or a week chip was used to jump to that day or week. |
| `eventSource` | input | `AndesEventCalendarFeed \| null` | `null` | Events of the visible range from a function, when `events` is not itself one. |
| `minDate` | input | `Date \| null` | `null` | The first day that can be shown or chosen; earlier days are dimmed and the arrows stop. |
| `maxDate` | input | `Date \| null` | `null` | The last day that can be shown or chosen. |
| `businessHours` | input | `AndesEventCalendarWorkingHours \| readonly AndesEventCalendarWorkingHours[] \| null` | `null` | Business hours: one range, or several (different hours per weekday, a lunch gap, weekend off). The rest of the time is shaded; an event or selection with the constraint `'businessHours'` must stay inside them. Wins over `workingHours`. |
| `eventAllow` | input | `AndesEventCalendarAllow \| null` | `null` | May an event be moved or resized to this range? Called for every target the drag crosses. |
| `selectAllow` | input | `AndesEventCalendarAllow \| null` | `null` | May this range be selected (and so create an event)? |
| `eventOverlap` | input | `boolean \| AndesEventCalendarOverlap` | `true` | `false`, or a function of (the event that stays, the one that moves), forbids dropping events over others. |
| `selectOverlap` | input | `boolean \| AndesEventCalendarOverlap` | `true` | `false` forbids selecting a range that holds an event. |
| `eventConstraint` | input | `AndesCalendarConstraint \| null` | `null` | The constraint of every event that has none of its own: `'businessHours'`, a background event id, or hours. |
| `selectConstraint` | input | `AndesCalendarConstraint \| null` | `null` | The constraint of a selection. |
| `timeZone` | input | `string \| null \| undefined` | `undefined` | The IANA time zone the grid is drawn in (`'America/Lima'`), or `'local'`. Events stay instants. |
| `droppable` | input | `boolean` | `false` | Accepts elements marked with `andesEventDraggable`. |
| `loading` | output | `boolean` | — | A feed started (`true`) or finished (`false`) loading. |
| `loadError` | output | `unknown` | — | A feed failed; the events already shown stay. |
| `datesSet` | output | `AndesEventCalendarDatesSet` | — | The days the view shows changed (also on the first draw). |
| `externalDrop` | output | `AndesEventCalendarDrop` | — | An external element was dropped (or put down with the keyboard) on the calendar. |
| `eventReceive` | output | `AndesEventCalendarReceive` | — | The event an external drop makes; store it to keep it. |
| `contextMenus` | input | `boolean` | `true` | Whether a right click (or the menu key, Shift+F10, or a long press on touch) opens a menu of what can be done with the thing under it. On by default; off, the browser's own menu shows. |
| `contextMenuItems` | input | `AndesEventCalendarContextItems \| null` | `null` | Changes the entries of the default menu for a target: return the entries to show, `[]` for no menu, or `null` to keep the default ones. |
| `contextMenu` | output | `AndesEventCalendarContextTarget` | — | A context menu was asked for. `preventDefault()` on the payload keeps the default menu closed. |

Content slots: `[slot=context-menu]`

## Types

```ts
type AndesCalendarConstraint = string | AndesCalendarHours;

interface AndesCalendarEvent {
  readonly id: string;
  readonly title: string;
  readonly start: Date | string | number;
  /**
   * Exclusive end. Left out, a timed event lasts one slot and an all-day event one day. For an
   * all-day event the end is rounded up to a whole day.
   */
  readonly end?: Date | string | number | undefined;
  readonly allDay?: boolean | undefined;
  /** A palette hue (`teal`) or any CSS color. */
  readonly color?: string | undefined;
  /** The resource the event belongs to; with `resources`, it picks the column. */
  readonly resourceId?: string | undefined;
  /** A disabled event is shown but cannot be moved, resized or edited. */
  readonly disabled?: boolean | undefined;
  /**
   * `background` draws the event as a tinted band under the regular events (a holiday, a closed
   * range, an availability), `inverse-background` shades everything around it. Background events
   * are never moved, resized, focused or listed.
   */
  readonly display?: 'auto' | 'background' | 'inverse-background' | undefined;
  /**
   * Where the event may be moved or resized to: `'businessHours'`, the `id` of a background event
   * (it must stay inside it), or a range of hours.
   */
  readonly constraint?: AndesCalendarConstraint | undefined;
  /** `false` keeps this event from being moved, resized or edited, even in an editable calendar. */
  readonly editable?: boolean | undefined;
  /** `false` keeps this event from being moved (it may still be resized). */
  readonly startEditable?: boolean | undefined;
  /** `false` keeps this event from being resized (it may still be moved). */
  readonly durationEditable?: boolean | undefined;
  /** `false` keeps other events from being dropped over this one, and this one from being dropped over others. */
  readonly overlap?: boolean | undefined;
  /** Repeats the event. Expanded for the visible window only; never stored. */
  readonly recurrence?: AndesRecurrenceRule | undefined;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown | undefined;
}

interface AndesCalendarHours {
  /** `HH:MM`. */
  readonly from: string;
  /** `HH:MM`; `24:00` is the end of the day. */
  readonly to: string;
  readonly days?: readonly number[];
}

interface AndesCalendarOccurrence {
  /** `id@start`, unique and stable across renders. */
  readonly key: string;
  readonly event: AndesCalendarEvent;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  readonly color: string | null;
  readonly recurring: boolean;
  readonly disabled: boolean;
}

interface AndesCalendarResource {
  readonly id: string;
  readonly label: string;
  /** A palette hue (`teal`) or any CSS color: the resource's own events default to it. */
  readonly color?: string;
  readonly disabled?: boolean;
  /** Anything the application wants back in a template or an output. */
  readonly data?: unknown;
}

type AndesEventCalendarAllow = (
  info: AndesEventCalendarAllowInfo,
) => boolean;

interface AndesEventCalendarAllowInfo {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  /** What is being done. */
  readonly kind: 'move' | 'resize' | 'select' | 'drop';
  /** The event that is moved or resized, or the one a drop would create; `null` for a selection. */
  readonly event: AndesCalendarEvent | null;
}

interface AndesEventCalendarChange {
  /** The event as it should now be stored. */
  readonly event: AndesCalendarEvent;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly resourceId: string | null;
  readonly source: 'move' | 'resize' | 'editor';
  /** The event repeats: the change is to the whole series. */
  readonly recurring: boolean;
}

interface AndesEventCalendarClick {
  readonly event: AndesCalendarEvent;
  /** The occurrence that was activated: the dates of a repeating event's repeat. */
  readonly start: Date;
  readonly end: Date;
  readonly resource: AndesCalendarResource | null;
  readonly source: MouseEvent | KeyboardEvent;
}

type AndesEventCalendarContextItems = (
  target: AndesEventCalendarContextTarget,
) => readonly AndesDropdownMenuItemDef[] | null;

type AndesEventCalendarContextKind = 'event' | 'slot' | 'day' | 'more';

interface AndesEventCalendarContextTarget {
  readonly kind: AndesEventCalendarContextKind;
  /** The event, for `kind: 'event'` (not for the draft). */
  readonly event: AndesCalendarEvent | null;
  readonly occurrence: AndesCalendarOccurrence | null;
  /** The event is the draft in the making. */
  readonly draft: boolean;
  /** The day, slot or event start. */
  readonly start: Date;
  /** Exclusive. For a slot, an hour (a day when all-day) from `start`. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  readonly view: AndesEventCalendarView;
  /** The click or key that asked for it. */
  readonly source: MouseEvent | KeyboardEvent;
  readonly originalEvent: MouseEvent | KeyboardEvent;
  /** Viewport coordinates where the menu opens. */
  readonly x: number;
  readonly y: number;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

interface AndesEventCalendarCreate {
  readonly event: AndesCalendarEvent;
}

interface AndesEventCalendarDataLabels {
  /** Announced and shown while a feed loads. */
  readonly loading: string;
  /** The message of the error state of a feed. */
  readonly loadError: string;
  /** The button of the error state. */
  readonly retry: string;
  /** Announced when a move, resize, selection or drop is refused. */
  readonly notAllowed: string;
  /** Announced when an external event was dropped. */
  readonly dropped: (title: string, when: string) => string;
  /** Announced when an external event is picked up with the keyboard. */
  readonly pickedUp: (title: string) => string;
  /** Announced when a picked up event is put down without a drop. */
  readonly cancelledDrop: string;
  /** The accessible name of a background band that has a title: "Closed: Spring holiday". */
  readonly background: (title: string) => string;
}

interface AndesEventCalendarDateClick {
  /** The start of the slot clicked (week and day), or the day (month, year, all-day row). */
  readonly date: Date;
  /** The click was on a whole day (a day cell, the all-day row), not on a time slot. */
  readonly allDay: boolean;
  /** The resource of the column, when the view has resource columns. */
  readonly resourceId: string | null;
  readonly view: AndesEventCalendarView;
  readonly source: MouseEvent;
}

interface AndesEventCalendarDatesSet {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly view: AndesEventCalendarView;
  /** The title the toolbar shows for the range. */
  readonly title: string;
  /** The zone the grid is drawn in; `null` for the local one. */
  readonly timeZone: string | null;
}

interface AndesEventCalendarDayContext {
  readonly $implicit: Date;
  readonly today: boolean;
  readonly outside: boolean;
  readonly selected: boolean;
  readonly events: readonly AndesCalendarEvent[];
}

interface AndesEventCalendarDelete {
  readonly event: AndesCalendarEvent;
}

interface AndesEventCalendarDetailContext {
  readonly $implicit: AndesCalendarEvent;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly resource: AndesCalendarResource | null;
  readonly close: () => void;
}

interface AndesEventCalendarDraft {
  readonly id: string | null;
  readonly title: string;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly color: string | null;
  readonly resourceId: string | null;
  readonly recurrence: AndesRecurrenceRule | null;
}

interface AndesEventCalendarDrop {
  readonly external: AndesExternalEvent;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId: string | null;
  readonly source: 'pointer' | 'keyboard';
}

interface AndesEventCalendarEventContext {
  readonly $implicit: AndesCalendarEvent;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly resource: AndesCalendarResource | null;
  readonly view: AndesEventCalendarView;
  /** The text the default template shows for the time: "09:30 - 10:30", "All day". */
  readonly time: string;
  /**
   * The event is drawn in one line: a block under about 44px tall (30 minutes at the default hour
   * height), the lines of the month and the list, an all-day bar. The default template then shows
   * the title with an ellipsis and the time, small and grey, beside it; do the same.
   */
  readonly compact: boolean;
  /** The block is narrow (under 7rem): drop the time, keep the title. Always `false` in the lines of the month and the list. */
  readonly narrow: boolean;
  /** About how tall the block is, in pixels; `null` where the event is not a block of the hours. */
  readonly height: number | null;
}

type AndesEventCalendarFeed = (
  range: AndesEventCalendarRange,
  signal: AbortSignal,
) => readonly AndesCalendarEvent[] | Promise<readonly AndesCalendarEvent[]>;

interface AndesEventCalendarHover {
  readonly event: AndesCalendarEvent;
  readonly start: Date;
  readonly end: Date;
  readonly resource: AndesCalendarResource | null;
  readonly source: PointerEvent;
}

interface AndesEventCalendarLabels {
  readonly today: string;
  /** The primary button of the toolbar of an editable calendar. */
  readonly addEvent: string;
  /** The week-number chip: "W 12". */
  readonly weekNumber: (week: number) => string;
  /** The accessible name of the week-number chip: "Week 12". */
  readonly weekLabel: (week: number) => string;
  /** The button of the "+N more" popover that opens the day. */
  readonly openDay: string;
  readonly previous: AndesEventCalendarViewWords;
  readonly next: AndesEventCalendarViewWords;
  readonly views: AndesEventCalendarViewWords;
  /** The name of the few-days view in the switcher: "2-Day". */
  readonly dayCount: (count: number) => string;
  /** The words of the repeat control in the editor (see `AndesRecurrencePickerLabels`), written by the same `labels`. */
  readonly recurrence?: Partial<AndesRecurrencePickerLabels>;
  readonly viewSwitch: string;
  readonly toolbar: string;
  readonly allDay: string;
  /** The list's time column on the last day of an event that goes on past midnight: "until 2:00 AM". */
  readonly until: (time: string) => string;
  readonly moreEvents: (count: number) => string;
  readonly noEvents: string;
  readonly untitled: string;
  readonly resourceColumn: string;
  /** The accessible name of an event: title, when, and the resource. */
  readonly eventLabel: (
    title: string,
    when: string,
    resource: string | null,
    recurring: boolean,
  ) => string;
  readonly dayLabel: (date: string, count: number) => string;
  readonly slotLabel: (date: string) => string;
  readonly gridLabel: (view: string, title: string) => string;
  readonly repeats: string;
  readonly detail: string;
  readonly edit: string;
  readonly delete: string;
  readonly close: string;
  readonly newEvent: string;
  readonly editEvent: string;
  readonly save: string;
  readonly cancel: string;
  readonly fieldTitle: string;
  readonly fieldStart: string;
  readonly fieldEnd: string;
  readonly fieldAllDay: string;
  readonly fieldColor: string;
  readonly fieldResource: string;
  readonly fieldRepeat: string;
  readonly noResource: string;
  readonly noColor: string;
  readonly endBeforeStart: string;
  readonly titleRequired: string;
  /** Live announcements. */
  readonly moved: (title: string, when: string) => string;
  readonly resized: (title: string, when: string) => string;
  readonly selected: (when: string) => string;
  readonly moveHint: string;
  /** The link of the quick popover that opens the whole editor. */
  readonly moreOptions: string;
  /** Context menu: open the details of an event. */
  readonly openDetails: string;
  readonly duplicate: string;
  readonly copy: string;
  readonly paste: string;
  readonly changeColor: string;
  readonly viewDay: string;
  readonly viewWeek: string;
  readonly goToDay: string;
  readonly newEventHere: string;
  readonly newEventThisDay: string;
  readonly saveDraft: string;
  readonly discardDraft: string;
  /** The name of the context menu, spoken when it opens. */
  readonly contextMenuLabel: string;
  /** The names of the palette colors in the menu; the palette name itself for the ones left out. */
  readonly colorNames?: Readonly<Record<string, string>>;
  /** The accessible name of the draft block: "New event, Monday, March 9, 11:00 AM - 12:00 PM". */
  readonly draftLabel: (when: string, resource: string | null) => string;
}

interface AndesEventCalendarMore {
  readonly date: Date;
  readonly events: readonly AndesCalendarEvent[];
}

interface AndesEventCalendarNavLink {
  readonly date: Date;
  /** The view the link leads to. */
  readonly view: 'day' | 'week' | 'month';
}

type AndesEventCalendarOverlap = (
  still: AndesCalendarEvent,
  moving: AndesCalendarEvent | null,
) => boolean;

interface AndesEventCalendarRange {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly view: AndesEventCalendarView;
}

interface AndesEventCalendarReceive extends AndesEventCalendarDrop {
  readonly event: AndesCalendarEvent;
}

interface AndesEventCalendarSlotSelect {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  /** The resource of the column, when the view has resource columns. */
  readonly resourceId: string | null;
}

interface AndesEventCalendarToolbarContext {
  readonly $implicit: string;
  readonly title: string;
  readonly view: AndesEventCalendarView;
  readonly date: Date;
  readonly previous: () => void;
  readonly next: () => void;
  readonly today: () => void;
  /** Starts a new event, as the "Add event" button does (only when the calendar is `editable`). */
  readonly addEvent: () => void;
  readonly setView: (view: AndesEventCalendarView) => void;
}

type AndesEventCalendarView =
  'month' | 'week' | 'day' | 'days' | 'agenda' | 'year';

interface AndesEventCalendarWorkingHours {
  /** `HH:MM`. */
  readonly from: string;
  /** `HH:MM`. */
  readonly to: string;
  /** Weekdays (`0` Sunday) the hours apply to; every day when left out. */
  readonly days?: readonly number[];
}

type AndesEventCalendarYearLayout = 'grid' | 'stacked' | 'continuous';

type AndesEventCompare = (
  a: AndesCalendarOccurrence,
  b: AndesCalendarOccurrence,
) => number;

type AndesEventOrder = string | readonly string[] | AndesEventCompare;

interface AndesExternalEvent {
  readonly id?: string;
  readonly title: string;
  /** Minutes, or `HH:MM`. Left out, the calendar uses one hour (all-day drops take one day). */
  readonly duration?: number | string;
  /** Force an all-day event (`true`) or a timed one (`false`); left out, the place it lands decides. */
  readonly allDay?: boolean;
  /** A palette hue or any CSS color. */
  readonly color?: string;
  /** Lands in this resource; left out, the column it is dropped on decides. */
  readonly resourceId?: string;
  /** Where the event may be put, as `AndesCalendarEvent.constraint`. */
  readonly constraint?: AndesCalendarConstraint;
  /** `false` keeps it from being put over other events. */
  readonly overlap?: boolean;
  /** Anything the application wants back. */
  readonly data?: unknown;
}
```
