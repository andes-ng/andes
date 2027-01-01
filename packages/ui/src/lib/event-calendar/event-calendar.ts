import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendarDays,
  lucideCalendarPlus,
  lucideCalendarRange,
  lucideCheck,
  lucideChevronLeft,
  lucideChevronRight,
  lucideClipboardPaste,
  lucideCopy,
  lucideCopyPlus,
  lucideEllipsis,
  lucideEye,
  lucideList,
  lucidePalette,
  lucidePencil,
  lucidePlus,
  lucideRepeat,
  lucideTrash2,
  lucideX,
} from '@ng-icons/lucide';

import { AndesAlert } from '../alert';
import { AndesButton } from '../button';
import { AndesColorPicker } from '../color-picker';
import { AndesDropdownMenu } from '../dropdown-menu';
import type { AndesDropdownMenuItemDef } from '../dropdown-menu';
import type { AndesColorPreset } from '../color-picker';
import { AndesDatePicker } from '../date-picker';
import { AndesFormField } from '../form-field';
import { AndesInput } from '../input';
import { AndesSelect } from '../select';
import { AndesSwitch } from '../switch';
import {
  addDays,
  clampWeekday,
  coerceDateTime,
  isSameDay,
  startOfDay,
  startOfWeek,
  toDateKey,
  type AndesWeekday,
} from '../date-utils';
import {
  AndesDialog,
  AndesDialogContent,
  AndesDialogContentTemplate,
  AndesDialogHeader,
  AndesDialogTitle,
} from '../dialog';
import { resolvePaletteColor } from '../palette-color';
import { AndesPopover } from '../popover';
import { AndesPopoverContent } from '../popover';
import { AndesPopoverTitle } from '../popover';
import { AndesPopoverTrigger } from '../popover';
import {
  ANDES_RECURRENCE_EXPANDER,
  type AndesRecurrenceExpander,
} from '../recurrence-picker';
import { andesDescribeRecurrence } from '../recurrence-picker';
import { AndesSegmented } from '../segmented';
import { andesCleanHiddenDays, andesKeepColumns } from './event-calendar-days';
import {
  ANDES_EVENT_CALENDAR_DATA_LABELS,
  type AndesEventCalendarDataLabels,
} from './event-calendar-data-labels';
import { AndesEventCalendarEditor } from './event-calendar-editor';
import {
  AndesExternalEventDrag,
  type AndesEventCalendarDrop,
  type AndesEventCalendarReceive,
  type AndesExternalEvent,
} from './event-calendar-external';
import {
  andesBandsOnDay,
  andesConstraintOk,
  durationMinutes,
  isOffMinute,
  andesNormalizeHours,
  andesOverlapOk,
  type AndesEventCalendarAllow,
  type AndesEventCalendarAllowInfo,
  type AndesEventCalendarBand,
  type AndesEventCalendarDatesSet,
  type AndesEventCalendarOverlap,
} from './event-calendar-rules';
import {
  AndesEventFeedLoader,
  type AndesEventCalendarFeed,
} from './event-calendar-source';
import {
  andesFromZonedWall,
  andesNormalizeTimeZone,
  andesToZonedWall,
} from './event-calendar-zone';
import {
  addMinutes,
  atMinutes,
  andesDaysBetween,
  andesExpandOccurrences,
  andesGroupByDay,
  andesLayoutColumn,
  andesLayoutRow,
  lastDayOf,
  minutesOfDay,
  monthWeeks,
  movedEventTimes,
  parseSlotKey,
  andesRangeOfView,
  resolveEventTimes,
  shiftDays,
  slotKey,
  spansDays,
  andesStepView,
  andesTitleOfView,
  type AndesCalendarBlock,
  type AndesCalendarConstraint,
  type AndesCalendarEvent,
  type AndesCalendarOccurrence,
  type AndesCalendarResource,
  type AndesCalendarSegment,
  type AndesEventCalendarView,
} from './event-calendar-model';
import {
  andesEventComparator,
  andesOrderOccurrences,
  type AndesEventOrder,
} from './event-calendar-order';
import {
  colorFromPicker,
  PALETTE_SWATCHES,
  pickerColorOf,
} from './event-calendar-color';
import {
  DRAFT_EVENT_ID,
  draftEndShown,
  draftProblem,
  draftSetAllDay,
  draftSetEnd,
  draftSetStart,
  type AndesDraft,
} from './event-calendar-draft';
import { ANDES_PALETTE_COLORS } from '../palette';
import {
  contextEntries,
  type AndesContextAction,
} from './event-calendar-context';
import { andesBlockBox, andesStackBlocks } from './event-calendar-stack';
import {
  ANDES_EVENT_CALENDAR_LABELS,
  type AndesEventCalendarChange,
  type AndesEventCalendarClick,
  type AndesEventCalendarCreate,
  type AndesEventCalendarDateClick,
  type AndesEventCalendarHover,
  type AndesEventCalendarNavLink,
  type AndesEventCalendarDayContext,
  type AndesEventCalendarContextItems,
  type AndesEventCalendarContextKind,
  type AndesEventCalendarContextTarget,
  type AndesEventCalendarDelete,
  type AndesEventCalendarDetailContext,
  type AndesEventCalendarDraft,
  type AndesEventCalendarEventContext,
  type AndesEventCalendarLabels,
  type AndesEventCalendarMore,
  type AndesEventCalendarRange,
  type AndesEventCalendarSlotSelect,
  type AndesEventCalendarToolbarContext,
  type AndesEventCalendarWorkingHours,
  type AndesEventCalendarYearLayout,
} from './event-calendar-types';

/** The palette names offered by the menu's color entry. */
const ANDES_PALETTE_NAMES = ANDES_PALETTE_COLORS;

/** All the views, in the order the toolbar lists them. */
export const ANDES_EVENT_CALENDAR_VIEWS: readonly AndesEventCalendarView[] = [
  'month',
  'week',
  'day',
  'agenda',
  'year',
];

/** A column of the week and day views: a day, and the resource when there are resource columns. */
interface TimeColumn {
  readonly index: number;
  readonly key: string;
  readonly dayKey: string;
  readonly day: Date;
  readonly resource: AndesCalendarResource | null;
  readonly today: boolean;
  readonly weekend: boolean;
  readonly holiday: boolean;
  /** Outside `minDate` and `maxDate`. */
  readonly blocked: boolean;
  readonly label: string;
  /** "Mon": the weekday over the date number of the column head. */
  readonly weekday: string;
  readonly number: number;
  /** The first day of a resource's group of columns, after the first resource. */
  readonly groupStart: boolean;
}

interface SlotRow {
  readonly minutes: number;
  readonly name: string;
  /** The hour label, on the first slot of each hour. */
  readonly label: string | null;
  readonly cells: readonly SlotCell[];
}

interface SlotCell {
  readonly key: string;
  readonly column: number;
  readonly off: boolean;
  readonly label: string;
  readonly today: boolean;
  readonly weekend: boolean;
  readonly holiday: boolean;
  readonly blocked: boolean;
  readonly groupStart: boolean;
}

interface MonthDay {
  /** The month of the day is an odd one: the continuous year shades the months in turn. */
  readonly oddMonth: boolean;
  /** The short month name, on the first of a month (the continuous year labels it). */
  readonly monthLabel: string | null;
  readonly date: Date;
  readonly key: string;
  readonly number: number;
  readonly outside: boolean;
  readonly today: boolean;
  readonly weekend: boolean;
  readonly holiday: boolean;
  readonly blocked: boolean;
  /** The background events that touch the day. */
  readonly bands: readonly BandView[];
  readonly count: number;
  readonly label: string;
  readonly events: readonly AndesCalendarEvent[];
}

interface MonthWeek {
  readonly key: string;
  /** The number of the week, for the chip. */
  readonly week: number;
  readonly days: readonly MonthDay[];
  /** The visible segments by the column they start in. */
  readonly starting: readonly (readonly AndesCalendarSegment[])[];
  readonly hidden: readonly number[];
  readonly hiddenOccurrences: readonly (readonly AndesCalendarOccurrence[])[];
  readonly lanes: number;
}

interface YearMonth {
  readonly key: string;
  readonly name: string;
  readonly date: Date;
  readonly weeks: readonly (readonly MonthDay[])[];
}

interface AgendaGroup {
  readonly key: string;
  readonly date: Date;
  readonly label: string;
  readonly number: number;
  /** "Mar, Wed": the month and weekday next to the date number. */
  readonly short: string;
  readonly today: boolean;
  /** One row per event of the day, with the time that belongs to this day. */
  readonly items: readonly AgendaRow[];
}

interface AgendaRow {
  readonly occurrence: AndesCalendarOccurrence;
  /** "9:00 AM - 10:00 AM", "10:00 PM", "All day", "until 2:00 AM": never a date. */
  readonly time: string;
}

/** What a pointer drag is doing. */
type DragMode = 'select' | 'move' | 'resize-start' | 'resize-end';

interface DragState {
  readonly mode: DragMode;
  readonly pointerId: number;
  /** The occurrence being moved or resized. */
  readonly occurrence: AndesCalendarOccurrence | null;
  /** Where the drag began: a day or slot start. */
  readonly anchor: Date;
  readonly column: number;
  readonly allDay: boolean;
  /** Minutes (time grid) or days (month) between the grab point and the event's start. */
  readonly grab: number;
  /** The pointer has left the place it went down: from now on the cells under it are read. */
  readonly active: boolean;
  readonly originX: number;
  readonly originY: number;
  readonly moved: boolean;
  readonly start: Date;
  readonly end: Date;
  readonly resourceId: string | null;
  /** The range it would land on is refused by a rule: the drag shows it and drops nothing. */
  readonly forbidden?: boolean;
}

interface Selection {
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly column: number;
}

/** A background band as drawn: the share of the column it covers, and what it says. */
interface BandView {
  readonly key: string;
  readonly top: number;
  readonly height: number;
  readonly label: string | null;
  readonly color: string | null;
  readonly inverse: boolean;
}

/** A "+N" tab: the events that overlap too many others to be drawn, over the hours they cover. */
interface MoreTab {
  readonly key: string;
  readonly startMinutes: number;
  readonly endMinutes: number;
  readonly items: readonly AndesCalendarOccurrence[];
}

/** A block with the levels it covers: wider than its own level where the levels to its right are free. */
interface PlacedBlock extends AndesCalendarBlock {
  readonly span: number;
  /** An event that overlaps it sits in a later level, on top of it. */
  readonly forward: boolean;
}

interface ColumnLayout {
  readonly visible: readonly PlacedBlock[];
  readonly tabs: readonly MoreTab[];
}

/** Events that may overlap side by side in a column before the rest go behind a "+N" tab. */
const MAX_STACK = 3;

/** The height, in pixels, under which a block is one line (2.75rem: the container query of the default layout). */
const COMPACT_HEIGHT = 44;

/** The width, in pixels, under which a block drops its time (7rem). */
const NARROW_WIDTH = 112;

/** The narrowest an event may be drawn beside another, in pixels. */
const MIN_BLOCK_WIDTH = 88;

/** The narrowest a block may be when that is the only way to keep two side by side (a phone). */
const MIN_PAIR_WIDTH = 72;

interface MoreState {
  readonly date: Date;
  readonly label: string;
  readonly items: readonly AndesCalendarOccurrence[];
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface DetailState {
  readonly occurrence: AndesCalendarOccurrence;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface EditorState {
  readonly draft: AndesEventCalendarDraft;
  readonly original: AndesCalendarOccurrence | null;
}

const TOUCH_HOLD_MS = 350;
const TOUCH_SLOP = 10;
/** A mouse or pen drag starts after the pointer has moved this far, in pixels. */
const DRAG_SLOP = 5;
/** The edge of the grid, in pixels, where a drag starts to scroll it; and the fastest it goes, per second. */
const SCROLL_EDGE = 48;
const SCROLL_SPEED = 600;

let nextId = 0;
let nextEventId = 0;

/** The weekdays a locale rests on, `0` Sunday; Saturday and Sunday where the runtime cannot say. */
function localeWeekend(locale: string | undefined): readonly number[] {
  try {
    const info = new Intl.Locale(
      locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
    ) as unknown as {
      getWeekInfo?: () => { weekend: number[] };
      weekInfo?: { weekend: number[] };
    };
    const weekend = (info.getWeekInfo?.() ?? info.weekInfo)?.weekend;
    return weekend?.length ? weekend.map((day) => day % 7) : [0, 6];
  } catch {
    return [0, 6];
  }
}

function localeFirstDay(locale: string | undefined): AndesWeekday {
  try {
    const info = new Intl.Locale(
      locale ?? new Intl.DateTimeFormat().resolvedOptions().locale,
    ) as unknown as {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const first = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    return clampWeekday(typeof first === 'number' ? first % 7 : 1);
  } catch {
    return 1;
  }
}

/** The ISO 8601 number of the week that holds `date`, read from the week's Thursday. */
function isoWeek(date: Date): number {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() + 3 - ((day.getDay() + 6) % 7));
  const first = new Date(day.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((day.getTime() - first.getTime()) / 86_400_000 -
        3 +
        ((first.getDay() + 6) % 7)) /
        7,
    )
  );
}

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

function minutesOf(time: string): number | null {
  const parts = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  return parts ? Number(parts[1]) * 60 + Number(parts[2]) : null;
}

/**
 * A calendar of events in five views: a month grid, a week and a day with hours, a list and a
 * year. With `resources` the week and day views get one column per resource.
 *
 * The calendar is controlled: it never changes `events`. When the user drags a range, moves or
 * resizes an event, or saves the editor, an output says what changed and the application stores
 * it. `editable` turns on all of that: drag over empty days or slots to create (`slotSelect`,
 * then the editor), drag an event to move it, drag its edge to resize it. Without `editable`
 * the calendar only shows and navigates.
 *
 * ## Toolbar
 *
 * The toolbar reads left to right: a primary "Add event" button (only on an `editable` calendar,
 * `showAddEvent`), Today, the previous and next arrows, the title as the range of dates, and a
 * segmented control for the views. `showWeekNumbers` draws the week-number chip over the hours of
 * the week and day views and beside each row of the stacked and continuous years.
 *
 * ## Years and "+N more"
 *
 * `yearLayout` sets the year view: `grid` (twelve small months), `stacked` (twelve full months one
 * above the other) or `continuous` (the weeks of the year in one scrolling grid). In the month grid
 * `moreLink` decides what "+N more" opens: a popover that lists the day (the default) or the day
 * view. `moreClick` fires either way.
 *
 * ## Keyboard
 *
 * Every view is a `role="grid"` with one tab stop and arrow-key movement: the arrows move by day
 * (or slot and column), Home and End go to the start and end of the row, PageUp and PageDown to
 * the previous and next period; Shift with an arrow extends a selection, Enter confirms it
 * (`slotSelect` and the editor) and Escape cancels it. On an event, Enter opens its details and
 * Alt with the arrows moves it, Alt and Shift resize it, Delete asks to remove it. Arrows follow
 * the reading direction, so Left and Right swap in right-to-left layouts.
 *
 * ## Dates
 *
 * Every date is a local date; days are compared by their local year, month and day, never by 24
 * hours, so a daylight-saving change cannot move an event. Names and formats go through `Intl`
 * in `locale`. `date` is two-way and shared with `andes-calendar`: bind the same field to both and
 * choosing a day in the small calendar moves this one.
 */
@Component({
  selector: 'andes-event-calendar',
  imports: [
    NgIcon,
    NgTemplateOutlet,
    AndesButton,
    AndesSegmented,
    AndesPopover,
    AndesPopoverTrigger,
    AndesPopoverContent,
    AndesPopoverTitle,
    AndesDialog,
    AndesDialogContent,
    AndesDialogContentTemplate,
    AndesDialogHeader,
    AndesDialogTitle,
    AndesEventCalendarEditor,
    AndesAlert,
    AndesColorPicker,
    AndesDatePicker,
    AndesDropdownMenu,
    AndesFormField,
    AndesInput,
    AndesSelect,
    AndesSwitch,
  ],
  viewProviders: [
    provideIcons({
      lucideCalendarDays,
      lucideCalendarPlus,
      lucideCalendarRange,
      lucideCheck,
      lucideChevronLeft,
      lucideChevronRight,
      lucideClipboardPaste,
      lucideCopy,
      lucideCopyPlus,
      lucideEllipsis,
      lucideEye,
      lucideList,
      lucidePalette,
      lucidePencil,
      lucidePlus,
      lucideRepeat,
      lucideTrash2,
      lucideX,
    }),
  ],
  templateUrl: './event-calendar.html',
  styleUrls: [
    '../palette/palette.css',
    './event-calendar.css',
    './event-calendar-data.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'event-calendar',
    '[attr.data-view]': 'view()',
    '[attr.data-editable]': 'editable() ? "" : null',
    '[attr.data-dragging]': 'drag()?.active ? drag()?.mode : null',
    '[attr.data-resources]': 'hasResources() ? "" : null',
    '[attr.data-forbidden]': 'drag()?.forbidden ? "" : null',
    '[attr.data-loading]': 'loadState() === "loading" ? "" : null',
    '[attr.aria-busy]': 'loadState() === "loading" ? "true" : null',
    '[attr.data-printing]': 'printing() ? "" : null',
    '[attr.data-drop-armed]': 'droppable() && dropper.armed() ? "" : null',
    '(dragover)': 'onExternalOver($event)',
    '(dragleave)': 'onExternalLeave($event)',
    '(drop)': 'onExternalDrop($event)',
    '(window:beforeprint)': 'onBeforePrint()',
    '(window:afterprint)': 'onAfterPrint()',
    '(document:pointerup)': 'onPointerUp($event)',
    '(document:pointerdown)': 'notePointerDown($event)',
    '(document:pointercancel)': 'cancelDrag()',
    '(document:keydown.escape)': 'onEscape()',
    '[style.--andes-event-calendar-column-min-width]': 'columnMinWidthValue()',
  },
})
export class AndesEventCalendar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewRoot = viewChild<ElementRef<HTMLElement>>('viewRoot');

  /** The events. The calendar never changes them: it reports changes and the application stores them. */
  readonly events = input<
    readonly AndesCalendarEvent[] | AndesEventCalendarFeed
  >([]);

  /** With resources the week and day views get one column per resource. */
  readonly resources = input<readonly AndesCalendarResource[]>([]);

  /** The view shown. Two-way. */
  readonly view = model<AndesEventCalendarView>('month');

  /**
   * The day shown, or inside the period shown, and the day the keyboard is on. Two-way and the
   * same contract as `andes-calendar`'s `date`: bind one field to both.
   */
  readonly date = model<Date | null>(startOfDay(new Date()));

  /**
   * How many days the `days` view shows, from the date shown (the "2-Day" view): 1 to 7. With
   * `resources` the toolbar offers the view next to Day and Week; without them it is offered only
   * when `views` lists it.
   */
  readonly dayCount = input(2, {
    transform: (value: unknown) =>
      Math.min(7, Math.max(1, Math.trunc(numberAttribute(value, 2)))),
  });

  /** Which views the toolbar offers. */
  readonly views = input<readonly AndesEventCalendarView[]>(
    ANDES_EVENT_CALENDAR_VIEWS,
  );

  /** Shows the toolbar (title, navigation and view switch). `toolbarTemplate` replaces it. */
  readonly showToolbar = input(true, { transform: booleanAttribute });

  /**
   * Shows the primary "Add event" button in the toolbar of an `editable` calendar. It opens the
   * editor on the next free hour of the day shown (or reports `slotSelect` with `editor="none"`).
   */
  readonly showAddEvent = input(true, { transform: booleanAttribute });

  /** Shows the week-number chip: over the hours of the week and day views, and in the stacked and continuous years. */
  readonly showWeekNumbers = input(true, { transform: booleanAttribute });

  /** What "+N more" opens in the month grid: a popover with the events of the day, or the day view. */
  readonly moreLink = input<'popover' | 'day'>('popover');

  /** How the year view lays out its months: small grids, full months stacked, or one continuous grid. */
  readonly yearLayout = input<AndesEventCalendarYearLayout>('grid');

  /** What "today" is. The clock when left out; fix it for a story or a test. */
  readonly today = input<Date | null, unknown>(null, { transform: toDate });

  /** The BCP 47 locale of every name and format. The runtime's when left out. */
  readonly locale = input<string | undefined>(undefined);

  /** The first day of the week, `0` Sunday. The locale's when left out. */
  readonly weekStart = input<AndesWeekday | undefined, unknown>(undefined, {
    transform: (value: unknown) => {
      const day = numberAttribute(value, Number.NaN);
      return day >= 0 && day <= 6
        ? (Math.trunc(day) as AndesWeekday)
        : undefined;
    },
  });

  /** The days painted as weekend, `0` Sunday. The locale's when left out. */
  readonly weekend = input<readonly number[] | undefined>(undefined);

  /** Days painted as holidays: dates, `YYYY-MM-DD` strings, or a predicate. */
  readonly holidays = input<
    readonly (Date | string)[] | ((date: Date) => boolean)
  >([]);

  /** The working hours of the week and day views; the rest of the day is shaded. */
  readonly workingHours = input<AndesEventCalendarWorkingHours | null>(null);

  /** The hours the week and day views show, `[from, to]`, e.g. `[7, 20]`. */
  readonly hourRange = input<readonly [number, number]>([0, 24]);

  /** Minutes a row of the week and day views stands for: 15, 30 or 60. */
  readonly slotMinutes = input(30, { transform: numberAttribute });

  /** Events a day of the month grid shows before "+N more". */
  readonly maxEventsPerDay = input(3, { transform: numberAttribute });

  /**
   * Events that may overlap side by side in a column of the hours before the rest go behind a
   * "+N" tab that opens their list. The room is also limited to what stays legible (72px each).
   * `0` shows every one.
   */
  readonly eventMaxStack = input(MAX_STACK, { transform: numberAttribute });

  /**
   * The time the week and day views scroll to when they are first drawn, `HH:MM` (the start of
   * the working hours, or 08:00, when left out). Setting it again scrolls there again. Afterwards
   * the time at the top is kept while moving between periods and views.
   */
  readonly scrollTime = input<string | null>(null);

  /**
   * The narrowest a day column of the week and day views gets, a number of pixels or a CSS length
   * (`'6rem'`); narrower than that the hours scroll sideways, under sticky headings. Left out,
   * it is 7.5rem with resources and, in a calendar narrower than 40rem (a phone), 5rem, so a
   * block never shrinks to a sliver.
   */
  readonly columnMinWidth = input<number | string | null>(null);

  /**
   * The minutes a dragged or resized event snaps to in the week and day views; `slotMinutes` when
   * left out. A smaller step than the row (`15` in 30-minute rows) is read from where the pointer
   * is inside the row.
   */
  readonly snapMinutes = input<number | null, unknown>(null, {
    transform: (value: unknown) => {
      const minutes = numberAttribute(value, Number.NaN);
      return minutes >= 1 && minutes <= 120 ? Math.trunc(minutes) : null;
    },
  });

  /**
   * Weekdays (`0` Sunday) the month, week and few-days views leave out, with their columns, e.g.
   * `[0, 6]` for a working week. The day view still shows a hidden day when it is the one chosen.
   */
  readonly hiddenDays = input<readonly number[]>([]);

  /**
   * How events are ordered within a day or a slot: a list of fields (`['start', '-duration',
   * 'title']`, `-` for descending; `start`, `end`, `duration`, `allDay`, `title`, `id` or any
   * key of the event) or a compare function over two occurrences.
   */
  readonly eventOrder = input<AndesEventOrder | null>(null);

  /**
   * Makes the day numbers, the day headings and the week-number chips links that jump to that day
   * or week (`navLinkClick`). Turn it off for a calendar that only shows.
   */
  readonly navLinks = input(true, { transform: booleanAttribute });

  /**
   * Allows the user to create (drag over empty days or slots), move (drag an event) and resize
   * (drag its edge) events. The calendar reports each change; it does not apply it.
   */
  readonly editable = input(false, { transform: booleanAttribute });

  /** What an editable calendar opens after a range is chosen or an event edited: the dialog, or nothing. */
  readonly editor = input<'dialog' | 'none'>('dialog');

  /**
   * What choosing an empty range makes (drag over empty slots or days, double-click one, Enter on
   * one, or the "Add event" button) in an editable calendar with `editor="dialog"`:
   *
   * - `draft` (the default): a DRAFT, an event in the making that stays in the grid as a block with
   *   a solid outline, which can be moved, resized and edited like any event, and a quick popover
   *   anchored to it (title, dates and hours, all day, color, resource, Save, Cancel and "More
   *   options", which opens the whole editor). While the pointer drags, the same block is the live
   *   preview of the range (red when the place is refused). One draft at a time; Escape or a click
   *   outside discards it. Saving emits `eventCreate`, as the editor does.
   * - `dialog`: nothing stays in the grid; the editor dialog opens when the range is chosen.
   *
   * `slotSelect` fires in both.
   */
  readonly createMode = input<'draft' | 'dialog'>('draft');

  /** What clicking an event opens: its details in a popover, or nothing (`eventClick` still fires). */
  readonly detail = input<'popover' | 'none'>('popover');

  /** Expands repeating events. The recurrence picker's own engine when left out. */
  readonly recurrenceExpander = input<AndesRecurrenceExpander | null>(null);

  /**
   * Draws the inside of an event. It gets the event, its dates, resource, view and `time`, and how
   * much room it has: `compact` (one line, about 44px or less: title with an ellipsis and the time
   * small beside it), `narrow` (under 7rem: no time) and `height` in pixels. Its content sits in a
   * box that never grows past the event, aligned at the start and clipped at the end, so what does
   * not fit is cut off at the end. In a block too short for a normal line (a quarter hour) the box
   * takes a smaller font size and line height that fit: let the text inherit them (no line height,
   * block padding or larger size of your own there) and it is never cut in half.
   */
  readonly eventTemplate =
    input<TemplateRef<AndesEventCalendarEventContext> | null>(null);

  /** Draws extra content in a day cell of the month and year views. */
  readonly dayTemplate =
    input<TemplateRef<AndesEventCalendarDayContext> | null>(null);

  /** Replaces the whole toolbar. */
  readonly toolbarTemplate =
    input<TemplateRef<AndesEventCalendarToolbarContext> | null>(null);

  /** The body of the popover an event opens. */
  readonly detailTemplate =
    input<TemplateRef<AndesEventCalendarDetailContext> | null>(null);

  /** Replaces any of the words the calendar writes. */
  readonly labels = input<
    Partial<AndesEventCalendarLabels & AndesEventCalendarDataLabels>
  >({});

  /** The name of the grid, spoken on entering it. The period title when left out. */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaLabelledby = input<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });

  /** An event was activated. */
  readonly eventClick = output<AndesEventCalendarClick>();
  /** An empty range was chosen (dragged, or confirmed with the keyboard). */
  readonly slotSelect = output<AndesEventCalendarSlotSelect>();
  /** An event was moved, resized or edited. */
  readonly eventChange = output<AndesEventCalendarChange>();
  /** The editor made a new event. */
  readonly eventCreate = output<AndesEventCalendarCreate>();
  /** The draft changed: a range was chosen, the draft was moved, resized or edited; `null` when it is gone. */
  readonly draftChange = output<AndesEventCalendarDraft | null>();
  /** The user discarded the draft (Escape, a click outside, Cancel). Not emitted when it is saved. */
  readonly draftDiscard = output<void>();
  /** The editor, the details or the Delete key asked to remove an event. */
  readonly eventDelete = output<AndesEventCalendarDelete>();
  /** "+N more" was activated. */
  readonly moreClick = output<AndesEventCalendarMore>();
  /** The days the view shows changed. */
  readonly visibleRangeChange = output<AndesEventCalendarRange>();
  /** An empty slot, all-day cell or day cell was clicked. */
  readonly dateClick = output<AndesEventCalendarDateClick>();
  /** The pointer entered an event. */
  readonly eventHover = output<AndesEventCalendarHover>();
  /** The pointer left an event. */
  readonly eventLeave = output<AndesEventCalendarHover>();
  /** A day number, a day heading or a week chip was used to jump to that day or week. */
  readonly navLinkClick = output<AndesEventCalendarNavLink>();

  // --- Data, rules and integration ---------------------------------------------------------------
  // Event sources, valid range, constraints, business hours, background events, external drops,
  // the display time zone and print. The pure rules live in `event-calendar-rules.ts`,
  // `event-calendar-source.ts` and `event-calendar-zone.ts`.

  /** Events of the visible range from a function, when `events` is not itself one. */
  readonly eventSource = input<AndesEventCalendarFeed | null>(null);
  /** The first day that can be shown or chosen; earlier days are dimmed and the arrows stop. */
  readonly minDate = input<Date | null, unknown>(null, { transform: toDate });
  /** The last day that can be shown or chosen. */
  readonly maxDate = input<Date | null, unknown>(null, { transform: toDate });
  /**
   * Business hours: one range, or several (different hours per weekday, a lunch gap, weekend off).
   * The rest of the time is shaded; an event or selection with the constraint `'businessHours'`
   * must stay inside them. Wins over `workingHours`.
   */
  readonly businessHours = input<
    | AndesEventCalendarWorkingHours
    | readonly AndesEventCalendarWorkingHours[]
    | null
  >(null);
  /** May an event be moved or resized to this range? Called for every target the drag crosses. */
  readonly eventAllow = input<AndesEventCalendarAllow | null>(null);
  /** May this range be selected (and so create an event)? */
  readonly selectAllow = input<AndesEventCalendarAllow | null>(null);
  /** `false`, or a function of (the event that stays, the one that moves), forbids dropping events over others. */
  readonly eventOverlap = input<boolean | AndesEventCalendarOverlap>(true);
  /** `false` forbids selecting a range that holds an event. */
  readonly selectOverlap = input<boolean | AndesEventCalendarOverlap>(true);
  /** The constraint of every event that has none of its own: `'businessHours'`, a background event id, or hours. */
  readonly eventConstraint = input<AndesCalendarConstraint | null>(null);
  /** The constraint of a selection. */
  readonly selectConstraint = input<AndesCalendarConstraint | null>(null);
  /** The IANA time zone the grid is drawn in (`'America/Lima'`), or `'local'`. Events stay instants. */
  readonly timeZone = input<string | null | undefined>(undefined);
  /** Accepts elements marked with `andesEventDraggable`. */
  readonly droppable = input(false, { transform: booleanAttribute });

  /** A feed started (`true`) or finished (`false`) loading. */
  readonly loading = output<boolean>();
  /** A feed failed; the events already shown stay. */
  readonly loadError = output<unknown>();
  /** The days the view shows changed (also on the first draw). */
  readonly datesSet = output<AndesEventCalendarDatesSet>();
  /** An external element was dropped (or put down with the keyboard) on the calendar. */
  readonly externalDrop = output<AndesEventCalendarDrop>();
  /** The event an external drop makes; store it to keep it. */
  readonly eventReceive = output<AndesEventCalendarReceive>();

  protected readonly dropper = inject(AndesExternalEventDrag);
  private readonly appRef = inject(ApplicationRef);
  protected readonly printing = signal(false);

  protected readonly zone = computed(() =>
    andesNormalizeTimeZone(this.timeZone()),
  );

  private readonly originals = new WeakMap<object, AndesCalendarEvent>();

  /** An event, as the application gave it (the zone copy the grid draws is never given out). */
  private outEvent(event: AndesCalendarEvent): AndesCalendarEvent {
    return this.originals.get(event) ?? event;
  }

  /** A date of the grid, as the instant it stands for. */
  private outDate(date: Date, allDay = false): Date {
    return allDay ? date : andesFromZonedWall(date, this.zone());
  }

  private zonedCopy(
    event: AndesCalendarEvent,
    zone: string,
  ): AndesCalendarEvent {
    const dateOnly = (value: unknown) =>
      typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
    const start = coerceDateTime(event.start);
    if (!start || event.allDay || dateOnly(event.start)) {
      return event;
    }
    const end = event.end === undefined ? null : coerceDateTime(event.end);
    const copy: AndesCalendarEvent = {
      ...event,
      start: andesToZonedWall(start, zone),
      ...(end ? { end: andesToZonedWall(end, zone) } : {}),
    };
    this.originals.set(copy, event);
    return copy;
  }

  private readonly feed = computed<AndesEventCalendarFeed | null>(() => {
    const events = this.events();
    return typeof events === 'function' ? events : this.eventSource();
  });
  private readonly fetched = signal<readonly AndesCalendarEvent[]>([]);

  /** Every event, in the zone the grid is drawn in. */
  private readonly allEvents = computed<readonly AndesCalendarEvent[]>(() => {
    const given = this.events();
    const list = [
      ...(typeof given === 'function' ? [] : given),
      ...this.fetched(),
    ];
    const zone = this.zone();
    return zone === null ? list : list.map((e) => this.zonedCopy(e, zone));
  });

  private static isBackground(event: AndesCalendarEvent): boolean {
    return (
      event.display === 'background' || event.display === 'inverse-background'
    );
  }

  /** The events that are drawn as events. */
  private readonly regularEvents = computed(() =>
    this.allEvents().filter((event) => !AndesEventCalendar.isBackground(event)),
  );

  /** The occurrences of the background events in the window. */
  protected readonly backgrounds = computed<readonly AndesCalendarOccurrence[]>(
    () => {
      const events = this.allEvents().filter((event) =>
        AndesEventCalendar.isBackground(event),
      );
      if (!events.length) {
        return [];
      }
      const { from, to } = this.range();
      const options = {
        expander: this.recurrenceExpander() ?? ANDES_RECURRENCE_EXPANDER,
        slotMinutes: this.slotMinutes(),
      };
      const found = andesExpandOccurrences(events, from, to, options);
      // An inverse band shades what is outside its event: also when the event is out of sight.
      const seen = new Set(found.map((occurrence) => occurrence.event.id));
      for (const event of events) {
        const times = resolveEventTimes(event, this.step());
        if (
          event.display === 'inverse-background' &&
          times &&
          !seen.has(event.id)
        ) {
          found.push({
            key: `${event.id}@${times.start.getTime()}`,
            event,
            start: times.start,
            end: times.end,
            allDay: times.allDay,
            resourceId: event.resourceId ?? null,
            color: event.color ?? null,
            recurring: false,
            disabled: true,
          });
        }
      }
      return found;
    },
  );

  private readonly businessRanges = computed(() =>
    andesNormalizeHours(this.businessHours() ?? this.workingHours()),
  );

  private bandView(
    band: AndesEventCalendarBand,
    span: number,
    from: number,
  ): BandView {
    const color = band.event.color ?? null;
    return {
      key: band.key,
      top: ((Math.max(band.startMinutes, from) - from) / span) * 100,
      height:
        ((Math.min(band.endMinutes, from + span) -
          Math.max(band.startMinutes, from)) /
          span) *
        100,
      label: band.event.title || null,
      color: color ? (resolvePaletteColor(color) ?? color) : null,
      inverse: band.inverse,
    };
  }

  /** The bands of each column of the hours. */
  protected readonly columnBands = computed<readonly (readonly BandView[])[]>(
    () => {
      const backgrounds = this.backgrounds();
      const from = this.fromMinutes();
      const span = this.toMinutes() - from;
      return this.columns().map((column) =>
        backgrounds.length
          ? andesBandsOnDay(
              backgrounds,
              column.day,
              column.resource?.id ?? null,
            )
              .filter(
                (band) =>
                  band.endMinutes > from && band.startMinutes < from + span,
              )
              .map((band) => this.bandView(band, span, from))
          : [],
      );
    },
  );

  /** The bands of a day, for the month and year cells. */
  private bandsOfDay(day: Date): readonly BandView[] {
    const backgrounds = this.backgrounds();
    return backgrounds.length
      ? andesBandsOnDay(backgrounds, day, null).map((band) =>
          this.bandView(band, 24 * 60, 0),
        )
      : [];
  }

  // Valid range

  private readonly lowest = computed(() => {
    const min = this.minDate();
    return min ? startOfDay(min) : null;
  });
  private readonly highest = computed(() => {
    const max = this.maxDate();
    return max ? startOfDay(max) : null;
  });

  /** Whether the day of `date` is before `minDate` or after `maxDate`. */
  protected outOfRange(date: Date): boolean {
    const min = this.lowest();
    const max = this.highest();
    const day = startOfDay(date).getTime();
    return (
      (min !== null && day < min.getTime()) ||
      (max !== null && day > max.getTime())
    );
  }

  private clampDay(date: Date): Date {
    const min = this.lowest();
    const max = this.highest();
    if (min && startOfDay(date).getTime() < min.getTime()) {
      return min;
    }
    if (max && startOfDay(date).getTime() > max.getTime()) {
      return max;
    }
    return date;
  }

  /** Whether the previous period still shows a day inside the range. */
  protected readonly canPrevious = computed(() => {
    const min = this.lowest();
    if (!min) {
      return true;
    }
    const previous = andesStepView(
      this.view(),
      this.current(),
      -1,
      this.dayCount(),
    );
    return (
      andesRangeOfView(
        this.view(),
        previous,
        this.firstDay(),
        this.dayCount(),
      ).to.getTime() > min.getTime()
    );
  });

  protected readonly canNext = computed(() => {
    const max = this.highest();
    if (!max) {
      return true;
    }
    const next = andesStepView(this.view(), this.current(), 1, this.dayCount());
    return (
      andesRangeOfView(
        this.view(),
        next,
        this.firstDay(),
        this.dayCount(),
      ).from.getTime() <= max.getTime()
    );
  });

  protected readonly canToday = computed(
    () => !this.outOfRange(this.todayDay()),
  );

  // Constraints

  private targetAllowed(
    kind: AndesEventCalendarAllowInfo['kind'],
    event: AndesCalendarEvent | null,
    start: Date,
    end: Date,
    resourceId: string | null,
    allDay: boolean,
  ): boolean {
    if (
      this.outOfRange(start) ||
      this.outOfRange(new Date(Math.max(start.getTime(), end.getTime() - 1)))
    ) {
      return false;
    }
    const constraint =
      kind === 'select'
        ? this.selectConstraint()
        : (event?.constraint ?? this.eventConstraint());
    if (
      !andesConstraintOk(
        constraint,
        { business: this.businessRanges(), backgrounds: this.backgrounds() },
        start,
        end,
        allDay,
        resourceId,
      )
    ) {
      return false;
    }
    if (
      !andesOverlapOk(
        this.baseOccurrences(),
        start,
        end,
        resourceId,
        event,
        kind === 'select' ? this.selectOverlap() : this.eventOverlap(),
      )
    ) {
      return false;
    }
    const allow = kind === 'select' ? this.selectAllow() : this.eventAllow();
    return (
      !allow ||
      allow({
        start: this.outDate(start, allDay),
        end: this.outDate(end, allDay),
        allDay,
        resourceId,
        kind,
        event: event ? this.outEvent(event) : null,
      })
    );
  }

  /** The drag with `forbidden` set when the place it is over is refused. */
  private guard(drag: DragState): DragState {
    if (!drag.moved) {
      return drag.forbidden ? { ...drag, forbidden: false } : drag;
    }
    const allowed = this.targetAllowed(
      drag.mode === 'select'
        ? 'select'
        : drag.mode === 'move'
          ? 'move'
          : 'resize',
      drag.occurrence?.event ?? null,
      drag.start,
      drag.end,
      drag.resourceId,
      drag.occurrence?.allDay ?? drag.allDay,
    );
    return drag.forbidden === !allowed
      ? drag
      : { ...drag, forbidden: !allowed };
  }

  /** `data-lock` of an event: what its own settings keep a user from doing. */
  protected lockOf(occurrence: AndesCalendarOccurrence): string | null {
    const event = occurrence.event;
    const locks = [
      ...(event.editable === false || event.startEditable === false
        ? ['move']
        : []),
      ...(event.editable === false || event.durationEditable === false
        ? ['resize']
        : []),
    ];
    return locks.length ? locks.join(' ') : null;
  }

  // Event source

  protected readonly loadState = signal<'idle' | 'loading' | 'error'>('idle');
  private feedKey = '';
  private lastFeed: AndesEventCalendarFeed | null = null;
  private readonly loader = new AndesEventFeedLoader({
    start: () => this.setLoad('loading'),
    done: (events) => {
      this.fetched.set(events);
      this.setLoad('idle');
    },
    fail: (error) => {
      this.setLoad('error');
      this.loadError.emit(error);
    },
  });

  private setLoad(state: 'idle' | 'loading' | 'error'): void {
    const was = this.loadState();
    if (was !== state) {
      this.loadState.set(state);
      if ((was === 'loading') !== (state === 'loading')) {
        this.loading.emit(state === 'loading');
      }
    }
  }

  /** Loads the events of the days shown again, from the feed. */
  refetch(): void {
    this.requestFeed(true);
  }

  protected retry(): void {
    this.requestFeed(true);
  }

  private requestFeed(force: boolean): void {
    const feed = this.feed();
    if (!feed) {
      return;
    }
    const { from, to } = this.range();
    const started = this.loader.request(
      feed,
      { start: this.outDate(from), end: this.outDate(to), view: this.view() },
      force,
    );
    if (!started) {
      this.setLoad('idle');
    }
  }

  // External events

  private dropMarks: Element[] = [];

  private externalEvent(
    payload: AndesExternalEvent,
    start: Date,
    end: Date,
    allDay: boolean,
    resourceId: string | null,
  ): AndesCalendarEvent {
    return {
      id: payload.id ?? `event-${Date.now().toString(36)}-${nextEventId++}`,
      title: payload.title,
      start: this.outDate(start, allDay),
      end: this.outDate(end, allDay),
      allDay,
      ...(payload.color ? { color: payload.color } : {}),
      ...(resourceId ? { resourceId } : {}),
      ...(payload.constraint ? { constraint: payload.constraint } : {}),
      ...(payload.overlap !== undefined ? { overlap: payload.overlap } : {}),
      ...(payload.data !== undefined ? { data: payload.data } : {}),
    };
  }

  /** Where `payload` would land when put on `cell`; `null` when it would not be allowed there. */
  private dropTarget(
    payload: AndesExternalEvent,
    cell: { start: Date; column: number; allDay: boolean },
  ): {
    start: Date;
    end: Date;
    allDay: boolean;
    resourceId: string | null;
  } | null {
    const minutes = durationMinutes(payload.duration, 60);
    const allDay =
      payload.allDay ??
      (cell.allDay && (this.isTimeGrid() || payload.duration === undefined));
    const start = allDay
      ? startOfDay(cell.start)
      : cell.allDay
        ? atMinutes(cell.start, this.workWindow()?.from ?? 9 * 60)
        : cell.start;
    const end = allDay
      ? addDays(start, Math.max(1, Math.ceil(minutes / 1440)))
      : addMinutes(start, minutes);
    const resourceId =
      payload.resourceId ??
      (this.isTimeGrid() && this.hasResources()
        ? this.resourceAt(cell.column)
        : null);
    const event = this.externalEvent(payload, start, end, allDay, resourceId);
    // The event handed to the rules carries the grid's own dates, not the instants.
    const probe = { ...event, start, end };
    return this.targetAllowed('drop', probe, start, end, resourceId, allDay)
      ? { start, end, allDay, resourceId }
      : null;
  }

  private clearDropMarks(): void {
    for (const element of this.dropMarks) {
      element.removeAttribute('data-drop');
    }
    this.dropMarks = [];
  }

  private markDrop(
    target: { start: Date; end: Date; allDay: boolean } | null,
    cell: { start: Date; column: number; allDay: boolean },
  ): void {
    this.clearDropMarks();
    const root = this.host.nativeElement;
    const mark = (selector: string) => {
      const element = root.querySelector(selector);
      if (element) {
        element.setAttribute('data-drop', target ? 'ok' : 'forbidden');
        this.dropMarks.push(element);
      }
    };
    const timeGrid = this.isTimeGrid();
    if (!target) {
      mark(
        `[data-cell][data-start="${cell.allDay ? toDateKey(cell.start) : slotKey(cell.start)}"]${timeGrid ? `[data-col="${cell.column}"]` : ''}`,
      );
      return;
    }
    if (timeGrid && !target.allDay) {
      for (
        let at = target.start;
        at.getTime() < target.end.getTime() && isSameDay(at, target.start);
        at = addMinutes(at, this.step())
      ) {
        mark(
          `[data-cell][data-start="${slotKey(at)}"][data-col="${cell.column}"]`,
        );
      }
    } else if (timeGrid) {
      mark(
        `[data-allday][data-start="${toDateKey(target.start)}"][data-col="${cell.column}"]`,
      );
    } else {
      for (
        let day = startOfDay(target.start);
        day.getTime() < target.end.getTime();
        day = addDays(day, 1)
      ) {
        mark(`[data-cell][data-start="${toDateKey(day)}"]`);
      }
    }
  }

  protected onExternalOver(event: DragEvent): void {
    const payload = this.dropper.payload();
    if (!this.droppable() || !payload || this.dropper.armed()) {
      return;
    }
    const cell = this.cellOf(event.target);
    if (!cell) {
      this.clearDropMarks();
      return;
    }
    const target = this.dropTarget(payload, cell);
    if (target) {
      event.preventDefault();
    }
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = target ? 'copy' : 'none';
    }
    this.markDrop(target, cell);
  }

  protected onExternalLeave(event: DragEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.clearDropMarks();
    }
  }

  protected onExternalDrop(event: DragEvent): void {
    const payload = this.dropper.payload();
    this.clearDropMarks();
    if (!this.droppable() || !payload || this.dropper.armed()) {
      return;
    }
    const cell = this.cellOf(event.target);
    const target = cell ? this.dropTarget(payload, cell) : null;
    if (!target) {
      return;
    }
    event.preventDefault();
    this.commitExternal(payload, target, 'pointer');
  }

  private commitExternal(
    payload: AndesExternalEvent,
    target: {
      start: Date;
      end: Date;
      allDay: boolean;
      resourceId: string | null;
    },
    source: 'pointer' | 'keyboard',
  ): void {
    const made = this.externalEvent(
      payload,
      target.start,
      target.end,
      target.allDay,
      target.resourceId,
    );
    const drop: AndesEventCalendarDrop = {
      external: payload,
      start: this.outDate(target.start, target.allDay),
      end: this.outDate(target.end, target.allDay),
      allDay: target.allDay,
      resourceId: target.resourceId,
      source,
    };
    this.dropper.end();
    this.externalDrop.emit(drop);
    this.eventReceive.emit({ ...drop, event: made });
    this.announce(
      this.t().dropped(
        payload.title,
        this.whenText(target.start, target.end, target.allDay),
      ),
    );
  }

  /** Keys while an external event is picked up. Returns `true` when the key was used. */
  private onExternalKey(event: KeyboardEvent): boolean {
    const payload = this.dropper.payload();
    if (!payload) {
      return false;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.dropper.end();
      this.announce(this.t().cancelledDrop);
      return true;
    }
    if (event.key !== 'Enter' && event.key !== ' ') {
      return false;
    }
    const cell = this.cellOf(event.target);
    if (!cell) {
      return false;
    }
    event.preventDefault();
    const target = this.dropTarget(payload, cell);
    if (target) {
      this.commitExternal(payload, target, 'keyboard');
    } else {
      this.announce(this.t().notAllowed);
    }
    return true;
  }

  // Print

  protected onBeforePrint(): void {
    this.printing.set(true);
    // The print dialog takes its picture at once: draw every event of the days first.
    this.appRef.tick();
  }

  protected onAfterPrint(): void {
    this.printing.set(false);
  }

  private readonly uid = `andes-event-calendar-${nextId++}`;
  private readonly clock = signal(new Date());

  // --- Settings --------------------------------------------------------------------------------

  protected readonly t = computed<
    AndesEventCalendarLabels & AndesEventCalendarDataLabels
  >(() => ({
    ...ANDES_EVENT_CALENDAR_LABELS,
    ...ANDES_EVENT_CALENDAR_DATA_LABELS,
    ...this.labels(),
  }));

  protected readonly now = computed(
    () => this.today() ?? andesToZonedWall(this.clock(), this.zone()),
  );
  protected readonly todayDay = computed(() => startOfDay(this.now()));

  /** The day shown: `date`, or today while it is `null`. */
  protected readonly current = computed<Date>(() =>
    this.clampDay(this.date() ?? this.todayDay()),
  );

  protected readonly firstDay = computed<AndesWeekday>(
    () => this.weekStart() ?? localeFirstDay(this.locale()),
  );
  protected readonly weekendDays = computed(
    () => this.weekend() ?? localeWeekend(this.locale()),
  );
  protected readonly hasResources = computed(() => this.resources().length > 0);

  protected readonly hidden = computed(() =>
    andesCleanHiddenDays(this.hiddenDays()),
  );

  /** The columns of the month grid that stay: indexes into the week from the first day. */
  protected readonly weekColumns = computed<readonly number[]>(() => {
    const hidden = this.hidden();
    return Array.from({ length: 7 }, (_, index) => index).filter(
      (index) => !hidden.includes((this.firstDay() + index) % 7),
    );
  });

  protected readonly columnMinWidthValue = computed(() => {
    const value = this.columnMinWidth();
    return typeof value === 'number' && value > 0
      ? `${value}px`
      : typeof value === 'string' && value.trim()
        ? value.trim()
        : null;
  });

  /** The views offered: with resources and the default list, the few-days view joins them after Day. */
  protected readonly shownViews = computed<readonly AndesEventCalendarView[]>(
    () => {
      const views = this.views();
      const isDefault =
        views.length === ANDES_EVENT_CALENDAR_VIEWS.length &&
        views.every(
          (value, index) => value === ANDES_EVENT_CALENDAR_VIEWS[index],
        );
      return isDefault && this.hasResources() && !views.includes('days')
        ? views.flatMap((value) =>
            value === 'day' ? [value, 'days' as const] : [value],
          )
        : views;
    },
  );

  protected readonly viewOptions = computed(() =>
    this.shownViews().map((value) => ({
      value,
      label: this.viewWord(value),
    })),
  );

  /** The word for a view: the label, or "2-Day" for the few-days view. */
  protected viewWord(view: AndesEventCalendarView): string {
    return view === 'days'
      ? (this.t().views.days ?? this.t().dayCount(this.dayCount()))
      : this.t().views[view];
  }

  protected readonly previousLabel = computed(
    () => this.t().previous[this.view()] ?? this.t().previous.week,
  );
  protected readonly nextLabel = computed(
    () => this.t().next[this.view()] ?? this.t().next.week,
  );

  /** The views with hours: the week, the few days and the day. */
  protected readonly isTimeGrid = computed(() =>
    this.isViewTimeGrid(this.view()),
  );

  protected isViewTimeGrid(view: AndesEventCalendarView): boolean {
    return view === 'week' || view === 'day' || view === 'days';
  }

  private readonly holidayKeys = computed(() => {
    const holidays = this.holidays();
    return typeof holidays === 'function'
      ? null
      : new Set(
          holidays.map((day) =>
            typeof day === 'string' ? day.slice(0, 10) : toDateKey(day),
          ),
        );
  });

  private isHoliday(date: Date): boolean {
    const holidays = this.holidays();
    return typeof holidays === 'function'
      ? holidays(date)
      : (this.holidayKeys()?.has(toDateKey(date)) ?? false);
  }

  private isWeekend(date: Date): boolean {
    return this.weekendDays().includes(date.getDay());
  }

  // --- Period ----------------------------------------------------------------------------------

  protected readonly range = computed(() =>
    andesRangeOfView(
      this.view(),
      this.current(),
      this.firstDay(),
      this.dayCount(),
    ),
  );

  protected readonly title = computed(() =>
    andesTitleOfView(
      this.view(),
      this.current(),
      this.firstDay(),
      this.locale(),
      this.dayCount(),
    ),
  );

  protected readonly gridName = computed(
    () =>
      this.ariaLabel() ??
      this.t().gridLabel(
        this.viewWord(this.view()).toLowerCase(),
        this.title(),
      ),
  );

  protected readonly weekdayNames = computed(() =>
    this.allWeekdayNames().filter((_, index) =>
      this.weekColumns().includes(index),
    ),
  );

  private readonly allWeekdayNames = computed(() => {
    const short = new Intl.DateTimeFormat(this.locale(), { weekday: 'short' });
    const long = new Intl.DateTimeFormat(this.locale(), { weekday: 'long' });
    const narrow = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'narrow',
    });
    return Array.from({ length: 7 }, (_, index) => {
      // 2021-08-01 was a Sunday.
      const day = new Date(2021, 7, 1 + ((this.firstDay() + index) % 7));
      return {
        short: short.format(day),
        long: long.format(day),
        narrow: narrow.format(day),
      };
    });
  });

  // --- Occurrences -----------------------------------------------------------------------------

  private readonly baseOccurrences = computed(() =>
    andesExpandOccurrences(
      this.regularEvents(),
      this.range().from,
      this.range().to,
      {
        expander: this.recurrenceExpander() ?? ANDES_RECURRENCE_EXPANDER,
        slotMinutes: this.slotMinutes(),
      },
    ),
  );

  private readonly ordered = computed(() =>
    andesOrderOccurrences(this.baseOccurrences(), this.eventOrder()),
  );

  private readonly compare = computed(() =>
    andesEventComparator(this.eventOrder()),
  );

  // --- The draft: an event in the making ---------------------------------------------------------

  /** The draft, or `null`: what the quick popover edits and the grid draws as a block. */
  protected readonly draft = signal<AndesDraft | null>(null);
  /** Whether the quick popover of the draft is open. */
  protected readonly draftPopover = signal(false);
  /** What stops the draft from being saved, once Save was pressed. */
  protected readonly draftError = signal<'title' | 'end' | null>(null);
  private readonly draftAnchor = signal<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  /**
   * The draft as an occurrence: the live preview while a range is dragged over empty days or
   * slots (the first movement draws it, it follows the snap), then the draft itself, so the block
   * never goes away and comes back when the pointer is released.
   */
  private readonly draftOccurrence = computed<AndesCalendarOccurrence | null>(
    () => {
      if (this.createMode() !== 'draft' || !this.editable()) {
        return null;
      }
      const drag = this.drag();
      const live = drag?.mode === 'select' && drag.moved ? drag : null;
      const draft = this.draft();
      if (!live && !draft) {
        return null;
      }
      const start = live ? live.start : (draft as AndesDraft).start;
      const end = live ? live.end : (draft as AndesDraft).end;
      const allDay = live ? live.allDay : (draft as AndesDraft).allDay;
      const resourceId = live
        ? live.resourceId
        : (draft as AndesDraft).resourceId;
      const color = draft?.color ?? null;
      return {
        key: DRAFT_EVENT_ID,
        event: {
          id: DRAFT_EVENT_ID,
          // A bar has no line for the time: while it is dragged it names its days.
          title:
            draft?.title ||
            (live && allDay ? this.whenText(start, end, allDay) : ''),
          start,
          end,
          allDay,
          ...(color ? { color } : {}),
          ...(resourceId ? { resourceId } : {}),
        },
        start,
        end,
        allDay,
        resourceId,
        color,
        recurring: false,
        disabled: false,
      };
    },
  );

  protected isDraft(occurrence: AndesCalendarOccurrence): boolean {
    return occurrence.event.id === DRAFT_EVENT_ID;
  }

  /** The draft is the live preview of a range being dragged. */
  protected isPreview(occurrence: AndesCalendarOccurrence): boolean {
    const drag = this.drag();
    return this.isDraft(occurrence) && drag?.mode === 'select' && !!drag.moved;
  }

  /** The live preview is over a place that is refused. */
  protected isRefused(occurrence: AndesCalendarOccurrence): boolean {
    return this.isPreview(occurrence) && !!this.drag()?.forbidden;
  }

  private draftOut(draft: AndesDraft): AndesEventCalendarDraft {
    return {
      id: null,
      title: draft.title,
      start: this.outDate(draft.start, draft.allDay),
      end: this.outDate(draft.end, draft.allDay),
      allDay: draft.allDay,
      color: draft.color,
      resourceId: draft.resourceId,
      recurrence: draft.recurrence,
    };
  }

  /** Makes the draft (or replaces the one there is), and opens its quick popover. */
  private setDraft(draft: AndesDraft, popover = true): void {
    this.detailState.set(null);
    this.moreState.set(null);
    this.draft.set(draft);
    this.draftPopover.set(popover);
    this.draftError.set(null);
    this.draftChange.emit(this.draftOut(draft));
    this.measureSoon(popover);
  }

  private updateDraft(change: (draft: AndesDraft) => AndesDraft): void {
    const current = this.draft();
    if (!current) {
      return;
    }
    const next = change(current);
    this.draft.set(next);
    this.draftChange.emit(this.draftOut(next));
    this.measureSoon();
  }

  /** Throws the draft away without saying the user did: for the application's own use. */
  clearDraft(): void {
    if (!this.draft()) {
      return;
    }
    this.draft.set(null);
    this.draftPopover.set(false);
    this.draftError.set(null);
    this.draftChange.emit(null);
  }

  /** The user discards the draft: Escape, Cancel or a click outside. */
  protected discardDraft(): void {
    if (!this.draft()) {
      return;
    }
    this.clearDraft();
    this.draftDiscard.emit();
    this.announce(this.t().cancel);
  }

  protected onDraftPopoverChange(open: boolean): void {
    if (open) {
      return;
    }
    this.draftPopover.set(false);
    // Escape (no pointer just went down) throws the draft away; a click on the grid keeps it.
    if (Date.now() - this.pointerDownAt > 400) {
      this.discardDraft();
    }
  }

  protected setDraftTitle(title: string): void {
    this.updateDraft((draft) => ({ ...draft, title }));
    if (this.draftError() === 'title' && title.trim()) {
      this.draftError.set(null);
    }
  }

  protected setDraftAllDay(allDay: boolean): void {
    this.updateDraft((draft) => draftSetAllDay(draft, allDay));
  }

  protected setDraftStart(value: unknown): void {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      this.updateDraft((draft) => draftSetStart(draft, value));
    }
  }

  protected setDraftEnd(value: unknown): void {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      this.updateDraft((draft) => draftSetEnd(draft, value));
    }
  }

  protected setDraftColor(value: unknown): void {
    const color = colorFromPicker(value);
    if (color) {
      this.updateDraft((draft) => ({ ...draft, color }));
    }
  }

  protected setDraftResource(value: unknown): void {
    const resourceId = typeof value === 'string' && value ? value : null;
    this.updateDraft((draft) => ({ ...draft, resourceId }));
  }

  protected readonly draftEndShown = computed(() => {
    const draft = this.draft();
    return draft ? draftEndShown(draft) : new Date();
  });
  protected readonly draftColorHex = computed(() =>
    pickerColorOf(this.draft()?.color),
  );
  protected readonly draftSwatches = computed<readonly AndesColorPreset[]>(
    () => [
      {
        label: this.t().fieldColor,
        colors: PALETTE_SWATCHES,
        collapsible: false,
      },
    ],
  );
  protected readonly draftResources = computed(() => [
    { value: '', label: this.t().noResource },
    ...this.resources().map((resource) => ({
      value: resource.id,
      label: resource.label,
    })),
  ]);

  /** Save in the quick popover: the same `eventCreate` the editor emits, and the draft is gone. */
  protected saveDraft(): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    const problem = draftProblem(draft);
    if (problem) {
      this.draftError.set(problem);
      // Saved from the context menu, the popover is closed: it comes back to show what is missing.
      if (!this.draftPopover()) {
        this.draftPopover.set(true);
        this.measureSoon(true);
      }
      return;
    }
    this.emitCreate(
      { ...this.draftOut(draft), id: null },
      draft.start,
      draft.end,
    );
    this.clearDraft();
  }

  /** "More options": the whole editor opens with what the draft has; the draft stays under it. */
  protected moreOptions(): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    this.draftPopover.set(false);
    this.openEditor({
      draft: {
        id: null,
        title: draft.title,
        start: draft.start,
        end: draft.end,
        allDay: draft.allDay,
        color: draft.color,
        resourceId: draft.resourceId,
        recurrence: draft.recurrence,
      },
      original: null,
    });
  }

  /** Where the quick popover is anchored: the block of the draft, measured under the host. */
  private measureDraft(): void {
    const element = this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
      `[data-event="${DRAFT_EVENT_ID}"]`,
    );
    if (!element) {
      this.draftAnchor.set(null);
      return;
    }
    const root = this.host.nativeElement.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    this.draftAnchor.set({
      left: rect.left - root.left,
      top: rect.top - root.top,
      width: rect.width,
      height: rect.height,
    });
  }

  private measureSoon(focus = false): void {
    afterNextRender(
      () => {
        this.measureDraft();
        if (focus) {
          // The popover is made after the anchor is measured: the title takes the focus then.
          this.later(() => this.focusQuickTitle(), 60);
        }
      },
      { injector: this.injector },
    );
  }

  private focusQuickTitle(): void {
    this.host.nativeElement.ownerDocument
      .querySelector<HTMLElement>(
        '.andes-event-calendar__quick [data-field="title"] input',
      )
      ?.focus({ preventScroll: true });
  }

  /** The anchor of the popover while it may show: not while the draft is being dragged or made. */
  protected readonly draftPopoverList = computed(() => {
    const anchor = this.draftAnchor();
    const drag = this.drag();
    const busy = !!drag && drag.moved && drag.active;
    return this.draft() && this.draftPopover() && anchor && !busy
      ? [anchor]
      : [];
  });

  protected onScrollGrid(): void {
    if (this.draft()) {
      this.measureDraft();
    }
  }

  /** The occurrences as drawn: the one being dragged shows where it would land. */
  protected readonly shown = computed(() => {
    const extra = this.draftOccurrence();
    const list = extra ? [...this.ordered(), extra] : this.ordered();
    const drag = this.drag();
    if (!drag?.occurrence || !drag.moved || drag.mode === 'select') {
      return list;
    }
    const dragged = drag.occurrence;
    return list
      .map((occurrence) =>
        occurrence.key === dragged.key
          ? {
              ...occurrence,
              start: drag.start,
              end: drag.end,
              resourceId: drag.resourceId,
            }
          : occurrence,
      )
      .sort((a, b) => a.start.getTime() - b.start.getTime());
  });

  private readonly byKey = computed(
    () =>
      new Map(this.shown().map((occurrence) => [occurrence.key, occurrence])),
  );

  private readonly byDay = computed(() => andesGroupByDay(this.shown()));

  protected eventsOn(date: Date): readonly AndesCalendarOccurrence[] {
    return this.byDay().get(toDateKey(date)) ?? [];
  }

  // --- Time columns (week and day) ---------------------------------------------------------------

  protected readonly columns = computed<readonly TimeColumn[]>(() => {
    const view = this.view();
    const allDays: Date[] =
      view === 'day'
        ? [startOfDay(this.current())]
        : view === 'days'
          ? Array.from({ length: this.dayCount() }, (_, index) =>
              addDays(startOfDay(this.current()), index),
            )
          : Array.from({ length: 7 }, (_, index) =>
              addDays(startOfWeek(this.current(), this.firstDay()), index),
            );
    const resources = this.resources();
    const hidden = this.hidden();
    // The day view shows the day chosen even when it is a hidden weekday.
    const days =
      view === 'day'
        ? allDays
        : allDays.filter((day) => !hidden.includes(day.getDay()));
    const format = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
      day: 'numeric',
      month: view === 'day' ? 'long' : undefined,
    });
    const weekday = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
    });
    const columns: TimeColumn[] = [];
    // With resources the columns run resource by resource, each with its days under its name.
    const lists: (AndesCalendarResource | null)[] = resources.length
      ? [...resources]
      : [null];
    lists.forEach((resource, resourceIndex) => {
      days.forEach((day, dayIndex) => {
        columns.push({
          index: columns.length,
          key: `${toDateKey(day)}:${resource?.id ?? ''}`,
          dayKey: toDateKey(day),
          day,
          resource,
          today: isSameDay(day, this.todayDay()),
          weekend: this.isWeekend(day),
          holiday: this.isHoliday(day),
          blocked: this.outOfRange(day),
          label: format.format(day),
          weekday: weekday.format(day),
          number: day.getDate(),
          groupStart: resourceIndex > 0 && dayIndex === 0,
        });
      });
    });
    return columns;
  });

  /** The number of the week the week and day views show, for the chip. */
  protected readonly weekChip = computed(() => {
    const first =
      this.view() === 'week'
        ? startOfWeek(this.current(), this.firstDay())
        : (this.columns()[0]?.day ?? this.current());
    return isoWeek(this.view() === 'week' ? addDays(first, 3) : first);
  });

  /** The days a column group holds: one in the day view, seven in the week. */
  protected readonly daysShown = computed(
    () => this.columns().length / Math.max(1, this.resources().length),
  );

  /** The columns Home and End move within: the days of one resource. */
  protected readonly groupSize = computed(() =>
    this.hasResources() ? this.daysShown() : 1,
  );

  /** The resources, each over the columns of its days. */
  protected readonly resourceGroups = computed(() =>
    this.resources().map((resource) => ({
      resource,
      span: this.daysShown(),
    })),
  );

  protected readonly fromMinutes = computed(() =>
    Math.max(0, Math.min(23, Math.floor(this.hourRange()[0])) * 60),
  );
  protected readonly toMinutes = computed(() =>
    Math.min(
      24 * 60,
      Math.max(this.fromMinutes() / 60 + 1, Math.ceil(this.hourRange()[1])) *
        60,
    ),
  );

  protected readonly step = computed(() => {
    const minutes = Math.floor(this.slotMinutes());
    return minutes >= 5 && minutes <= 120 ? minutes : 30;
  });

  /** The minutes a drag or a keyboard move snaps to: `snapMinutes`, or the row. */
  protected readonly snap = computed(() => this.snapMinutes() ?? this.step());

  private readonly workWindow = computed(() => {
    const ranges = this.businessRanges();
    if (this.businessHours() && ranges.length) {
      return {
        from: Math.min(...ranges.map((range) => range.from)),
        to: Math.max(...ranges.map((range) => range.to)),
        days: undefined,
      };
    }
    const hours = this.workingHours();
    const from = hours ? minutesOf(hours.from) : null;
    const to = hours ? minutesOf(hours.to) : null;
    return hours && from !== null && to !== null
      ? { from, to, days: hours.days }
      : null;
  });

  protected readonly rows = computed<readonly SlotRow[]>(() => {
    const hourFormat = new Intl.DateTimeFormat(this.locale(), {
      hour: 'numeric',
    });
    const business = this.businessRanges();
    const columns = this.columns();
    const slotFormat = new Intl.DateTimeFormat(this.locale(), {
      dateStyle: 'full',
      timeStyle: 'short',
    });
    const rows: SlotRow[] = [];
    for (
      let minutes = this.fromMinutes();
      minutes < this.toMinutes();
      minutes += this.step()
    ) {
      const time = hourFormat.format(atMinutes(new Date(2021, 7, 1), minutes));
      rows.push({
        minutes,
        // Every row has a header a screen reader reads, also where no hour is drawn.
        name:
          minutes % 60 === 0
            ? time
            : new Intl.DateTimeFormat(this.locale(), {
                timeStyle: 'short',
              }).format(atMinutes(new Date(2021, 7, 1), minutes)),
        // The label sits on its line; the first line is the top edge, which has no room for one.
        label:
          minutes % 60 === 0 && minutes !== this.fromMinutes() ? time : null,
        cells: columns.map((column) => {
          const start = atMinutes(column.day, minutes);
          return {
            key: slotKey(start),
            column: column.index,
            off:
              business.length > 0 &&
              isOffMinute(business, column.day.getDay(), minutes),
            label: this.t().slotLabel(
              `${slotFormat.format(start)}${column.resource ? ', ' + column.resource.label : ''}`,
            ),
            today: column.today,
            weekend: column.weekend,
            holiday: column.holiday,
            blocked: column.blocked,
            groupStart: column.groupStart,
          };
        }),
      });
    }
    return rows;
  });

  /** The blocks of each column, by column index. */
  protected readonly blocks = computed<
    readonly (readonly AndesCalendarBlock[])[]
  >(() => {
    // The draft is not here: it never stacks with the events nor goes behind a "+N" tab.
    const shown = this.shown().filter(
      (occurrence) => !occurrence.allDay && !this.isDraft(occurrence),
    );
    return this.columns().map((column) =>
      andesLayoutColumn(
        column.resource
          ? shown.filter(
              (occurrence) => occurrence.resourceId === column.resource?.id,
            )
          : shown,
        column.day,
        this.fromMinutes(),
        this.toMinutes(),
        20,
        this.compare() ?? undefined,
      ),
    );
  });

  /**
   * What each column draws: the blocks, and where more than `MAX_STACK` events overlap at once the
   * first ones only, with a "+N" tab for the rest instead of ever narrower blocks.
   */
  /** The draft of each column, as one block of the full width, over the others. */
  private readonly draftBlocks = computed<readonly (readonly PlacedBlock[])[]>(
    () => {
      const draft = this.draftOccurrence();
      return this.columns().map((column) => {
        if (
          !draft ||
          draft.allDay ||
          (column.resource && draft.resourceId !== column.resource.id)
        ) {
          return [];
        }
        return andesLayoutColumn(
          [draft],
          column.day,
          this.fromMinutes(),
          this.toMinutes(),
          20,
        ).map((block) => ({
          ...block,
          column: 0,
          columns: 1,
          span: 1,
          forward: false,
        }));
      });
    },
  );

  protected readonly layouts = computed<readonly ColumnLayout[]>(() => {
    // As many side by side as fit at 88px (two at 72px in a narrow column), and no more than `eventMaxStack`; the limit while the width is not known.
    const width = this.columnWidth();
    const limit = this.eventMaxStack() > 0 ? this.eventMaxStack() : Infinity;
    const fit =
      width > 0
        ? Math.max(
            Math.floor(width / MIN_BLOCK_WIDTH),
            width >= 2 * MIN_PAIR_WIDTH ? 2 : 1,
          )
        : limit;
    const max = Math.min(limit, Math.max(1, fit));
    return this.blocks().map((column, index) => {
      const { placements, tabs } = andesStackBlocks(column, max);
      return {
        // Later levels come later in the DOM, so they are over the earlier ones without a z-index
        // (a block makes no stacking context: the line of the time now goes between its fill and text).
        visible: placements
          .map((placement) => ({
            ...placement.item,
            column: placement.column,
            columns: placement.columns,
            span: placement.span,
            forward: placement.forward,
          }))
          .sort((a, b) => a.column - b.column)
          // Last in the DOM: over every other block, whole width.
          .concat(this.draftBlocks()[index] ?? []),
        tabs: tabs.map((tab) => ({
          key: `${index}:${tab.startMinutes}`,
          startMinutes: tab.startMinutes,
          endMinutes: tab.endMinutes,
          items: tab.items.map((block) => block.occurrence),
        })),
      };
    });
  });

  private readonly measured = signal(0);

  /** The width of one column of the hours, measured; `0` until known. */
  protected readonly columnWidth = computed(() => this.measured());

  /** The height of an hour of the grid in pixels, measured; the default hour height until known. */
  private readonly hour = signal(56);
  protected hourPx(): number {
    return this.hour();
  }

  private measureColumns(): void {
    const row = this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
      '.andes-event-calendar__slot-row',
    );
    if (row && row.offsetHeight > 0) {
      this.hour.set((row.offsetHeight * 60) / this.step());
    }
    const column = this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
      '.andes-event-calendar__column-events',
    );
    this.measured.set(column ? Math.max(0, column.clientWidth - 8) : 0);
  }

  // --- The context menu --------------------------------------------------------------------------

  /**
   * Whether a right click (or the menu key, Shift+F10, or a long press on touch) opens a menu of
   * what can be done with the thing under it. On by default; off, the browser's own menu shows.
   */
  readonly contextMenus = input(true, { transform: booleanAttribute });

  /**
   * Changes the entries of the default menu for a target: return the entries to show, `[]` for no
   * menu, or `null` to keep the default ones.
   */
  readonly contextMenuItems = input<AndesEventCalendarContextItems | null>(
    null,
  );

  /** A context menu was asked for. `preventDefault()` on the payload keeps the default menu closed. */
  readonly contextMenu = output<AndesEventCalendarContextTarget>();

  /** An `andes-dropdown-menu` projected in `slot="context-menu"` replaces the default menu. */
  private readonly projectedMenu = contentChild(AndesDropdownMenu);
  private readonly defaultMenu = viewChild<AndesDropdownMenu>('ctxMenu');
  private readonly icDetails = viewChild<TemplateRef<unknown>>('icDetails');
  private readonly icEdit = viewChild<TemplateRef<unknown>>('icEdit');
  private readonly icDuplicate = viewChild<TemplateRef<unknown>>('icDuplicate');
  private readonly icCopy = viewChild<TemplateRef<unknown>>('icCopy');
  private readonly icColor = viewChild<TemplateRef<unknown>>('icColor');
  private readonly icDelete = viewChild<TemplateRef<unknown>>('icDelete');
  private readonly icViewDay = viewChild<TemplateRef<unknown>>('icViewDay');
  private readonly icViewWeek = viewChild<TemplateRef<unknown>>('icViewWeek');
  private readonly icNewEvent = viewChild<TemplateRef<unknown>>('icNewEvent');
  private readonly icPaste = viewChild<TemplateRef<unknown>>('icPaste');
  private readonly icList = viewChild<TemplateRef<unknown>>('icList');
  private readonly icSave = viewChild<TemplateRef<unknown>>('icSave');
  private readonly icMore = viewChild<TemplateRef<unknown>>('icMore');
  private readonly icDiscard = viewChild<TemplateRef<unknown>>('icDiscard');

  /** What the default menu is for now. */
  protected readonly ctx = signal<{
    target: AndesEventCalendarContextTarget;
    items: readonly AndesDropdownMenuItemDef[];
  } | null>(null);
  protected readonly ctxItems = computed(() => this.ctx()?.items ?? []);

  /** The event copied with the menu or Ctrl+C, for Paste. */
  private readonly copied = signal<AndesCalendarEvent | null>(null);

  private ctxOpenTimer: (() => void) | null = null;
  /** The delays still pending, so that none of them runs after the calendar is gone. */
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private gone = false;
  protected readonly ctxCleanup = this.destroyRef.onDestroy(() => {
    this.gone = true;
    this.ctxOpenTimer?.();
    for (const timer of this.timers) {
      clearTimeout(timer);
    }
  });

  private later(callback: () => void, delay: number): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, delay);
    this.timers.add(timer);
  }

  private closePopovers(): void {
    this.detailState.set(null);
    this.moreState.set(null);
    this.draftPopover.set(false);
  }

  protected onContextMenu(event: MouseEvent): void {
    if (!this.contextMenus()) {
      return;
    }
    if (Date.now() - this.ctxHoldAt < 900) {
      // The long press already opened it; the system's own menu event must not open it twice.
      event.preventDefault();
      return;
    }
    const target = this.contextTargetAt(
      event.target as Element | null,
      event,
      event.clientX,
      event.clientY,
    );
    if (!target) {
      return;
    }
    event.preventDefault();
    this.dispatchContext(target);
  }

  /** What is under `element`, as the payload of `contextMenu`; `null` where there is nothing to act on. */
  private contextTargetAt(
    element: Element | null,
    source: MouseEvent | KeyboardEvent,
    x: number,
    y: number,
  ): AndesEventCalendarContextTarget | null {
    const view = this.view();
    const make = (
      kind: AndesEventCalendarContextKind,
      fields: {
        start: Date;
        end: Date;
        allDay: boolean;
        resourceId: string | null;
        occurrence?: AndesCalendarOccurrence | null;
        items?: readonly AndesCalendarOccurrence[];
      },
    ): AndesEventCalendarContextTarget => {
      let prevented = false;
      const occurrence = fields.occurrence ?? null;
      this.contextItemsOf = fields.items ?? null;
      return {
        kind,
        event:
          occurrence && !this.isDraft(occurrence)
            ? this.outEvent(occurrence.event)
            : null,
        occurrence,
        draft: !!occurrence && this.isDraft(occurrence),
        start: fields.start,
        end: fields.end,
        allDay: fields.allDay,
        resourceId: fields.resourceId,
        view,
        source,
        originalEvent: source,
        x,
        y,
        get defaultPrevented() {
          return prevented;
        },
        preventDefault() {
          prevented = true;
        },
      };
    };
    const inside = (selector: string) => element?.closest?.(selector) ?? null;
    const eventElement = inside('[data-event]');
    if (eventElement) {
      const occurrence = this.byKey().get(
        eventElement.getAttribute('data-event') ?? '',
      );
      if (occurrence) {
        return make('event', {
          start: occurrence.start,
          end: occurrence.end,
          allDay: occurrence.allDay,
          resourceId: occurrence.resourceId,
          occurrence,
        });
      }
    }
    const more = inside('[data-more]');
    if (more) {
      const date = this.dateOfKey(more.getAttribute('data-more') ?? '');
      if (date) {
        return make('more', {
          start: date,
          end: addDays(date, 1),
          allDay: true,
          resourceId: null,
          items: this.eventsOn(date),
        });
      }
    }
    const tabElement = inside('[data-more-tab]');
    if (tabElement) {
      const column =
        this.columns()[Number(tabElement.getAttribute('data-more-tab'))];
      const tab = this.layouts()[
        Number(tabElement.getAttribute('data-more-tab'))
      ]?.tabs.find(
        (candidate) => candidate.key === tabElement.getAttribute('data-tab'),
      );
      if (column && tab) {
        return make('more', {
          start: column.day,
          end: addDays(column.day, 1),
          allDay: true,
          resourceId: column.resource?.id ?? null,
          items: tab.items,
        });
      }
    }
    const head = inside('[data-head]');
    if (head) {
      const column = this.columns()[Number(head.getAttribute('data-col'))];
      const date = this.dateOfKey(head.getAttribute('data-head') ?? '');
      if (date) {
        return make('day', {
          start: date,
          end: addDays(date, 1),
          allDay: true,
          resourceId: column?.resource?.id ?? null,
        });
      }
    }
    const dayHead = inside('.andes-event-calendar__day-head');
    const goto = inside('[data-goto]');
    const cell = this.cellOf(element, y);
    if (dayHead || (goto && !cell)) {
      const date = dayHead
        ? (cell?.start ?? null)
        : this.dateOfKey(goto?.getAttribute('data-goto') ?? '');
      if (date) {
        return make('day', {
          start: startOfDay(date),
          end: addDays(startOfDay(date), 1),
          allDay: true,
          resourceId: null,
        });
      }
    }
    if (cell && !this.outOfRange(cell.start)) {
      const timeGrid = this.isTimeGrid();
      return make('slot', {
        start: cell.start,
        end: cell.allDay
          ? addDays(startOfDay(cell.start), 1)
          : addMinutes(cell.start, 60),
        allDay: cell.allDay,
        resourceId: timeGrid ? this.resourceAt(cell.column) : null,
      });
    }
    return null;
  }

  /** The items the "+N" the menu was asked on stand for. */
  private contextItemsOf: readonly AndesCalendarOccurrence[] | null = null;

  private dateOfKey(key: string): Date | null {
    const date = new Date(
      Number(key.slice(0, 4)),
      Number(key.slice(5, 7)) - 1,
      Number(key.slice(8, 10)),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  /** Reports the request, then opens the menu: the projected one, or the default with its entries. */
  private dispatchContext(target: AndesEventCalendarContextTarget): void {
    const items = this.contextItemsOf;
    this.closePopovers();
    this.contextMenu.emit(target);
    if (target.defaultPrevented) {
      return;
    }
    const projected = this.projectedMenu();
    let entries: readonly AndesDropdownMenuItemDef[] | null = null;
    if (!projected) {
      entries = this.contextMenuItems()?.(target) ?? this.defaultItems(target);
      if (!entries.length) {
        return;
      }
    }
    this.announce(this.t().contextMenuLabel);
    // The entries reach the default menu at the moment it opens, so a menu already open keeps its own until it is replaced.
    this.openMenuAt(target, () => {
      if (projected) {
        return projected;
      }
      this.ctx.set({ target, items: entries ?? [] });
      this.ctxMore = items;
      this.appRef.tick();
      return this.defaultMenu() ?? null;
    });
  }

  private ctxMore: readonly AndesCalendarOccurrence[] | null = null;

  /**
   * Opens the menu at the point. Releasing the right button right after it opened would count as
   * a click outside and close it, so a pointer opens it once that release has passed.
   */
  private openMenuAt(
    target: AndesEventCalendarContextTarget,
    prepare: () => AndesDropdownMenu | null,
  ): void {
    this.ctxOpenTimer?.();
    const show = () => {
      if (this.gone) {
        return;
      }
      prepare()?.showAt(target.x, target.y);
    };
    if (target.source.type !== 'contextmenu') {
      show();
      return;
    }
    const doc = this.host.nativeElement.ownerDocument;
    const timer = setTimeout(() => open(), 350);
    const cancel = () => {
      doc.removeEventListener('auxclick', open, true);
      clearTimeout(timer);
      this.ctxOpenTimer = null;
    };
    const open = () => {
      cancel();
      this.later(show, 0);
    };
    this.ctxOpenTimer = cancel;
    doc.addEventListener('auxclick', open, true);
  }

  private colorLabel(name: string): string {
    const given = this.t().colorNames?.[name];
    return given ?? name.charAt(0).toUpperCase() + name.slice(1);
  }

  /** The entries of the default menu for a target. */
  private defaultItems(
    target: AndesEventCalendarContextTarget,
  ): AndesDropdownMenuItemDef[] {
    const occurrence = target.occurrence;
    const canEdit = !!occurrence && this.canEdit(occurrence);
    const entries = contextEntries({
      kind: target.kind,
      draft: target.draft,
      editable: this.editable(),
      canEdit,
      editor: this.editor() === 'dialog',
      view: this.view(),
      clipboard: this.copied() !== null,
    });
    const t = this.t();
    const icon = {
      details: this.icDetails(),
      edit: this.icEdit(),
      duplicate: this.icDuplicate(),
      copy: this.icCopy(),
      color: this.icColor(),
      delete: this.icDelete(),
      viewDay: this.icViewDay(),
      viewWeek: this.icViewWeek(),
      goToDay: this.icViewDay(),
      newEvent: this.icNewEvent(),
      newEventDay: this.icNewEvent(),
      paste: this.icPaste(),
      openList: this.icList(),
      save: this.icSave(),
      moreOptions: this.icMore(),
      discard: this.icDiscard(),
    } satisfies Record<AndesContextAction, TemplateRef<unknown> | undefined>;
    const label: Record<AndesContextAction, string> = {
      details: t.openDetails,
      edit: t.edit,
      duplicate: t.duplicate,
      copy: t.copy,
      color: t.changeColor,
      delete: t.delete,
      viewDay: t.viewDay,
      viewWeek: t.viewWeek,
      goToDay: t.goToDay,
      newEvent: t.newEventHere,
      newEventDay: t.newEventThisDay,
      paste: t.paste,
      openList: t.openDay,
      save: t.saveDraft,
      moreOptions: t.moreOptions,
      discard: t.discardDraft,
    };
    const out: AndesDropdownMenuItemDef[] = [];
    for (const entry of entries) {
      if (entry.separated && out.length) {
        out.push({ type: 'divider' });
      }
      const action = entry.action;
      if (action === 'color') {
        out.push({
          type: 'submenu',
          key: 'color',
          label: label.color,
          ...(icon.color && { icon: icon.color }),
          children: ANDES_PALETTE_NAMES.map((name) => ({
            key: `color:${name}`,
            label: this.colorLabel(name),
          })),
        });
        continue;
      }
      const slotAllowed =
        action === 'newEvent' || action === 'paste'
          ? this.slotAllowed(target)
          : true;
      const actionIcon = icon[action];
      out.push({
        key: action,
        label: label[action],
        ...(actionIcon && { icon: actionIcon }),
        ...((action === 'delete' || action === 'discard') && { danger: true }),
        disabled: !slotAllowed,
      });
    }
    return out;
  }

  /** A new event may start where the target is: the same rules as a dragged selection. */
  private slotAllowed(target: AndesEventCalendarContextTarget): boolean {
    return this.targetAllowed(
      'select',
      null,
      target.start,
      target.end,
      target.resourceId,
      target.allDay,
    );
  }

  protected onCtxItem(item: { key: string }): void {
    const target = this.ctx()?.target;
    if (!target) {
      return;
    }
    const occurrence = target.occurrence;
    const key = item.key;
    if (key.startsWith('color:') && occurrence) {
      this.recolor(occurrence, key.slice(6));
      return;
    }
    switch (key as AndesContextAction) {
      case 'details':
        if (occurrence) {
          this.openDetailsAt(occurrence, target);
        }
        break;
      case 'edit':
        if (occurrence) {
          this.openEdit(occurrence);
        }
        break;
      case 'duplicate':
        if (occurrence) {
          this.duplicate(occurrence);
        }
        break;
      case 'copy':
        if (occurrence) {
          this.copied.set(this.outEvent(occurrence.event));
          this.announce(this.t().copy);
        }
        break;
      case 'delete':
        if (occurrence) {
          this.eventDelete.emit({ event: this.outEvent(occurrence.event) });
        }
        break;
      case 'viewDay':
      case 'goToDay':
        this.date.set(startOfDay(target.start));
        this.setView('day');
        break;
      case 'viewWeek':
        this.date.set(startOfDay(target.start));
        this.setView('week');
        break;
      case 'newEvent':
        this.draftAtSlot(target);
        break;
      case 'newEventDay':
        this.draftOnDay(target);
        break;
      case 'paste':
        this.pasteAt(target);
        break;
      case 'openList':
        this.openListOf(target);
        break;
      case 'save':
        this.saveDraft();
        break;
      case 'moreOptions':
        this.moreOptions();
        break;
      case 'discard':
        this.discardDraft();
        break;
    }
  }

  /** The detail of an event, anchored to it, or to the point of the click when it is hidden in a "+N". */
  private openDetailsAt(
    occurrence: AndesCalendarOccurrence,
    target: AndesEventCalendarContextTarget,
  ): void {
    const element = this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
      `[data-event="${occurrence.key}"]`,
    );
    if (element) {
      this.closedDetail = null;
      this.activateEvent(occurrence, target.source, element);
      return;
    }
    const root = this.host.nativeElement.getBoundingClientRect();
    this.eventClick.emit({
      event: this.outEvent(occurrence.event),
      start: this.outDate(occurrence.start, occurrence.allDay),
      end: this.outDate(occurrence.end, occurrence.allDay),
      resource: this.resourceById(occurrence.resourceId),
      source: target.source,
    });
    if (this.detail() === 'popover') {
      this.detailState.set({
        occurrence,
        left: target.x - root.left,
        top: target.y - root.top,
        width: 1,
        height: 1,
      });
    }
  }

  private recolor(occurrence: AndesCalendarOccurrence, color: string): void {
    const event = { ...this.outEvent(occurrence.event), color };
    this.eventChange.emit({
      event,
      start: this.outDate(occurrence.start, occurrence.allDay),
      end: this.outDate(occurrence.end, occurrence.allDay),
      resourceId: occurrence.resourceId,
      source: 'editor',
      recurring: occurrence.recurring,
    });
  }

  /** Whether an hour from `from` on `day` has no event over it in the resource's column. */
  private busyAt(day: Date, from: number, resourceId: string | null): boolean {
    const start = atMinutes(day, from).getTime();
    const end = start + 3_600_000;
    return this.shown().some(
      (occurrence) =>
        !occurrence.allDay &&
        !this.isDraft(occurrence) &&
        (!resourceId || occurrence.resourceId === resourceId) &&
        occurrence.start.getTime() < end &&
        occurrence.end.getTime() > start,
    );
  }

  /** A draft with the length of `occurrence`, on the next free place after it. */
  private duplicate(occurrence: AndesCalendarOccurrence): void {
    const length = occurrence.end.getTime() - occurrence.start.getTime();
    let start: Date;
    if (occurrence.allDay) {
      start = occurrence.end;
    } else {
      start = occurrence.end;
      const day = startOfDay(occurrence.start);
      for (
        let from = minutesOfDay(occurrence.end);
        from < 24 * 60 - 30;
        from += 30
      ) {
        if (!this.busyAt(day, from, occurrence.resourceId)) {
          start = atMinutes(day, from);
          break;
        }
      }
    }
    this.setDraft({
      title: occurrence.event.title,
      start,
      end: new Date(start.getTime() + length),
      allDay: occurrence.allDay,
      color: occurrence.event.color ?? null,
      resourceId: occurrence.resourceId,
      recurrence: null,
    });
  }

  private draftAtSlot(target: AndesEventCalendarContextTarget): void {
    this.slotSelect.emit({
      start: this.outDate(target.start, target.allDay),
      end: this.outDate(target.end, target.allDay),
      allDay: target.allDay,
      resourceId: target.resourceId,
    });
    this.setDraft({
      title: '',
      start: target.start,
      end: target.end,
      allDay: target.allDay,
      color: null,
      resourceId: target.resourceId,
      recurrence: null,
    });
  }

  /** A draft on a day: all-day in the month, the first free hour in the time grid. */
  private draftOnDay(target: AndesEventCalendarContextTarget): void {
    const day = startOfDay(target.start);
    if (!this.isTimeGrid()) {
      this.draftAtSlot({
        ...target,
        start: day,
        end: addDays(day, 1),
        allDay: true,
      });
      return;
    }
    let from = this.workWindow()?.from ?? 9 * 60;
    while (from < 23 * 60 && this.busyAt(day, from, target.resourceId)) {
      from += 60;
    }
    const start = atMinutes(day, from);
    this.draftAtSlot({
      ...target,
      start,
      end: addMinutes(start, 60),
      allDay: false,
    });
  }

  private pasteAt(target: AndesEventCalendarContextTarget): void {
    const copied = this.copied();
    if (!copied) {
      return;
    }
    const length = this.occurrenceLength(copied, target.allDay);
    const start = target.start;
    this.setDraft({
      title: copied.title,
      start,
      end: target.allDay
        ? addDays(
            startOfDay(start),
            Math.max(1, Math.round(length / 86_400_000)),
          )
        : new Date(start.getTime() + length),
      allDay: target.allDay,
      color: copied.color ?? null,
      resourceId: target.resourceId ?? copied.resourceId ?? null,
      recurrence: null,
    });
  }

  private occurrenceLength(event: AndesCalendarEvent, allDay: boolean): number {
    const times = resolveEventTimes(event, this.step());
    const length = times
      ? times.end.getTime() - times.start.getTime()
      : 3_600_000;
    return allDay ? Math.max(length, 86_400_000) : Math.min(length, 86_400_000);
  }

  private openListOf(target: AndesEventCalendarContextTarget): void {
    const items = this.ctxMore ?? this.eventsOn(target.start);
    const element = this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
      `[data-more="${toDateKey(target.start)}"]`,
    );
    this.showMore(
      target.start,
      items,
      element ?? this.viewRoot()?.nativeElement ?? null,
    );
  }

  /** The menu key and Shift+F10 on an event or a cell: the menu opens beside it. */
  private contextFromKeyboard(event: KeyboardEvent): boolean {
    if (
      !this.contextMenus() ||
      !(event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))
    ) {
      return false;
    }
    const element = event.target as Element | null;
    const anchor =
      element?.closest<HTMLElement>('[data-event]') ??
      element?.closest<HTMLElement>('[data-more],[data-more-tab]') ??
      element?.closest<HTMLElement>('[data-cell]');
    if (!anchor) {
      return false;
    }
    const box = anchor.getBoundingClientRect();
    const rtl = this.isRtl();
    const target = this.contextTargetAt(
      anchor,
      event,
      rtl ? box.right - 24 : box.left + Math.min(box.width, 24),
      box.top + Math.min(box.height / 2, 28),
    );
    if (!target) {
      return false;
    }
    event.preventDefault();
    this.dispatchContext(target);
    return true;
  }

  /** Ctrl/Cmd+C on a focused event copies it; Ctrl/Cmd+V on a cell pastes where it is. */
  private clipboardKey(event: KeyboardEvent): boolean {
    if (!this.editable() || !(event.ctrlKey || event.metaKey) || event.altKey) {
      return false;
    }
    const key = event.key.toLowerCase();
    const element = event.target as Element | null;
    if (key === 'c') {
      const occurrence = this.byKey().get(
        element?.closest('[data-event]')?.getAttribute('data-event') ?? '',
      );
      if (occurrence && !this.isDraft(occurrence) && this.canEdit(occurrence)) {
        event.preventDefault();
        this.copied.set(this.outEvent(occurrence.event));
        this.announce(this.t().copy);
        return true;
      }
    }
    if (key === 'v' && this.copied()) {
      const cell = this.cellOf(element);
      if (cell && !this.outOfRange(cell.start)) {
        event.preventDefault();
        const timeGrid = this.isTimeGrid();
        const target = this.contextTargetAt(element, event, 0, 0);
        if (target && target.kind === 'slot') {
          this.pasteAt({
            ...target,
            resourceId: timeGrid ? this.resourceAt(cell.column) : null,
          });
          return true;
        }
      }
    }
    return false;
  }

  /** The "+N" tab of a column was activated: the events it stands for open in the same popover as "+N more". */
  protected openTab(tab: MoreTab, column: TimeColumn, event: MouseEvent): void {
    this.showMore(
      column.day,
      tab.items,
      event.currentTarget as HTMLElement | null,
    );
  }

  /** The all-day row: bars over the days, or one stack per column when there are resource columns. */
  protected readonly allDayRow = computed(() => {
    const columns = this.columns();
    const allDay = this.shown().filter((occurrence) => occurrence.allDay);
    if (this.hasResources()) {
      return {
        bars: null,
        stacks: columns.map((column) =>
          allDay.filter(
            (occurrence) =>
              occurrence.resourceId === column.resource?.id &&
              occurrence.start.getTime() < addDays(column.day, 1).getTime() &&
              occurrence.end.getTime() > column.day.getTime(),
          ),
        ),
        lanes: Math.max(
          0,
          ...columns.map(
            (column) =>
              allDay.filter(
                (occurrence) =>
                  occurrence.resourceId === column.resource?.id &&
                  occurrence.start.getTime() <
                    addDays(column.day, 1).getTime() &&
                  occurrence.end.getTime() > column.day.getTime(),
              ).length,
          ),
        ),
      };
    }
    // The bars are laid over consecutive days, then squeezed into the columns that are not hidden.
    const first = columns[0]?.day ?? startOfDay(this.current());
    const span = columns.length
      ? andesDaysBetween(first, columns[columns.length - 1]?.day ?? first) + 1
      : 0;
    const full = andesLayoutRow(
      allDay,
      first,
      span,
      Number.POSITIVE_INFINITY,
      this.compare() ?? undefined,
    );
    const keep = columns.map((column) => andesDaysBetween(first, column.day));
    const layout = keep.length === span ? full : andesKeepColumns(full, keep);
    return { bars: layout.segments, stacks: null, lanes: layout.lanesUsed };
  });

  protected readonly hourHeight = computed(() => 60 / this.step());

  /**
   * `top` and `height` of a block, as percentages of the column (less a hair of room above and
   * below). Events that overlap sit side by side, each over the next by a few pixels; the ones
   * that do not fit at a readable width are left to a "+N" tab.
   */
  protected blockStyle(block: PlacedBlock): Record<string, string> {
    const box = andesBlockBox(
      block.startMinutes,
      block.endMinutes,
      this.fromMinutes(),
      this.toMinutes(),
    );
    const share = 100 / block.columns;
    const lap = block.column > 0 ? 'var(--_stack-overlap)' : '0px';
    return {
      'inset-block-start': box.top,
      'block-size': box.height,
      'inset-inline-start': `calc(${block.column * share}% - ${lap})`,
      'inline-size': `calc(${block.span * share}% + ${lap})`,
    };
  }

  /** The vertical box of a "+N" tab: the hours its events cover, between the same lines as a block. */
  protected tabStyle(tab: MoreTab): Record<string, string> {
    const box = andesBlockBox(
      tab.startMinutes,
      tab.endMinutes,
      this.fromMinutes(),
      this.toMinutes(),
    );
    return { 'inset-block-start': box.top, 'block-size': box.height };
  }

  /** Where the line of the time now crosses a column, in percent of its height; `null` outside the hours. */
  protected readonly nowTop = computed(() => {
    const minutes = minutesOfDay(this.now());
    if (minutes < this.fromMinutes() || minutes >= this.toMinutes()) {
      return null;
    }
    return (
      ((minutes - this.fromMinutes()) /
        (this.toMinutes() - this.fromMinutes())) *
      100
    );
  });

  /**
   * The time now as a fraction (0 to 1) of the hours shown (`--now`): the one number the line of
   * each column of today is placed from, a share of the height of its column. `null` outside the hours.
   */
  protected readonly nowFraction = computed(() => {
    const top = this.nowTop();
    return top === null ? null : top / 100;
  });

  // --- Month and year ----------------------------------------------------------------------------

  private monthDay(date: Date, outside: boolean): MonthDay {
    const occurrences = this.eventsOn(date);
    const count = occurrences.length;
    const label = new Intl.DateTimeFormat(this.locale(), {
      dateStyle: 'full',
    }).format(date);
    return {
      date,
      key: toDateKey(date),
      number: date.getDate(),
      oddMonth: date.getMonth() % 2 === 1,
      monthLabel:
        date.getDate() === 1
          ? new Intl.DateTimeFormat(this.locale(), { month: 'short' }).format(
              date,
            )
          : null,
      outside,
      today: isSameDay(date, this.todayDay()),
      weekend: this.isWeekend(date),
      holiday: this.isHoliday(date),
      blocked: this.outOfRange(date),
      bands: this.bandsOfDay(date),
      count,
      label: this.t().dayLabel(label, count),
      events: occurrences.map((occurrence) => occurrence.event),
    };
  }

  /** The rows of a month grid. `month` is the month whose days are not outside; `null` for none (then `year` is the year whose days are not). */
  private buildWeeks(
    weeks: readonly (readonly Date[])[],
    month: number | null,
    year?: number,
  ): readonly MonthWeek[] {
    const lanes = this.printing()
      ? 99
      : Math.max(1, Math.floor(this.maxEventsPerDay()));
    return weeks.map((week) => {
      const [firstDay = this.current()] = week;
      const keep = this.weekColumns();
      // The draft takes no place from the events: it is laid out alone, on a lane of its own under them.
      const draft = this.draftOccurrence();
      const full = andesLayoutRow(
        this.shown().filter((occurrence) => !this.isDraft(occurrence)),
        firstDay,
        7,
        lanes,
        this.compare() ?? undefined,
      );
      const base = keep.length === 7 ? full : andesKeepColumns(full, keep);
      const extraLane =
        Math.max(1, base.lanesUsed) +
        (base.hidden.some((count) => count > 0) ? 1 : 0);
      const own = draft ? andesLayoutRow([draft], firstDay, 7, Infinity) : null;
      const ownKept =
        own && keep.length !== 7 ? andesKeepColumns(own, keep) : own;
      const draftSegments = (ownKept?.visible ?? []).map((segment) => ({
        ...segment,
        lane: extraLane,
      }));
      const layout = {
        ...base,
        visible: [...base.visible, ...draftSegments],
        lanesUsed: draftSegments.length ? extraLane + 1 : base.lanesUsed,
      };
      const starting: AndesCalendarSegment[][] = Array.from(
        { length: keep.length },
        () => [],
      );
      for (const segment of layout.visible) {
        starting[segment.from]?.push(segment);
      }
      return {
        key: toDateKey(firstDay),
        week: isoWeek(addDays(firstDay, 3)),
        days: week
          .filter((_, index) => keep.includes(index))
          .map((day) =>
            this.monthDay(
              day,
              month !== null
                ? day.getMonth() !== month
                : year !== undefined && day.getFullYear() !== year,
            ),
          ),
        starting,
        hidden: layout.hidden,
        hiddenOccurrences: layout.hiddenOccurrences,
        lanes: draftSegments.length
          ? extraLane + 1
          : Math.max(1, layout.lanesUsed) +
            (layout.hidden.some((count) => count > 0) ? 1 : 0),
      };
    });
  }

  protected readonly monthRows = computed<readonly MonthWeek[]>(() =>
    this.buildWeeks(
      monthWeeks(this.current(), this.firstDay()),
      this.current().getMonth(),
    ),
  );

  /** The year as twelve full months, one above the other. */
  protected readonly stackedMonths = computed<
    readonly { key: string; name: string; weeks: readonly MonthWeek[] }[]
  >(() => {
    if (this.view() !== 'year' || this.yearLayout() !== 'stacked') {
      return [];
    }
    const year = this.current().getFullYear();
    const name = new Intl.DateTimeFormat(this.locale(), { month: 'long' });
    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(year, index, 1);
      return {
        key: toDateKey(date),
        name: name.format(date),
        weeks: this.buildWeeks(monthWeeks(date, this.firstDay()), index),
      };
    });
  });

  /** The year as one run of weeks. */
  protected readonly continuousWeeks = computed<readonly MonthWeek[]>(() => {
    if (this.view() !== 'year' || this.yearLayout() !== 'continuous') {
      return [];
    }
    const year = this.current().getFullYear();
    const first = startOfWeek(new Date(year, 0, 1), this.firstDay());
    const last = new Date(year, 11, 31);
    const weeks: Date[][] = [];
    for (
      let start = first;
      start.getTime() <= last.getTime();
      start = addDays(start, 7)
    ) {
      weeks.push(
        Array.from({ length: 7 }, (_, index) => addDays(start, index)),
      );
    }
    return this.buildWeeks(weeks, null, year);
  });

  protected readonly yearMonths = computed<readonly YearMonth[]>(() => {
    const year = this.current().getFullYear();
    const name = new Intl.DateTimeFormat(this.locale(), { month: 'long' });
    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(year, index, 1);
      return {
        key: toDateKey(date),
        name: name.format(date),
        date,
        weeks: monthWeeks(date, this.firstDay()).map((week) =>
          week.map((day) => this.monthDay(day, day.getMonth() !== index)),
        ),
      };
    });
  });

  protected readonly agenda = computed<readonly AgendaGroup[]>(() => {
    const format = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const short = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
      month: 'short',
    });
    const groups: AgendaGroup[] = [];
    const { from, to } = this.range();
    for (let day = from; day.getTime() < to.getTime(); day = addDays(day, 1)) {
      const items = this.eventsOn(day);
      if (items.length) {
        groups.push({
          key: toDateKey(day),
          date: day,
          label: format.format(day),
          number: day.getDate(),
          short: short.format(day),
          today: isSameDay(day, this.todayDay()),
          items: items.map((occurrence) => ({
            occurrence,
            time: this.timeOnDay(occurrence, day),
          })),
        });
      }
    }
    return groups;
  });

  // --- Cursor and selection ----------------------------------------------------------------------

  /** The cell the keyboard is on: a day (month, year), or a slot (week and day). */
  protected readonly cursor = linkedSignal<Date>(() => {
    const date = this.current();
    const view = this.view();
    if (this.isViewTimeGrid(view) && minutesOfDay(date) === 0) {
      // The week and day views open on the morning (or the start of work), not on midnight.
      const start = this.workWindow()?.from ?? 8 * 60;
      const minutes = Math.min(
        Math.max(start, this.fromMinutes()),
        this.toMinutes() - this.step(),
      );
      return atMinutes(date, minutes);
    }
    return this.skipHidden(date, 1);
  });
  /** `date`, or the next day in `direction` that is not a hidden weekday. */
  private skipHidden(date: Date, direction: 1 | -1): Date {
    const view = this.view();
    if (
      view !== 'month' &&
      !(view === 'year' && this.yearLayout() !== 'grid')
    ) {
      return date;
    }
    let day = date;
    for (
      let tries = 0;
      tries < 7 && this.hidden().includes(day.getDay());
      tries++
    ) {
      day = addDays(day, direction);
    }
    return day;
  }

  protected readonly cursorColumn = linkedSignal<number>(() => {
    // The first column of the day the cursor is on, until the keyboard or a click picks another.
    const day = this.cursor();
    return Math.max(
      0,
      this.columns().findIndex((column) => isSameDay(column.day, day)),
    );
  });
  protected readonly cursorAllDay = signal(false);
  protected readonly selection = signal<Selection | null>(null);
  private selectionAnchor: Selection | null = null;

  protected readonly cursorKey = computed(() =>
    this.isTimeGrid()
      ? this.cursorAllDay()
        ? toDateKey(this.cursor())
        : slotKey(
            snapDown(
              this.cursor(),
              this.step(),
              this.fromMinutes(),
              this.toMinutes(),
            ),
          )
      : toDateKey(this.cursor()),
  );

  protected isCursorSlot(cell: SlotCell): boolean {
    return (
      !this.cursorAllDay() &&
      cell.key === this.cursorKey() &&
      cell.column === this.clampColumn(this.cursorColumn())
    );
  }

  private clampColumn(column: number): number {
    return Math.min(
      Math.max(column, 0),
      Math.max(this.columns().length - 1, 0),
    );
  }

  protected isSelectedSlot(cell: SlotCell, rowMinutes: number): boolean {
    const selection = this.selectionShown();
    if (!selection || selection.allDay || selection.column !== cell.column) {
      return false;
    }
    const column = this.columns()[cell.column];
    if (!column) {
      return false;
    }
    const start = atMinutes(column.day, rowMinutes);
    return (
      start.getTime() >= selection.start.getTime() &&
      start.getTime() < selection.end.getTime()
    );
  }

  /** The cells highlighted: not while the draft block stands for the range being dragged. */
  private selectionShown(): Selection | null {
    return this.draftOccurrence() && this.drag()?.mode === 'select'
      ? null
      : this.selection();
  }

  protected isSelectedDay(date: Date, column = -1): boolean {
    const selection = this.selectionShown();
    return (
      !!selection &&
      selection.allDay &&
      (column < 0 || selection.column === column) &&
      date.getTime() >= selection.start.getTime() &&
      date.getTime() < selection.end.getTime()
    );
  }

  // --- Pointer and drag --------------------------------------------------------------------------

  protected readonly drag = signal<DragState | null>(null);
  private suppressClick = false;
  private holdTimer: ReturnType<typeof setTimeout> | null = null;
  private holdOrigin: { x: number; y: number } | null = null;

  /**
   * The cell under `target`. With `y` (a pointer position) a slot is read finer than its row when
   * `snapMinutes` is smaller than the row, or rounded down to it when it is larger.
   */
  private cellOf(
    target: EventTarget | null,
    y?: number,
  ): { start: Date; column: number; allDay: boolean } | null {
    const element = (target as Element | null)?.closest?.('[data-cell]');
    const key = element?.getAttribute('data-start');
    if (!element || !key || !this.host.nativeElement.contains(element)) {
      return null;
    }
    const date = key.includes('T')
      ? parseSlotKey(key)
      : new Date(
          Number(key.slice(0, 4)),
          Number(key.slice(5, 7)) - 1,
          Number(key.slice(8, 10)),
        );
    if (!date) {
      return null;
    }
    let start = date;
    const snap = this.snap();
    if (y !== undefined && key.includes('T') && snap !== this.step()) {
      const rect = element.getBoundingClientRect();
      if (rect.height > 0) {
        const fraction = Math.min(
          0.999,
          Math.max(0, (y - rect.top) / rect.height),
        );
        const minutes = minutesOfDay(date) + fraction * this.step();
        start = atMinutes(date, Math.floor(minutes / snap) * snap);
      }
    }
    return {
      start,
      column: Number(element.getAttribute('data-col') ?? 0),
      allDay: !key.includes('T'),
    };
  }

  private resourceAt(column: number): string | null {
    return this.columns()[column]?.resource?.id ?? null;
  }

  private ctxHold: ReturnType<typeof setTimeout> | null = null;
  private ctxHoldOrigin: { x: number; y: number } | null = null;
  private ctxHoldAt = 0;

  /** A touch held still for half a second asks for the menu; one that moves first is a drag. */
  private startContextHold(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !this.contextMenus()) {
      return;
    }
    this.ctxHoldOrigin = { x: event.clientX, y: event.clientY };
    const element = event.target as Element | null;
    this.ctxHold = setTimeout(() => {
      this.ctxHold = null;
      if (this.gone || this.drag()?.moved) {
        return;
      }
      const target = this.contextTargetAt(
        element,
        event,
        event.clientX,
        event.clientY,
      );
      if (!target) {
        return;
      }
      this.cancelDrag();
      this.ctxHoldAt = Date.now();
      this.suppressClick = true;
      this.later(() => (this.suppressClick = false), 400);
      this.dispatchContext(target);
    }, 500);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.startContextHold(event);
    if (
      !this.editable() ||
      (event.pointerType === 'mouse' && event.button !== 0)
    ) {
      return;
    }
    const target = event.target as Element | null;
    const eventElement = target?.closest?.('[data-event]');
    const begin = () => this.beginDrag(event, target, eventElement ?? null);
    if (event.pointerType === 'touch') {
      this.holdOrigin = { x: event.clientX, y: event.clientY };
      this.holdTimer = setTimeout(() => {
        this.holdTimer = null;
        begin();
      }, TOUCH_HOLD_MS);
      return;
    }
    begin();
  }

  private beginDrag(
    event: PointerEvent,
    target: Element | null,
    eventElement: Element | null,
  ): void {
    // The pointer of a touch is captured by the element it began on; let the cells under it hear it.
    try {
      (target as HTMLElement | null)?.releasePointerCapture?.(event.pointerId);
    } catch {
      /* not captured */
    }
    if (eventElement) {
      const occurrence = this.byKey().get(
        eventElement.getAttribute('data-event') ?? '',
      );
      if (!occurrence || occurrence.disabled) {
        return;
      }
      const handle = target
        ?.closest?.('[data-handle]')
        ?.getAttribute('data-handle');
      const lock = this.lockOf(occurrence) ?? '';
      if (handle ? lock.includes('resize') : lock.includes('move')) {
        return;
      }
      const timeGrid = this.isTimeGrid();
      const rect = (eventElement as HTMLElement).getBoundingClientRect();
      let grab = 0;
      if (!handle && timeGrid && !occurrence.allDay && rect.height > 0) {
        const length =
          (occurrence.end.getTime() - occurrence.start.getTime()) / 60_000;
        grab =
          Math.floor(
            (((event.clientY - rect.top) / rect.height) * length) / this.snap(),
          ) * this.snap();
      } else if (!handle && !timeGrid && rect.width > 0) {
        const days = Math.max(
          1,
          andesDaysBetween(
            occurrence.start,
            lastDayOf(occurrence.start, occurrence.end),
          ) + 1,
        );
        const fraction = (event.clientX - rect.left) / rect.width;
        grab = Math.min(
          days - 1,
          Math.max(
            0,
            Math.floor((this.isRtl() ? 1 - fraction : fraction) * days),
          ),
        );
      }
      this.drag.set({
        mode:
          handle === 'start'
            ? 'resize-start'
            : handle === 'end'
              ? 'resize-end'
              : 'move',
        pointerId: event.pointerId,
        occurrence,
        anchor: occurrence.start,
        column: this.columnOf(occurrence),
        allDay: occurrence.allDay,
        grab,
        active: false,
        originX: event.clientX,
        originY: event.clientY,
        moved: false,
        start: occurrence.start,
        end: occurrence.end,
        resourceId: occurrence.resourceId,
      });
      return;
    }
    const cell = this.cellOf(target, event.clientY);
    if (!cell) {
      return;
    }
    this.drag.set({
      mode: 'select',
      pointerId: event.pointerId,
      occurrence: null,
      anchor: cell.start,
      column: cell.column,
      allDay: cell.allDay,
      grab: 0,
      active: true,
      originX: event.clientX,
      originY: event.clientY,
      moved: false,
      start: cell.start,
      end: cell.allDay
        ? addDays(cell.start, 1)
        : addMinutes(cell.start, this.snap()),
      resourceId: this.resourceAt(cell.column),
    });
  }

  private columnOf(occurrence: AndesCalendarOccurrence): number {
    const index = this.columns().findIndex(
      (column) =>
        column.resource?.id === occurrence.resourceId &&
        isSameDay(column.day, occurrence.start),
    );
    return Math.max(index, 0);
  }

  protected onPointerOver(event: PointerEvent): void {
    this.trackHover(event);
    this.applyPointer(event.target, event.clientX, event.clientY, event);
  }

  /**
   * Reads the cell under the pointer into the drag. A mouse or pen drag begins only after the
   * pointer has gone `DRAG_SLOP` pixels from where it went down; a touch drag began with its long press.
   */
  private applyPointer(
    target: EventTarget | null,
    x: number,
    y: number,
    event: { pointerId: number; pointerType: string },
  ): void {
    const drag = this.drag();
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    if (
      event.pointerType !== 'touch' &&
      !drag.moved &&
      Math.hypot(x - drag.originX, y - drag.originY) < DRAG_SLOP
    ) {
      return;
    }
    const cell = this.cellOf(target, y);
    if (!cell) {
      return;
    }
    const next = this.guard(this.updateDrag({ ...drag, active: true }, cell));
    if (
      !drag.active ||
      next.moved !== drag.moved ||
      next.column !== drag.column ||
      next.resourceId !== drag.resourceId ||
      next.start.getTime() !== drag.start.getTime() ||
      next.end.getTime() !== drag.end.getTime()
    ) {
      this.drag.set(next);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const drag = this.drag();
    if (
      drag &&
      !drag.active &&
      drag.pointerId === event.pointerId &&
      (Math.abs(event.clientX - drag.originX) >= DRAG_SLOP ||
        Math.abs(event.clientY - drag.originY) >= DRAG_SLOP)
    ) {
      // From here the dragged event stops catching the pointer, so the cell under it is seen.
      this.drag.set({ ...drag, active: true });
    }
    if (drag && drag.pointerId === event.pointerId) {
      this.pointer = { x: event.clientX, y: event.clientY, event };
      if (drag.active || this.drag()?.active) {
        this.applyPointer(event.target, event.clientX, event.clientY, event);
        this.startAutoScroll();
      }
    }
    if (
      this.ctxHold &&
      this.ctxHoldOrigin &&
      (Math.abs(event.clientX - this.ctxHoldOrigin.x) > TOUCH_SLOP ||
        Math.abs(event.clientY - this.ctxHoldOrigin.y) > TOUCH_SLOP)
    ) {
      clearTimeout(this.ctxHold);
      this.ctxHold = null;
    }
    if (this.holdTimer && this.holdOrigin) {
      if (
        Math.abs(event.clientX - this.holdOrigin.x) > TOUCH_SLOP ||
        Math.abs(event.clientY - this.holdOrigin.y) > TOUCH_SLOP
      ) {
        this.clearHold();
      }
    }
  }

  private pointer: {
    x: number;
    y: number;
    event: { pointerId: number; pointerType: string };
  } | null = null;
  private scrollFrame: number | null = null;

  /**
   * A drag near the edge of the grid scrolls it, faster the closer to the edge, until the pointer
   * leaves the zone or the drag ends; each frame reads the cell that comes under the pointer.
   */
  private startAutoScroll(): void {
    const doc = this.host.nativeElement.ownerDocument;
    const view = doc.defaultView;
    if (this.scrollFrame !== null || !view?.requestAnimationFrame) {
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      this.scrollFrame = null;
      const drag = this.drag();
      const pointer = this.pointer;
      const scroller =
        this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
          '[data-scroll]',
        );
      if (!drag?.active || !pointer || !scroller) {
        return;
      }
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      const rect = scroller.getBoundingClientRect();
      // The hour column and the heads cover the start edge and the top of the grid.
      const gutter =
        scroller.querySelector<HTMLElement>('.andes-event-calendar__hour')
          ?.offsetWidth ?? 0;
      const head =
        scroller.querySelector<HTMLElement>('.andes-event-calendar__header')
          ?.offsetHeight ?? 0;
      const rtl = this.isRtl();
      const speed = (distance: number) =>
        SCROLL_SPEED *
        Math.min(1, Math.max(0, (SCROLL_EDGE - distance) / SCROLL_EDGE)) ** 2;
      // Physical edges: the hour column covers the start side, so the zone begins beyond it.
      const left = rtl ? rect.left : rect.left + gutter;
      const right = rtl ? rect.right - gutter : rect.right;
      const dx = (speed(right - pointer.x) - speed(pointer.x - left)) * seconds;
      const dy =
        (speed(rect.bottom - pointer.y) -
          speed(pointer.y - (rect.top + head))) *
        seconds;
      if (dx || dy) {
        scroller.scrollLeft += dx;
        scroller.scrollTop += dy;
        const under = doc.elementFromPoint?.(pointer.x, pointer.y) ?? null;
        this.applyPointer(under, pointer.x, pointer.y, pointer.event);
        this.scrollFrame = view.requestAnimationFrame(tick);
        return;
      }
      // Not at an edge now: look again next frame while the drag lasts.
      this.scrollFrame = view.requestAnimationFrame(tick);
    };
    this.scrollFrame = view.requestAnimationFrame(tick);
  }

  private stopAutoScroll(): void {
    if (this.scrollFrame !== null) {
      this.host.nativeElement.ownerDocument.defaultView?.cancelAnimationFrame(
        this.scrollFrame,
      );
    }
    this.scrollFrame = null;
    this.pointer = null;
  }

  private clearHold(): void {
    if (this.ctxHold) {
      clearTimeout(this.ctxHold);
    }
    this.ctxHold = null;
    this.ctxHoldOrigin = null;
    if (this.holdTimer) {
      clearTimeout(this.holdTimer);
    }
    this.holdTimer = null;
    this.holdOrigin = null;
  }

  /** The drag after the pointer reached `cell`. */
  private updateDrag(
    drag: DragState,
    cell: { start: Date; column: number; allDay: boolean },
  ): DragState {
    const step = this.snap();
    const timeGrid = this.isTimeGrid();
    const occurrence = drag.occurrence;

    if (drag.mode === 'select') {
      // A selection stays in the column it began in, and in the row (all-day or timed) it began in.
      if (cell.allDay !== drag.allDay) {
        return drag;
      }
      const first =
        cell.start.getTime() < drag.anchor.getTime() ? cell.start : drag.anchor;
      const last =
        cell.start.getTime() < drag.anchor.getTime() ? drag.anchor : cell.start;
      const column = timeGrid ? drag.column : cell.column;
      return {
        ...drag,
        moved: drag.moved || cell.start.getTime() !== drag.anchor.getTime(),
        start: first,
        end: drag.allDay ? addDays(last, 1) : addMinutes(last, step),
        column,
      };
    }
    if (!occurrence) {
      return drag;
    }
    const length = occurrence.end.getTime() - occurrence.start.getTime();
    if (drag.mode === 'move') {
      let start: Date;
      if (occurrence.allDay || !timeGrid) {
        const day = addDays(startOfDay(cell.start), -drag.grab);
        start = occurrence.allDay
          ? day
          : new Date(
              day.getFullYear(),
              day.getMonth(),
              day.getDate(),
              occurrence.start.getHours(),
              occurrence.start.getMinutes(),
            );
      } else if (cell.allDay) {
        return drag;
      } else {
        start = addMinutes(cell.start, -drag.grab);
      }
      const end = occurrence.allDay
        ? addDays(start, andesDaysBetween(occurrence.start, occurrence.end))
        : new Date(start.getTime() + length);
      return {
        ...drag,
        moved:
          start.getTime() !== occurrence.start.getTime() ||
          (timeGrid && cell.column !== drag.column),
        start,
        end,
        resourceId:
          timeGrid && this.hasResources()
            ? this.resourceAt(cell.column)
            : occurrence.resourceId,
      };
    }
    if (drag.mode === 'resize-end') {
      const raw =
        occurrence.allDay || !timeGrid
          ? addDays(startOfDay(cell.start), 1)
          : addMinutes(cell.start, step);
      let end = raw;
      if (!occurrence.allDay && !timeGrid) {
        end = new Date(
          raw.getFullYear(),
          raw.getMonth(),
          raw.getDate() - 1,
          occurrence.end.getHours(),
          occurrence.end.getMinutes(),
        );
        end =
          end.getTime() <= occurrence.start.getTime()
            ? addMinutes(occurrence.start, step)
            : end;
      } else if (end.getTime() <= occurrence.start.getTime()) {
        end = occurrence.allDay
          ? addDays(occurrence.start, 1)
          : addMinutes(occurrence.start, step);
      }
      return {
        ...drag,
        moved: end.getTime() !== occurrence.end.getTime(),
        start: occurrence.start,
        end,
      };
    }
    // resize-start
    const raw =
      occurrence.allDay || !timeGrid ? startOfDay(cell.start) : cell.start;
    let start = raw;
    if (!occurrence.allDay && !timeGrid) {
      start = new Date(
        raw.getFullYear(),
        raw.getMonth(),
        raw.getDate(),
        occurrence.start.getHours(),
        occurrence.start.getMinutes(),
      );
    }
    if (start.getTime() >= occurrence.end.getTime()) {
      start = occurrence.allDay
        ? addDays(occurrence.end, -1)
        : addMinutes(occurrence.end, -step);
    }
    return {
      ...drag,
      moved: start.getTime() !== occurrence.start.getTime(),
      start,
      end: occurrence.end,
    };
  }

  protected onPointerUp(event: PointerEvent): void {
    this.clearHold();
    const drag = this.drag();
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    this.stopAutoScroll();
    this.drag.set(null);
    if (drag.moved) {
      // The click that follows the drag must not also open the event.
      this.suppressClick = true;
      this.later(() => (this.suppressClick = false), 0);
    }
    if (!drag.moved) {
      return;
    }
    if (drag.forbidden) {
      this.selection.set(null);
      this.announce(this.t().notAllowed);
      return;
    }
    if (drag.mode === 'select') {
      this.selection.set({
        start: drag.start,
        end: drag.end,
        allDay: drag.allDay,
        column: drag.column,
      });
      this.commitSelection();
      return;
    }
    if (drag.occurrence) {
      this.emitChange(
        drag.occurrence,
        drag.start,
        drag.end,
        drag.resourceId,
        drag.mode === 'move' ? 'move' : 'resize',
      );
    }
  }

  protected cancelDrag(): void {
    this.clearHold();
    this.stopAutoScroll();
    this.drag.set(null);
  }

  /** Escape during a drag puts the event back where it was: nothing is reported. */
  protected onEscape(): void {
    if (!this.drag()) {
      if (this.draft() && !this.editorState()) {
        this.discardDraft();
      }
      return;
    }
    this.cancelDrag();
    this.suppressClick = true;
    this.later(() => (this.suppressClick = false), 0);
  }

  // --- Hover -------------------------------------------------------------------------------------

  private hoveredKey: string | null = null;

  private hoverPayload(
    key: string | null,
    source: PointerEvent,
  ): AndesEventCalendarHover | null {
    const occurrence = key ? this.byKey().get(key) : undefined;
    return occurrence
      ? {
          event: occurrence.event,
          start: occurrence.start,
          end: occurrence.end,
          resource: this.resourceById(occurrence.resourceId),
          source,
        }
      : null;
  }

  /** `eventHover` when the pointer comes onto an event, `eventLeave` when it goes off (not while dragging). */
  private trackHover(event: PointerEvent): void {
    if (this.drag() || event.pointerType === 'touch') {
      return;
    }
    const key =
      (event.target as Element | null)
        ?.closest?.('[data-event]')
        ?.getAttribute('data-event') ?? null;
    if (key === this.hoveredKey) {
      return;
    }
    const left = this.hoverPayload(this.hoveredKey, event);
    this.hoveredKey = key;
    if (left) {
      this.eventLeave.emit(left);
    }
    const entered = this.hoverPayload(key, event);
    if (entered) {
      this.eventHover.emit(entered);
    }
  }

  protected onPointerLeave(event: PointerEvent): void {
    const left = this.hoverPayload(this.hoveredKey, event);
    this.hoveredKey = null;
    if (left) {
      this.eventLeave.emit(left);
    }
  }

  private emitChange(
    occurrence: AndesCalendarOccurrence,
    start: Date,
    end: Date,
    resourceId: string | null,
    source: 'move' | 'resize',
  ): void {
    if (this.isDraft(occurrence)) {
      // The draft is moved and resized like an event, but only the draft changes: no `eventChange`.
      if (
        !this.targetAllowed(
          source,
          null,
          start,
          end,
          resourceId,
          occurrence.allDay,
        )
      ) {
        this.announce(this.t().notAllowed);
        return;
      }
      this.updateDraft((draft) => ({ ...draft, start, end, resourceId }));
      this.announce(
        source === 'move'
          ? this.t().moved(
              this.t().untitled,
              this.whenText(start, end, occurrence.allDay),
            )
          : this.t().resized(
              this.t().untitled,
              this.whenText(start, end, occurrence.allDay),
            ),
      );
      return;
    }
    if (
      !this.targetAllowed(
        source,
        occurrence.event,
        start,
        end,
        resourceId,
        occurrence.allDay,
      )
    ) {
      this.announce(this.t().notAllowed);
      return;
    }
    const moved = movedEventTimes(occurrence, start, end);
    const times = {
      start: this.outDate(moved.start, occurrence.allDay),
      end: this.outDate(moved.end, occurrence.allDay),
    };
    const next: AndesCalendarEvent = {
      ...this.outEvent(occurrence.event),
      start: times.start,
      end: times.end,
      ...(resourceId !== null || occurrence.event.resourceId !== undefined
        ? { resourceId: resourceId ?? undefined }
        : {}),
    };
    this.eventChange.emit({
      event: next,
      start: times.start,
      end: times.end,
      resourceId,
      source,
      recurring: occurrence.recurring,
    });
    this.announce(
      source === 'move'
        ? this.t().moved(
            occurrence.event.title,
            this.whenText(start, end, occurrence.allDay),
          )
        : this.t().resized(
            occurrence.event.title,
            this.whenText(start, end, occurrence.allDay),
          ),
    );
  }

  // --- Clicks ------------------------------------------------------------------------------------

  protected onClick(event: MouseEvent): void {
    if (this.suppressClick) {
      return;
    }
    const target = event.target as Element | null;
    const more = target?.closest?.('[data-more]');
    if (more) {
      this.activateMore(
        more.getAttribute('data-more') ?? '',
        more as HTMLElement,
      );
      return;
    }
    const eventElement = target?.closest?.('[data-event]');
    if (eventElement) {
      const occurrence = this.byKey().get(
        eventElement.getAttribute('data-event') ?? '',
      );
      if (occurrence) {
        this.activateEvent(occurrence, event, eventElement as HTMLElement);
      }
      return;
    }
    const goto = target?.closest?.('[data-goto]');
    if (goto) {
      const key = goto.getAttribute('data-goto') ?? '';
      const day = new Date(
        Number(key.slice(0, 4)),
        Number(key.slice(5, 7)) - 1,
        Number(key.slice(8, 10)),
      );
      if (!Number.isNaN(day.getTime()) && !this.outOfRange(day)) {
        const wanted = goto.getAttribute('data-goto-view');
        const view = wanted === 'month' || wanted === 'week' ? wanted : 'day';
        this.navLinkClick.emit({ date: day, view });
        if (view !== 'week' || this.view() !== 'week') {
          this.date.set(day);
        }
        if (view !== 'week' || this.shownViews().includes('week')) {
          this.setView(view);
        }
      }
      return;
    }
    const cell = this.cellOf(target, event.clientY);
    if (cell && !this.outOfRange(cell.start)) {
      this.dateClick.emit({
        date: cell.start,
        allDay: cell.allDay,
        resourceId: this.isTimeGrid() ? this.resourceAt(cell.column) : null,
        view: this.view(),
        source: event,
      });
      this.cursor.set(cell.start);
      this.cursorColumn.set(cell.column);
      this.cursorAllDay.set(cell.allDay && this.isTimeGrid());
      this.selection.set(null);
      if (
        startOfDay(cell.start).getTime() !==
        startOfDay(this.current()).getTime()
      ) {
        this.date.set(startOfDay(cell.start));
        this.cursor.set(cell.start);
      }
    }
  }

  protected onDoubleClick(event: MouseEvent): void {
    if (
      !this.editable() ||
      (event.target as Element | null)?.closest?.('[data-event]')
    ) {
      return;
    }
    const cell = this.cellOf(event.target, event.clientY);
    if (!cell || this.outOfRange(cell.start)) {
      return;
    }
    this.selection.set({
      start: cell.start,
      end: cell.allDay
        ? addDays(cell.start, 1)
        : addMinutes(cell.start, this.snap()),
      allDay: cell.allDay,
      column: cell.column,
    });
    this.commitSelection();
  }

  private activateEvent(
    occurrence: AndesCalendarOccurrence,
    source: MouseEvent | KeyboardEvent,
    element: HTMLElement | null,
  ): void {
    if (this.isDraft(occurrence)) {
      // The draft is not an event yet: it only brings its quick popover back.
      if (!this.isPreview(occurrence)) {
        this.detailState.set(null);
        this.moreState.set(null);
        this.draftPopover.set(true);
        this.measureSoon(true);
      }
      return;
    }
    this.eventClick.emit({
      event: this.outEvent(occurrence.event),
      start: this.outDate(occurrence.start, occurrence.allDay),
      end: this.outDate(occurrence.end, occurrence.allDay),
      resource: this.resourceById(occurrence.resourceId),
      source,
    });
    if (this.detail() === 'popover' && element) {
      // The same event again closes its detail; so does the click that already closed it.
      const closed = this.closedDetail;
      this.closedDetail = null;
      if (
        this.detailState()?.occurrence.key === occurrence.key ||
        (closed &&
          closed.key === occurrence.key &&
          Date.now() - closed.at < 500)
      ) {
        this.detailState.set(null);
        return;
      }
      const root = this.host.nativeElement.getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      this.detailState.set({
        occurrence,
        left: rect.left - root.left,
        top: rect.top - root.top,
        width: rect.width,
        height: rect.height,
      });
    }
  }

  private activateMore(key: string, element: HTMLElement | null): void {
    const date = new Date(
      Number(key.slice(0, 4)),
      Number(key.slice(5, 7)) - 1,
      Number(key.slice(8, 10)),
    );
    const items = this.eventsOn(date);
    if (this.moreLink() === 'day' || !element) {
      this.moreClick.emit({
        date,
        events: items.map((occurrence) => this.outEvent(occurrence.event)),
      });
      this.date.set(date);
      this.setView('day');
      return;
    }
    this.showMore(date, items, element);
  }

  /** Opens the popover that lists `items` of `date`, under `element`. */
  private showMore(
    date: Date,
    items: readonly AndesCalendarOccurrence[],
    element: HTMLElement | null,
  ): void {
    this.moreClick.emit({
      date,
      events: items.map((occurrence) => this.outEvent(occurrence.event)),
    });
    if (!element) {
      return;
    }
    const root = this.host.nativeElement.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    this.detailState.set(null);
    this.moreState.set({
      date,
      label: new Intl.DateTimeFormat(this.locale(), {
        dateStyle: 'full',
      }).format(date),
      items,
      left: rect.left - root.left,
      top: rect.top - root.top,
      width: rect.width,
      height: rect.height,
    });
  }

  protected readonly moreState = signal<MoreState | null>(null);

  /** The "+N more" popover, as a list of one (or none), like the detail. */
  protected readonly moreList = computed(() => {
    const state = this.moreState();
    return state ? [state] : [];
  });

  protected onMoreOpenChange(open: boolean, key?: number): void {
    const current = this.moreState();
    if (
      !open &&
      current &&
      (key === undefined || current.date.getTime() === key)
    ) {
      this.moreState.set(null);
    }
  }

  /** An event of the "+N more" popover was chosen: its details open where the popover was. */
  protected pickMore(
    occurrence: AndesCalendarOccurrence,
    event: MouseEvent,
  ): void {
    const element = event.currentTarget as HTMLElement | null;
    this.moreState.set(null);
    this.activateEvent(occurrence, event, element);
  }

  protected openMoreDay(): void {
    const state = this.moreState();
    this.moreState.set(null);
    if (state) {
      this.date.set(state.date);
      this.setView('day');
    }
  }

  // --- Navigation --------------------------------------------------------------------------------

  /** Moves to the previous period. */
  previous(): void {
    this.go(-1);
  }

  /** Moves to the next period. */
  next(): void {
    this.go(1);
  }

  /**
   * Starts a new event on the day shown, the way the "Add event" button does: at the next whole
   * hour when the day is today, else at the start of the working hours (9:00), for an hour.
   * Reports `slotSelect` and opens the editor. Does nothing unless the calendar is `editable`.
   */
  addEvent(): void {
    if (!this.editable()) {
      return;
    }
    const day = startOfDay(this.current());
    const today = isSameDay(day, this.todayDay());
    const opening = this.workWindow()?.from ?? 9 * 60;
    const minutes = Math.min(
      23 * 60,
      Math.max(
        0,
        today ? Math.ceil((minutesOfDay(this.now()) + 1) / 60) * 60 : opening,
      ),
    );
    const timeGrid = this.isTimeGrid();
    const dayColumns = timeGrid
      ? this.columns()
          .map((column, index) => ({ column, index }))
          .filter(({ column }) => isSameDay(column.day, day))
      : [];
    // The first free hour from there: no event over it in the column it goes in.
    const busy = (index: number, from: number): boolean => {
      const start = atMinutes(day, from).getTime();
      const end = start + 3_600_000;
      const resource = this.columns()[index]?.resource?.id;
      return this.shown().some(
        (occurrence) =>
          !occurrence.allDay &&
          !this.isDraft(occurrence) &&
          (!resource || occurrence.resourceId === resource) &&
          occurrence.start.getTime() < end &&
          occurrence.end.getTime() > start,
      );
    };
    let chosen = { index: dayColumns[0]?.index ?? -1, from: minutes };
    search: for (let from = minutes; from <= 23 * 60; from += 60) {
      for (const { index } of dayColumns.length
        ? dayColumns
        : [{ index: -1 }]) {
        if (!busy(index, from)) {
          chosen = { index: dayColumns.length ? index : -1, from };
          break search;
        }
      }
    }
    const start = atMinutes(day, chosen.from);
    this.selection.set({
      start,
      end: addMinutes(start, 60),
      allDay: false,
      column: timeGrid ? Math.max(0, chosen.index) : -1,
    });
    this.commitSelection();
  }

  /** Moves to the period that holds today. */
  goToday(): void {
    if (!this.canToday()) {
      return;
    }
    this.date.set(this.todayDay());
    this.cursor.set(this.todayDay());
  }

  /** Shows another view. */
  setView(view: AndesEventCalendarView): void {
    if (view !== this.view()) {
      this.view.set(view);
    }
  }

  private go(direction: 1 | -1): void {
    if (direction === 1 ? !this.canNext() : !this.canPrevious()) {
      return;
    }
    const next = andesStepView(
      this.view(),
      this.current(),
      direction,
      this.dayCount(),
    );
    this.date.set(startOfDay(next));
    this.cursor.set(next);
    this.selection.set(null);
  }

  protected readonly toolbarContext =
    computed<AndesEventCalendarToolbarContext>(() => ({
      $implicit: this.title(),
      title: this.title(),
      view: this.view(),
      date: this.current(),
      previous: () => this.previous(),
      next: () => this.next(),
      today: () => this.goToday(),
      addEvent: () => this.addEvent(),
      setView: (view) => this.setView(view),
    }));

  // --- Keyboard ----------------------------------------------------------------------------------

  private isRtl(): boolean {
    const element = this.host.nativeElement;
    const dir = element.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
    if (dir) {
      return dir === 'rtl';
    }
    const view = element.ownerDocument.defaultView;
    return view?.getComputedStyle(element).direction === 'rtl';
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.droppable() && this.dropper.armed() && this.onExternalKey(event)) {
      return;
    }
    if (this.contextFromKeyboard(event) || this.clipboardKey(event)) {
      return;
    }
    const target = event.target as Element | null;
    const eventElement = target?.closest?.('[data-event]');
    if (eventElement) {
      this.onEventKey(event, eventElement as HTMLElement);
      return;
    }
    if (target?.closest?.('[data-more]') || target?.closest?.('[data-goto]')) {
      return;
    }
    const cell = target?.closest?.('[data-cell]');
    if (!cell) {
      return;
    }
    this.onCellKey(event);
  }

  private onEventKey(event: KeyboardEvent, element: HTMLElement): void {
    const occurrence = this.byKey().get(
      element.getAttribute('data-event') ?? '',
    );
    if (!occurrence) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.activateEvent(occurrence, event, element);
      return;
    }
    if (event.key === 'Escape') {
      this.detailState.set(null);
      if (this.isDraft(occurrence)) {
        this.discardDraft();
      }
      return;
    }
    if (
      (event.key === 'Delete' || event.key === 'Backspace') &&
      this.canEdit(occurrence)
    ) {
      event.preventDefault();
      if (this.isDraft(occurrence)) {
        this.discardDraft();
        return;
      }
      this.eventDelete.emit({ event: this.outEvent(occurrence.event) });
      return;
    }
    if (!event.altKey || !this.canEdit(occurrence)) {
      return;
    }
    const lock = this.lockOf(occurrence) ?? '';
    if (event.shiftKey ? lock.includes('resize') : lock.includes('move')) {
      return;
    }
    const timeGrid = this.isTimeGrid();
    const rtl = this.isRtl() ? -1 : 1;
    let days = 0;
    let minutes = 0;
    switch (event.key) {
      case 'ArrowLeft':
        days = -1 * rtl;
        break;
      case 'ArrowRight':
        days = 1 * rtl;
        break;
      case 'ArrowUp':
        if (timeGrid && !occurrence.allDay) {
          minutes = -this.snap();
        } else {
          days = -7;
        }
        break;
      case 'ArrowDown':
        if (timeGrid && !occurrence.allDay) {
          minutes = this.snap();
        } else {
          days = 7;
        }
        break;
      default:
        return;
    }
    event.preventDefault();
    if (event.shiftKey) {
      // Resize: the end moves (the length changes), the start stays; with Ctrl the start moves instead.
      const timed = timeGrid && !occurrence.allDay;
      const delta = timed ? Math.sign(minutes) : Math.sign(days);
      if (event.ctrlKey) {
        const start = occurrence.allDay
          ? addDays(occurrence.start, delta)
          : timed
            ? addMinutes(occurrence.start, delta * this.snap())
            : shiftDays(occurrence.start, delta);
        if (delta === 0 || start.getTime() >= occurrence.end.getTime()) {
          return;
        }
        this.emitChange(
          occurrence,
          start,
          occurrence.end,
          occurrence.resourceId,
          'resize',
        );
        this.focusEventSoon(occurrence.key);
        return;
      }
      const end = occurrence.allDay
        ? addDays(occurrence.end, delta)
        : timed
          ? addMinutes(occurrence.end, delta * this.snap())
          : shiftDays(occurrence.end, delta);
      if (end.getTime() <= occurrence.start.getTime()) {
        return;
      }
      this.emitChange(
        occurrence,
        occurrence.start,
        end,
        occurrence.resourceId,
        'resize',
      );
      return;
    }
    const start = occurrence.allDay
      ? addDays(occurrence.start, days)
      : addMinutes(shiftDays(occurrence.start, days), minutes);
    const end = occurrence.allDay
      ? addDays(start, andesDaysBetween(occurrence.start, occurrence.end))
      : new Date(
          start.getTime() +
            (occurrence.end.getTime() - occurrence.start.getTime()),
        );
    this.emitChange(occurrence, start, end, occurrence.resourceId, 'move');
    this.focusEventSoon(occurrence.key);
  }

  private onCellKey(event: KeyboardEvent): void {
    const view = this.view();
    const timeGrid = this.isViewTimeGrid(view);
    const rtl = this.isRtl() ? -1 : 1;
    // The key belongs to the cell it was pressed on, which is where the cursor must start.
    const origin = this.cellOf(event.target);
    if (origin) {
      this.cursor.set(origin.start);
      this.cursorColumn.set(origin.column);
      this.cursorAllDay.set(origin.allDay && timeGrid);
    }
    const cursor = this.cursor();
    let next: Date;
    let column = this.cursorColumn();
    let allDay = this.cursorAllDay();
    const columns = this.columns();
    const step = this.step();

    const key = event.key;
    if (key === 'PageUp' || key === 'PageDown') {
      event.preventDefault();
      this.go(key === 'PageUp' ? -1 : 1);
      this.focusCursorSoon();
      return;
    }
    if (key === 'Escape') {
      this.selection.set(null);
      this.selectionAnchor = null;
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (this.editable()) {
        if (!this.selection()) {
          this.selection.set({
            start:
              timeGrid && !allDay
                ? snapDown(cursor, step, this.fromMinutes(), this.toMinutes())
                : startOfDay(cursor),
            end:
              timeGrid && !allDay
                ? addMinutes(
                    snapDown(
                      cursor,
                      step,
                      this.fromMinutes(),
                      this.toMinutes(),
                    ),
                    step,
                  )
                : addDays(startOfDay(cursor), 1),
            allDay: !timeGrid || allDay,
            column,
          });
        }
        this.commitSelection();
      } else if (!timeGrid && view !== 'agenda') {
        this.date.set(startOfDay(cursor));
        this.setView('day');
      }
      return;
    }

    if (timeGrid) {
      const lastColumn = columns.length - 1;
      switch (key) {
        case 'ArrowLeft':
          column = Math.max(0, column - rtl);
          next = cursor;
          break;
        case 'ArrowRight':
          column = Math.min(lastColumn, column + rtl);
          next = cursor;
          break;
        case 'ArrowUp':
          if (allDay) {
            return;
          }
          if (
            minutesOfDay(cursor) - step < this.fromMinutes() &&
            this.allDayRow().lanes >= 0
          ) {
            allDay = true;
            next = cursor;
          } else {
            next = addMinutes(cursor, -step);
          }
          break;
        case 'ArrowDown':
          if (allDay) {
            allDay = false;
            next = atMinutes(cursor, this.fromMinutes());
          } else if (minutesOfDay(cursor) + step >= this.toMinutes()) {
            next = cursor;
          } else {
            next = addMinutes(cursor, step);
          }
          break;
        case 'Home':
          column = event.ctrlKey ? 0 : column - (column % this.groupSize());
          next = event.ctrlKey ? atMinutes(cursor, this.fromMinutes()) : cursor;
          break;
        case 'End':
          column = event.ctrlKey
            ? lastColumn
            : Math.min(
                lastColumn,
                column - (column % this.groupSize()) + this.groupSize() - 1,
              );
          next = event.ctrlKey
            ? atMinutes(cursor, this.toMinutes() - step)
            : cursor;
          break;
        default:
          return;
      }
      event.preventDefault();
      column = this.clampColumn(column);
      const day = columns[column]?.day ?? cursor;
      const moved = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate(),
        next.getHours(),
        next.getMinutes(),
      );
      this.moveCursor(moved, column, allDay, event.shiftKey);
      return;
    }

    switch (key) {
      case 'ArrowLeft':
        next = this.skipHidden(addDays(cursor, -rtl), -rtl as 1 | -1);
        break;
      case 'ArrowRight':
        next = this.skipHidden(addDays(cursor, rtl), rtl);
        break;
      case 'ArrowUp':
        next = addDays(cursor, view === 'year' ? -7 : -7);
        break;
      case 'ArrowDown':
        next = addDays(cursor, 7);
        break;
      case 'Home':
        next = this.skipHidden(startOfWeek(cursor, this.firstDay()), 1);
        break;
      case 'End':
        next = this.skipHidden(
          addDays(startOfWeek(cursor, this.firstDay()), 6),
          -1,
        );
        break;
      default:
        return;
    }
    event.preventDefault();
    this.moveCursor(startOfDay(next), 0, false, event.shiftKey);
  }

  private moveCursor(
    next: Date,
    column: number,
    allDay: boolean,
    extend: boolean,
  ): void {
    const timeGrid = this.isTimeGrid();
    if (extend && this.editable()) {
      const anchor =
        this.selectionAnchor ??
        ({
          start: this.cursor(),
          end: this.cursor(),
          allDay: !timeGrid || this.cursorAllDay(),
          column: this.cursorColumn(),
        } satisfies Selection);
      this.selectionAnchor = anchor;
      const first =
        next.getTime() < anchor.start.getTime() ? next : anchor.start;
      const last =
        next.getTime() < anchor.start.getTime() ? anchor.start : next;
      const isDay = !timeGrid || allDay;
      this.selection.set({
        start: isDay ? startOfDay(first) : first,
        end: isDay
          ? addDays(startOfDay(last), 1)
          : addMinutes(last, this.step()),
        allDay: isDay,
        column: timeGrid ? anchor.column : 0,
      });
      this.announce(
        this.t().selected(
          this.whenText(
            this.selection()?.start ?? next,
            this.selection()?.end ?? next,
            isDay,
          ),
        ),
      );
      column = timeGrid ? anchor.column : 0;
    } else {
      this.selectionAnchor = null;
      this.selection.set(null);
    }
    const dayChanged =
      startOfDay(next).getTime() !== startOfDay(this.current()).getTime();
    if (dayChanged && (!timeGrid || this.view() === 'day')) {
      this.date.set(startOfDay(next));
    } else if (dayChanged && timeGrid) {
      const week =
        this.view() === 'days'
          ? this.range()
          : andesRangeOfView('week', this.current(), this.firstDay());
      if (
        next.getTime() < week.from.getTime() ||
        next.getTime() >= week.to.getTime()
      ) {
        this.date.set(startOfDay(next));
      }
    }
    this.cursor.set(next);
    this.cursorColumn.set(column);
    this.cursorAllDay.set(allDay);
    this.focusCursorSoon();
  }

  protected onFocusIn(event: FocusEvent): void {
    const target = event.target as Element | null;
    if (target?.closest?.('[data-event]')) {
      return;
    }
    const cell = this.cellOf(target);
    if (cell) {
      this.cursor.set(cell.start);
      this.cursorColumn.set(cell.column);
      this.cursorAllDay.set(cell.allDay && this.isTimeGrid());
    }
  }

  private focusCursorSoon(): void {
    afterNextRender(
      () => {
        const root = this.viewRoot()?.nativeElement;
        const key = this.cursorKey();
        const selector = `[data-cell][data-start="${key}"]`;
        const cells = Array.from(
          root?.querySelectorAll<HTMLElement>(selector) ?? [],
        );
        const view = this.view();
        const column = this.clampColumn(this.cursorColumn());
        const match = this.isViewTimeGrid(view)
          ? cells.find(
              (cell) =>
                Number(cell.getAttribute('data-col')) === column &&
                cell.hasAttribute('data-allday') === this.cursorAllDay(),
            )
          : cells[0];
        match?.focus({ preventScroll: false });
      },
      { injector: this.injector },
    );
  }

  private focusEventSoon(key: string): void {
    afterNextRender(
      () => {
        this.viewRoot()
          ?.nativeElement.querySelector<HTMLElement>(`[data-event="${key}"]`)
          ?.focus();
      },
      { injector: this.injector },
    );
  }

  private readonly injector = inject(Injector);

  // --- Selection to editor -----------------------------------------------------------------------

  private commitSelection(): void {
    const selection = this.selection();
    if (!selection) {
      return;
    }
    if (
      !this.targetAllowed(
        'select',
        null,
        selection.start,
        selection.end,
        this.resourceAt(selection.column),
        selection.allDay,
      )
    ) {
      this.selection.set(null);
      this.selectionAnchor = null;
      this.announce(this.t().notAllowed);
      return;
    }
    this.slotSelect.emit({
      start: this.outDate(selection.start, selection.allDay),
      end: this.outDate(selection.end, selection.allDay),
      allDay: selection.allDay,
      resourceId: this.resourceAt(selection.column),
    });
    this.announce(
      this.t().selected(
        this.whenText(selection.start, selection.end, selection.allDay),
      ),
    );
    if (this.editor() === 'dialog' && this.createMode() === 'draft') {
      // A draft stays in the grid with its quick popover; the selection is it now.
      this.selection.set(null);
      this.selectionAnchor = null;
      this.setDraft({
        title: '',
        start: selection.start,
        end: selection.end,
        allDay: selection.allDay,
        color: null,
        resourceId: this.resourceAt(selection.column),
        recurrence: null,
      });
      return;
    }
    if (this.editor() === 'dialog') {
      this.openEditor({
        draft: {
          id: null,
          title: '',
          start: selection.start,
          end: selection.end,
          allDay: selection.allDay,
          color: null,
          resourceId: this.resourceAt(selection.column),
          recurrence: null,
        },
        original: null,
      });
    }
  }

  // --- Detail popover and editor ------------------------------------------------------------------

  protected readonly detailState = signal<DetailState | null>(null);
  protected readonly editorState = signal<EditorState | null>(null);

  protected readonly detailContext =
    computed<AndesEventCalendarDetailContext | null>(() => {
      const state = this.detailState();
      if (!state) {
        return null;
      }
      const occurrence = state.occurrence;
      return {
        $implicit: occurrence.event,
        start: occurrence.start,
        end: occurrence.end,
        allDay: occurrence.allDay,
        resource: this.resourceById(occurrence.resourceId),
        close: () => this.detailState.set(null),
      };
    });

  protected readonly detailWhen = computed(() => {
    const state = this.detailState();
    return state
      ? this.whenText(
          state.occurrence.start,
          state.occurrence.end,
          state.occurrence.allDay,
          true,
        )
      : '';
  });

  protected readonly detailRepeat = computed(() => {
    const rule = this.detailState()?.occurrence.event.recurrence;
    return rule
      ? andesDescribeRecurrence(rule, {
          locale: this.locale(),
          start: this.detailState()?.occurrence.start,
        })
      : null;
  });

  /** The one detail open, as a list of one (or none): a new event is a new popover, never a stale one reopened. */
  protected readonly detailList = computed(() => {
    const state = this.detailState();
    return state ? [state] : [];
  });

  /** The detail of an event was closed (outside click, Escape): not the one open now? Then it is stale news. */
  protected onDetailOpenChange(open: boolean, key?: string): void {
    if (open) {
      return;
    }
    const current = this.detailState();
    if (!current || (key !== undefined && current.occurrence.key !== key)) {
      return;
    }
    this.detailState.set(null);
    // The click that closed it may be the click on the event itself: it must not open it again.
    this.closedDetail = { key: current.occurrence.key, at: Date.now() };
    // Escape (not a pointer) gives the focus back to the event.
    if (Date.now() - this.pointerDownAt > 400) {
      this.focusEventSoon(current.occurrence.key);
    }
  }

  private closedDetail: { key: string; at: number } | null = null;
  private pointerDownAt = 0;

  protected notePointerDown(event?: Event): void {
    this.pointerDownAt = Date.now();
    if (!this.draft() || (event as MouseEvent | undefined)?.button) {
      return;
    }
    // A press anywhere but on the draft, its popover or the pickers it opened throws the draft away.
    const target = event?.target as Element | null;
    if (
      target?.closest?.(`[data-event="${DRAFT_EVENT_ID}"]`) ||
      target?.closest?.('.cdk-overlay-container')
    ) {
      return;
    }
    this.discardDraft();
  }

  protected editFromDetail(): void {
    const state = this.detailState();
    this.detailState.set(null);
    if (state) {
      this.openEdit(state.occurrence);
    }
  }

  protected deleteFromDetail(): void {
    const state = this.detailState();
    this.detailState.set(null);
    if (state) {
      this.eventDelete.emit({ event: this.outEvent(state.occurrence.event) });
    }
  }

  private openEdit(occurrence: AndesCalendarOccurrence): void {
    const times = resolveEventTimes(occurrence.event, this.step()) ?? {
      start: occurrence.start,
      end: occurrence.end,
      allDay: occurrence.allDay,
    };
    this.openEditor({
      draft: {
        id: occurrence.event.id,
        title: occurrence.event.title,
        start: times.start,
        end: times.end,
        allDay: times.allDay,
        color: occurrence.event.color ?? null,
        resourceId: occurrence.event.resourceId ?? null,
        recurrence: occurrence.event.recurrence ?? null,
      },
      original: occurrence,
    });
  }

  private openEditor(state: EditorState): void {
    if (this.editor() !== 'dialog') {
      return;
    }
    this.editorState.set(state);
  }

  protected onEditorOpenChange(open: boolean): void {
    if (!open) {
      this.editorState.set(null);
      this.selection.set(null);
      this.selectionAnchor = null;
    }
  }

  protected closeEditor(): void {
    this.onEditorOpenChange(false);
  }

  protected saveEditor(draft: AndesEventCalendarDraft): void {
    const state = this.editorState();
    this.closeEditor();
    const outStart = this.outDate(draft.start, draft.allDay);
    const outEnd = this.outDate(draft.end, draft.allDay);
    const base = {
      title: draft.title,
      start: outStart,
      end: outEnd,
      allDay: draft.allDay,
      ...(draft.color ? { color: draft.color } : {}),
      ...(draft.resourceId ? { resourceId: draft.resourceId } : {}),
      ...(draft.recurrence ? { recurrence: draft.recurrence } : {}),
    };
    if (!state?.original || draft.id === null) {
      this.emitCreate(draft, draft.start, draft.end, true);
      return;
    }
    const event: AndesCalendarEvent = {
      ...this.outEvent(state.original.event),
      ...base,
      color: draft.color ?? undefined,
      resourceId: draft.resourceId ?? undefined,
      recurrence: draft.recurrence ?? undefined,
    };
    this.eventChange.emit({
      event,
      start: outStart,
      end: outEnd,
      resourceId: draft.resourceId,
      source: 'editor',
      recurring: !!draft.recurrence,
    });
  }

  /** `eventCreate` for a new event, from the editor or from the quick popover of the draft. */
  private emitCreate(
    draft: AndesEventCalendarDraft,
    start: Date,
    end: Date,
    fromEditor = false,
  ): void {
    // The editor gives the dates the grid holds; the popover gives them already written out.
    const outStart = fromEditor
      ? this.outDate(start, draft.allDay)
      : draft.start;
    const outEnd = fromEditor ? this.outDate(end, draft.allDay) : draft.end;
    this.eventCreate.emit({
      event: {
        id: `event-${Date.now().toString(36)}-${nextEventId++}`,
        title: draft.title.trim(),
        start: outStart,
        end: outEnd,
        allDay: draft.allDay,
        ...(draft.color ? { color: draft.color } : {}),
        ...(draft.resourceId ? { resourceId: draft.resourceId } : {}),
        ...(draft.recurrence ? { recurrence: draft.recurrence } : {}),
      },
    });
    // The event is made: the draft that stood for it goes (the dialog had no draft of its own).
    if (fromEditor) {
      this.clearDraft();
    }
  }

  protected deleteFromEditor(): void {
    const state = this.editorState();
    this.closeEditor();
    if (state?.original) {
      this.eventDelete.emit({ event: this.outEvent(state.original.event) });
    }
  }

  protected readonly editorTitle = computed(() =>
    this.editorState()?.original ? this.t().editEvent : this.t().newEvent,
  );

  // --- Text ----------------------------------------------------------------------------------------

  protected readonly announcement = signal('');

  private announce(message: string): void {
    this.announcement.set(message);
  }

  protected resourceById(id: string | null): AndesCalendarResource | null {
    return this.resources().find((resource) => resource.id === id) ?? null;
  }

  /** "9:30 AM - 10:30 AM", "All day", "March 9 - March 11". */
  protected whenText(
    start: Date,
    end: Date,
    allDay: boolean,
    withDate = false,
  ): string {
    const locale = this.locale();
    if (allDay) {
      const last = addDays(end, -1);
      const day = new Intl.DateTimeFormat(locale, {
        dateStyle: withDate ? 'full' : 'medium',
      });
      return isSameDay(start, last)
        ? `${this.t().allDay}, ${day.format(start)}`
        : `${day.format(start)} - ${day.format(last)}`;
    }
    const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short' });
    const dateTime = new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    if (
      isSameDay(start, new Date(end.getTime() - 1)) ||
      end.getTime() === start.getTime()
    ) {
      const range = `${time.format(start)} - ${time.format(end)}`;
      return withDate
        ? `${new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(start)}, ${range}`
        : range;
    }
    return `${dateTime.format(start)} - ${dateTime.format(end)}`;
  }

  /**
   * The time column of the list for one day of an event: the start on its first day, "All day"
   * on the days between, "until" the end on its last day, the range of a one-day event.
   */
  protected timeOnDay(occurrence: AndesCalendarOccurrence, day: Date): string {
    if (occurrence.allDay) {
      return this.t().allDay;
    }
    const time = new Intl.DateTimeFormat(this.locale(), { timeStyle: 'short' });
    const last = new Date(occurrence.end.getTime() - 1);
    const startsToday = isSameDay(occurrence.start, day);
    const endsToday =
      isSameDay(last, day) ||
      occurrence.end.getTime() === occurrence.start.getTime();
    if (startsToday && endsToday) {
      return occurrence.end.getTime() === occurrence.start.getTime()
        ? time.format(occurrence.start)
        : time.formatRange(occurrence.start, occurrence.end);
    }
    if (startsToday) {
      return time.format(occurrence.start);
    }
    if (endsToday) {
      return this.t().until(time.format(occurrence.end));
    }
    return this.t().allDay;
  }

  protected eventTime(occurrence: AndesCalendarOccurrence): string {
    return this.whenText(occurrence.start, occurrence.end, occurrence.allDay);
  }

  protected eventLabel(occurrence: AndesCalendarOccurrence): string {
    if (this.isDraft(occurrence)) {
      return this.t().draftLabel(
        this.whenText(
          occurrence.start,
          occurrence.end,
          occurrence.allDay,
          true,
        ),
        this.resourceById(occurrence.resourceId)?.label ?? null,
      );
    }
    const title = occurrence.event.title || this.t().untitled;
    return this.t().eventLabel(
      title,
      this.whenText(occurrence.start, occurrence.end, occurrence.allDay, true),
      this.resourceById(occurrence.resourceId)?.label ?? null,
      occurrence.recurring,
    );
  }

  /**
   * What follows the drawn content in the name of an event. The default content already shows the title,
   * so only the rest is added; a template or a draft may show anything, so the whole label is.
   */
  protected nameRest(occurrence: AndesCalendarOccurrence): string {
    if (this.eventTemplate() || this.isDraft(occurrence)) {
      return `, ${this.eventLabel(occurrence)}`;
    }
    const rest = this.t().eventLabel(
      '',
      this.whenText(occurrence.start, occurrence.end, occurrence.allDay, true),
      this.resourceById(occurrence.resourceId)?.label ?? null,
      occurrence.recurring,
    );
    return `, ${rest}`;
  }

  /** The name of the week chip: the words it shows, then the week spelled out. */
  protected weekChipName(week: number): string {
    return `${this.t().weekNumber(week)}, ${this.t().weekLabel(week)}`;
  }

  /** The start time of a timed occurrence, short, for the month's one-line events. */
  protected shortTime(occurrence: AndesCalendarOccurrence): string {
    return new Intl.DateTimeFormat(this.locale(), {
      timeStyle: 'short',
    }).format(occurrence.start);
  }

  protected eventContext(
    occurrence: AndesCalendarOccurrence,
    time?: string,
    block?: PlacedBlock,
  ): AndesEventCalendarEventContext {
    // The room of a block: its height from the minutes and the hour (as drawn: less its air and border),
    // its width from the column and the share of it.
    const height = block
      ? Math.max(
          14,
          Math.round(
            ((block.endMinutes - block.startMinutes) / 60) * this.hourPx() - 4,
          ),
        )
      : null;
    const width =
      block && this.columnWidth() > 0
        ? (this.columnWidth() * block.span) / Math.max(block.columns, 1)
        : null;
    return {
      compact: height === null ? true : height <= COMPACT_HEIGHT,
      narrow: width !== null && width < NARROW_WIDTH,
      height,
      $implicit: occurrence.event,
      start: occurrence.start,
      end: occurrence.end,
      allDay: occurrence.allDay,
      resource: this.resourceById(occurrence.resourceId),
      view: this.view(),
      time: time ?? this.eventTime(occurrence),
    };
  }

  protected dayContext(day: MonthDay): AndesEventCalendarDayContext {
    return {
      $implicit: day.date,
      today: day.today,
      outside: day.outside,
      selected: isSameDay(day.date, this.current()),
      events: day.events,
    };
  }

  /** The CSS color of an occurrence: its own, its resource's, or the default. */
  protected colorOf(occurrence: AndesCalendarOccurrence): string | null {
    const color =
      occurrence.color ??
      this.resourceById(occurrence.resourceId)?.color ??
      null;
    return color ? (resolvePaletteColor(color) ?? color) : null;
  }

  /**
   * The color of an occurrence as a plain value, for the popovers: they are drawn outside the
   * calendar, where the palette's custom properties are not defined.
   */
  protected plainColorOf(occurrence: AndesCalendarOccurrence): string | null {
    const color = this.colorOf(occurrence);
    const name = color?.match(/^var\((--_andes-palette-[a-z]+)\)$/)?.[1];
    if (!name) {
      return color;
    }
    const element = this.host.nativeElement;
    const style = element.ownerDocument.defaultView?.getComputedStyle(element);
    return style?.getPropertyValue(name).trim() || null;
  }

  protected resourceColor(
    resource: AndesCalendarResource | null,
  ): string | null {
    const color = resource?.color;
    return color ? (resolvePaletteColor(color) ?? color) : null;
  }

  protected idFor(part: string): string {
    return `${this.uid}-${part}`;
  }

  /** A day of the small months that is painted as part of a band: a weekend day or a holiday. */
  private banded(day: MonthDay | undefined): boolean {
    return !!day && !day.outside && (day.weekend || day.holiday);
  }

  /**
   * Whether a corner of a day of the small months is rounded: only when no day of the band
   * touches it, in the row or in the weeks above and below, so contiguous days are one block
   * with rounded corners on its outline. `top`/`bottom` and `start`/`end` are logical.
   */
  protected cornerRounded(
    weeks: readonly (readonly MonthDay[])[],
    row: number,
    column: number,
    corner: 'ts' | 'te' | 'bs' | 'be',
  ): boolean {
    if (!this.banded(weeks[row]?.[column])) {
      return false;
    }
    const vertical = this.banded(
      weeks[row + (corner[0] === 't' ? -1 : 1)]?.[column],
    );
    const horizontal = this.banded(
      weeks[row]?.[column + (corner[1] === 's' ? -1 : 1)],
    );
    return !vertical && !horizontal;
  }

  /** The day above or below is part of the band too, so the two are joined. */
  protected bandReaches(
    weeks: readonly (readonly MonthDay[])[],
    row: number,
    column: number,
    direction: 'up' | 'down',
  ): boolean {
    return (
      this.banded(weeks[row]?.[column]) &&
      this.banded(weeks[row + (direction === 'up' ? -1 : 1)]?.[column])
    );
  }

  protected isSelectedDate(date: Date): boolean {
    return isSameDay(date, this.current());
  }

  /** Where a timed event being moved or resized stood: a dashed outline stays there while it is dragged. */
  protected readonly ghost = computed(() => {
    const drag = this.drag();
    const occurrence = drag?.occurrence;
    if (
      !drag?.moved ||
      !occurrence ||
      occurrence.allDay ||
      !this.isTimeGrid()
    ) {
      return null;
    }
    const column = this.columns().findIndex(
      (item) =>
        (item.resource?.id ?? null) === occurrence.resourceId &&
        isSameDay(item.day, occurrence.start),
    );
    if (column < 0) {
      return null;
    }
    const start = Math.max(this.fromMinutes(), minutesOfDay(occurrence.start));
    const end = isSameDay(
      occurrence.start,
      new Date(occurrence.end.getTime() - 1),
    )
      ? minutesOfDay(occurrence.end) || 24 * 60
      : 24 * 60;
    const box = andesBlockBox(
      start,
      Math.min(this.toMinutes(), Math.max(end, start + 1)),
      this.fromMinutes(),
      this.toMinutes(),
    );
    return {
      column,
      style: { 'inset-block-start': box.top, 'block-size': box.height },
    };
  });

  protected isDragged(occurrence: AndesCalendarOccurrence): boolean {
    return (
      this.drag()?.occurrence?.key === occurrence.key && !!this.drag()?.moved
    );
  }

  protected canEdit(occurrence: AndesCalendarOccurrence): boolean {
    return (
      this.editable() &&
      !occurrence.disabled &&
      occurrence.event.editable !== false
    );
  }

  protected spansMultiple(occurrence: AndesCalendarOccurrence): boolean {
    return spansDays(occurrence);
  }

  /** The minutes at the top of the hours, kept as the box scrolls; `null` before it was scrolled or set. */
  private scrollAnchor: number | null = null;
  private watched: HTMLElement | null = null;

  private scrollTarget(time: string | null): number | null {
    return time ? minutesOf(time) : null;
  }

  private defaultScrollMinutes(): number {
    return this.workWindow()?.from ?? 8 * 60;
  }

  /** Where the hours start inside the scrolling box, and the room the sticky heads take above them. */
  private scrollGeometry(scroller: HTMLElement): {
    bodyTop: number;
    bodyHeight: number;
    head: number;
  } | null {
    const body = scroller.querySelector<HTMLElement>(
      '.andes-event-calendar__body',
    );
    if (!body || !body.offsetHeight) {
      return null;
    }
    const head =
      scroller.querySelector<HTMLElement>('.andes-event-calendar__header')
        ?.offsetHeight ?? 0;
    const bodyTop =
      body.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    return { bodyTop, bodyHeight: body.offsetHeight, head };
  }

  /** Scrolls the box so `minutes` is at the top of the hours, 14px under the heads. */
  private scrollToMinutes(scroller: HTMLElement, minutes: number): void {
    const geometry = this.scrollGeometry(scroller);
    if (!geometry || scroller.scrollHeight <= scroller.clientHeight) {
      return;
    }
    const span = this.toMinutes() - this.fromMinutes();
    scroller.scrollTop = Math.max(
      0,
      geometry.bodyTop +
        (Math.max(0, minutes - this.fromMinutes()) / span) *
          geometry.bodyHeight -
        geometry.head -
        14,
    );
  }

  /** Remembers the time at the top of the hours each time the box is scrolled. */
  private watchScroll(scroller: HTMLElement): void {
    if (this.watched === scroller) {
      return;
    }
    this.watched = scroller;
    const remember = () => {
      const geometry = this.scrollGeometry(scroller);
      if (!geometry) {
        return;
      }
      const span = this.toMinutes() - this.fromMinutes();
      this.scrollAnchor =
        this.fromMinutes() +
        ((scroller.scrollTop + geometry.head + 14 - geometry.bodyTop) /
          geometry.bodyHeight) *
          span;
    };
    scroller.addEventListener('scroll', remember, { passive: true });
    this.destroyRef.onDestroy(() =>
      scroller.removeEventListener('scroll', remember),
    );
  }

  constructor() {
    afterNextRender(() => {
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => {
          this.measureColumns();
        });
        observer.observe(this.host.nativeElement);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
      if (this.today() === null) {
        const timer = setInterval(() => this.clock.set(new Date()), 60_000);
        this.destroyRef.onDestroy(() => clearInterval(timer));
      }
    });
    // The width of a column is measured again when the columns or the view change.
    effect(() => {
      this.columns();
      this.view();
      afterNextRender(() => this.measureColumns(), { injector: this.injector });
    });
    // Tell the application which days it needs events for.
    let last = '';
    effect(() => {
      const { from, to } = this.range();
      const view = this.view();
      const key = `${view}:${from.getTime()}:${to.getTime()}`;
      untracked(() => {
        if (key !== last) {
          last = key;
          this.visibleRangeChange.emit({
            start: this.outDate(from),
            end: this.outDate(to),
            view,
          });
        }
      });
    });
    // Scroll the week and day views to `scrollTime` (the working hours, or the morning) once drawn.
    // Afterwards the time at the top is kept: moving between periods does not redraw the box, and
    // switching between week, days and day scrolls the new box to the time the old one showed.
    let lastScrollTime: string | null | undefined;
    effect(() => {
      const view = this.view();
      const scrollTime = this.scrollTime();
      this.workWindow();
      if (!this.isViewTimeGrid(view)) {
        return;
      }
      afterNextRender(
        () => {
          const scroller =
            this.viewRoot()?.nativeElement.querySelector<HTMLElement>(
              '[data-scroll]',
            );
          if (!scroller) {
            return;
          }
          const requested = scrollTime !== lastScrollTime;
          lastScrollTime = scrollTime;
          const wanted = requested
            ? (this.scrollTarget(scrollTime) ?? this.defaultScrollMinutes())
            : (this.scrollAnchor ?? this.defaultScrollMinutes());
          this.scrollToMinutes(scroller, wanted);
          this.watchScroll(scroller);
        },
        { injector: this.injector },
      );
    });
    // Load the events of a function source for the days shown, lazily and one request at a time.
    effect(() => {
      const feed = this.feed();
      this.range();
      this.view();
      const key = `${this.zone() ?? ''}`;
      untracked(() => {
        if (!feed) {
          this.loader.cancel();
          this.loader.reset();
          this.feedKey = '';
          this.setLoad('idle');
          return;
        }
        const changed = this.feedKey !== key || this.lastFeed !== feed;
        this.feedKey = key;
        this.lastFeed = feed;
        if (changed) {
          this.loader.reset();
        }
        this.requestFeed(false);
      });
    });
    this.destroyRef.onDestroy(() => this.loader.cancel());
    // Report the days shown, with the title the toolbar gives them.
    let lastDates = '';
    effect(() => {
      const { from, to } = this.range();
      const view = this.view();
      const title = this.title();
      const zone = this.zone();
      const key = `${view}:${from.getTime()}:${to.getTime()}:${zone ?? ''}:${title}`;
      untracked(() => {
        if (key !== lastDates) {
          lastDates = key;
          this.datesSet.emit({
            start: this.outDate(from),
            end: this.outDate(to),
            view,
            title,
            timeZone: zone,
          });
        }
      });
    });
    // Say what was picked up with the keyboard.
    effect(() => {
      const payload = this.dropper.payload();
      const armed = this.dropper.armed();
      untracked(() => {
        if (armed && payload && this.droppable()) {
          this.announce(this.t().pickedUp(payload.title));
        }
      });
    });
    // Moving to another period leaves the old selection and the open details behind.
    effect(() => {
      this.range();
      untracked(() => {
        if (this.detailState()) {
          this.detailState.set(null);
        }
        if (this.moreState()) {
          this.moreState.set(null);
        }
      });
    });
  }
}

/** `date` at the start of its slot, kept inside the visible hours. */
function snapDown(
  date: Date,
  step: number,
  fromMinutes: number,
  toMinutes: number,
): Date {
  const minutes = Math.min(
    Math.max(Math.floor(minutesOfDay(date) / step) * step, fromMinutes),
    toMinutes - step,
  );
  return atMinutes(date, minutes);
}
