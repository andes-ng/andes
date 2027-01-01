import type { AndesRecurrencePickerLabels } from '../recurrence-picker';
import type { AndesRecurrenceRule } from '../recurrence-picker';
import type { AndesDropdownMenuItemDef } from '../dropdown-menu';
import type {
  AndesCalendarEvent,
  AndesCalendarOccurrence,
  AndesCalendarResource,
  AndesEventCalendarView,
} from './event-calendar-model';

/** Where a context menu was asked for. */
export type AndesEventCalendarContextKind = 'event' | 'slot' | 'day' | 'more';

/**
 * `contextMenu`: a right click, the menu key or Shift+F10 on something of the calendar. Call
 * `preventDefault()` in the handler to keep the default menu from opening (the application shows
 * its own); a menu projected in `slot="context-menu"` replaces the default one.
 */
export interface AndesEventCalendarContextTarget {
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

/** Builds the entries of the default menu for a target; `null` keeps the default entries, `[]` shows none. */
export type AndesEventCalendarContextItems = (
  target: AndesEventCalendarContextTarget,
) => readonly AndesDropdownMenuItemDef[] | null;

/** How an event reached an output: the pointer, the keyboard or the editor. */
export type AndesEventCalendarSource = 'pointer' | 'keyboard';

/** `eventClick`: an event was activated by a click, Enter or Space. */
export interface AndesEventCalendarClick {
  readonly event: AndesCalendarEvent;
  /** The occurrence that was activated: the dates of a repeating event's repeat. */
  readonly start: Date;
  readonly end: Date;
  readonly resource: AndesCalendarResource | null;
  readonly source: MouseEvent | KeyboardEvent;
}

/** `slotSelect`: an empty range was dragged, or confirmed from the keyboard. */
export interface AndesEventCalendarSlotSelect {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  /** The resource of the column, when the view has resource columns. */
  readonly resourceId: string | null;
}

/** `eventChange`: an event was moved, resized or edited. The calendar never changes `events`. */
export interface AndesEventCalendarChange {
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

/** `eventCreate`: the editor made a new event. */
export interface AndesEventCalendarCreate {
  readonly event: AndesCalendarEvent;
}

/** `eventDelete`: the editor or the detail asked to remove an event. */
export interface AndesEventCalendarDelete {
  readonly event: AndesCalendarEvent;
}

/** `moreClick`: "+N more" was activated on a day of the month grid. */
export interface AndesEventCalendarMore {
  readonly date: Date;
  readonly events: readonly AndesCalendarEvent[];
}

/** `dateClick`: an empty slot, all-day cell or day cell was clicked. */
export interface AndesEventCalendarDateClick {
  /** The start of the slot clicked (week and day), or the day (month, year, all-day row). */
  readonly date: Date;
  /** The click was on a whole day (a day cell, the all-day row), not on a time slot. */
  readonly allDay: boolean;
  /** The resource of the column, when the view has resource columns. */
  readonly resourceId: string | null;
  readonly view: AndesEventCalendarView;
  readonly source: MouseEvent;
}

/** `eventHover` and `eventLeave`: the pointer entered or left an event. */
export interface AndesEventCalendarHover {
  readonly event: AndesCalendarEvent;
  readonly start: Date;
  readonly end: Date;
  readonly resource: AndesCalendarResource | null;
  readonly source: PointerEvent;
}

/** `navLinkClick`: a day number, a day heading or a week chip was used to jump to that day or week. */
export interface AndesEventCalendarNavLink {
  readonly date: Date;
  /** The view the link leads to. */
  readonly view: 'day' | 'week' | 'month';
}

/** `visibleRangeChange`: the days the view shows changed, to load events lazily. */
export interface AndesEventCalendarRange {
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly view: AndesEventCalendarView;
}

/** Template context for `eventTemplate`, which draws the inside of an event. */
export interface AndesEventCalendarEventContext {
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

/** Template context for `dayTemplate`, drawn in a day cell of the month and year views. */
export interface AndesEventCalendarDayContext {
  readonly $implicit: Date;
  readonly today: boolean;
  readonly outside: boolean;
  readonly selected: boolean;
  readonly events: readonly AndesCalendarEvent[];
}

/** Template context for `toolbarTemplate`, which replaces the whole toolbar. */
export interface AndesEventCalendarToolbarContext {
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

/** Template context for `detailTemplate`, the body of the popover an event opens. */
export interface AndesEventCalendarDetailContext {
  readonly $implicit: AndesCalendarEvent;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly resource: AndesCalendarResource | null;
  readonly close: () => void;
}

/** The working hours of the week and day views: the rest of the day is shaded. */
export interface AndesEventCalendarWorkingHours {
  /** `HH:MM`. */
  readonly from: string;
  /** `HH:MM`. */
  readonly to: string;
  /** Weekdays (`0` Sunday) the hours apply to; every day when left out. */
  readonly days?: readonly number[];
}

/** How the year view lays its months out. */
export type AndesEventCalendarYearLayout = 'grid' | 'stacked' | 'continuous';

/** What the editor dialog edits. */
export interface AndesEventCalendarDraft {
  readonly id: string | null;
  readonly title: string;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly color: string | null;
  readonly resourceId: string | null;
  readonly recurrence: AndesRecurrenceRule | null;
}

/** A word for each view; `days` (the few-days view) may be left out, its default is used. */
export type AndesEventCalendarViewWords = Readonly<
  Record<Exclude<AndesEventCalendarView, 'days'>, string>
> & { readonly days?: string };

/** Every word the calendar writes. Replace any through `labels`. */
export interface AndesEventCalendarLabels {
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

const VIEW_NAMES: Readonly<Record<AndesEventCalendarView, string>> = {
  month: 'month',
  week: 'week',
  day: 'day',
  days: 'days',
  agenda: 'list',
  year: 'year',
};

function perView(build: (name: string) => string): AndesEventCalendarViewWords {
  return {
    month: build(VIEW_NAMES.month),
    week: build(VIEW_NAMES.week),
    day: build(VIEW_NAMES.day),
    days: build(VIEW_NAMES.days),
    agenda: build(VIEW_NAMES.agenda),
    year: build(VIEW_NAMES.year),
  };
}

/** The English wording. */
export const ANDES_EVENT_CALENDAR_LABELS: AndesEventCalendarLabels = {
  today: 'Today',
  addEvent: 'Add event',
  weekNumber: (week) => `W ${week}`,
  weekLabel: (week) => `Week ${week}`,
  openDay: 'Open day',
  previous: perView((name) => `Previous ${name === 'list' ? 'month' : name}`),
  next: perView((name) => `Next ${name === 'list' ? 'month' : name}`),
  views: {
    month: 'Month',
    week: 'Week',
    day: 'Day',
    agenda: 'List',
    year: 'Year',
  },
  dayCount: (count) => `${count}-Day`,
  viewSwitch: 'View',
  toolbar: 'Calendar navigation',
  allDay: 'All day',
  until: (time) => `until ${time}`,
  moreEvents: (count) => `+${count} more`,
  noEvents: 'No events',
  untitled: '(No title)',
  resourceColumn: 'Resource',
  eventLabel: (title, when, resource, recurring) =>
    [title, when, resource, recurring ? 'repeats' : null]
      .filter(Boolean)
      .join(', '),
  dayLabel: (date, count) =>
    count === 0
      ? date
      : `${date}, ${count} ${count === 1 ? 'event' : 'events'}`,
  slotLabel: (date) => date,
  gridLabel: (view, title) => `${title}, ${view} view`,
  repeats: 'Repeats',
  detail: 'Event details',
  edit: 'Edit',
  delete: 'Delete',
  close: 'Close',
  newEvent: 'New event',
  editEvent: 'Edit event',
  save: 'Save',
  cancel: 'Cancel',
  fieldTitle: 'Title',
  fieldStart: 'Starts',
  fieldEnd: 'Ends',
  fieldAllDay: 'All day',
  fieldColor: 'Color',
  fieldResource: 'Resource',
  fieldRepeat: 'Repeat',
  noResource: 'None',
  noColor: 'Default',
  endBeforeStart: 'The end is before the start.',
  titleRequired: 'Write a title.',
  moved: (title, when) => `${title} moved to ${when}`,
  resized: (title, when) => `${title} now ${when}`,
  selected: (when) => `Selected ${when}`,
  moveHint:
    'Press Alt with the arrow keys to move the event, Alt and Shift to change its length.',
  moreOptions: 'More options',
  openDetails: 'Open details',
  duplicate: 'Duplicate',
  copy: 'Copy',
  paste: 'Paste',
  changeColor: 'Change color',
  viewDay: 'View day',
  viewWeek: 'View week',
  goToDay: 'Go to this day',
  newEventHere: 'New event here',
  newEventThisDay: 'New event this day',
  saveDraft: 'Save',
  discardDraft: 'Discard',
  contextMenuLabel: 'Actions',
  draftLabel: (when, resource) =>
    ['New event', when, resource].filter(Boolean).join(', '),
};
