import {
  ANDES_RECURRENCE_LABELS,
  type AndesRecurrenceLabels,
} from './recurrence-describe';
import type { AndesRecurrenceFreq } from './recurrence-rule';

/**
 * What the picker's first list offers: no repeat, a frequency, every weekday (a preset), or a
 * block of days on and off.
 */
export type AndesRecurrenceChoice =
  | 'none'
  | 'hourly'
  | 'daily'
  | 'weekday'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'cycle';

/**
 * The words of the parts added after the first release: the quick picks of a cycle, the skipped
 * dates and the message of a series with no dates. Optional in `AndesRecurrencePickerLabels`, so
 * a complete set of the older words stays valid; the picker falls back to the English ones.
 */
export interface AndesRecurrencePickerExtraLabels {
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

/**
 * Every visible and spoken word of `AndesRecurrencePicker`, which also holds the words of the
 * summary sentence (`AndesRecurrenceLabels`). Pass the ones to change through `labels`.
 */
export interface AndesRecurrencePickerLabels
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

/** The English wording. */
export const ANDES_RECURRENCE_PICKER_LABELS: AndesRecurrencePickerLabels = {
  ...ANDES_RECURRENCE_LABELS,
  group: 'Repeat',
  repeat: 'Repeat',
  choices: {
    none: 'Does not repeat',
    hourly: 'Every hour',
    daily: 'Every day',
    weekday: 'Every weekday (Monday to Friday)',
    weekly: 'Every week',
    monthly: 'Every month',
    yearly: 'Every year',
    cycle: 'Days on, days off',
  },
  interval: 'Every',
  unit: (frequency, count) => {
    const units = {
      HOURLY: ['hour', 'hours'],
      DAILY: ['day', 'days'],
      WEEKLY: ['week', 'weeks'],
      MONTHLY: ['month', 'months'],
      YEARLY: ['year', 'years'],
    } as const;
    return units[frequency][count === 1 ? 0 : 1];
  },
  weekdays: 'Repeat on',
  monthlyOnDay: (day) => `On day ${day}`,
  monthlyOnNth: (nth, weekday) => `On the ${nth} ${weekday}`,
  monthlyOnLast: 'On the last day',
  monthlyPattern: 'Repeat on',
  month: 'Month',
  day: 'Day',
  daysOn: 'Days on',
  daysOff: 'Days off',
  ends: 'Ends',
  endsNever: 'Never',
  endsOnDate: 'On',
  endsAfter: 'After',
  occurrences: (count) => (count === 1 ? 'occurrence' : 'occurrences'),
  endDate: 'End date',
  endCount: 'Number of occurrences',
  next: 'Next dates',
  untilBeforeStart: 'The end date is before the first date.',
};

/** The English wording of the parts added after the first release. */
export const ANDES_RECURRENCE_PICKER_EXTRA_LABELS: AndesRecurrencePickerExtraLabels =
  {
    cyclePresets: 'Quick pick',
    cyclePreset: (on, off) => `${on} on, ${off} off`,
    exceptions: 'Skip dates',
    addException: 'Add a date to skip',
    removeException: (date) => `Remove ${date}`,
    noOccurrences: 'No dates fall in this series.',
    noOccurrencesWhy:
      'It ended before today, so there is nothing left to show.',
    templatesSection: 'Quick start',
    repeatSection: 'Repeat',
    timeSection: 'Hours',
    validitySection: 'Validity',
    exceptionsSection: 'Skipped dates',
    fieldsSection: 'Details',
    summarySection: 'Summary',
    startTime: 'Start time',
    endTime: 'End time',
    breakMinutes: 'Break',
    minutes: 'min',
    worked: (hours, minutes) =>
      `${hours} h${minutes ? ` ${minutes} min` : ''} worked`,
    overnight: 'Ends the next day',
    breakTooLong: 'The break is longer than the shift.',
    startsOn: 'Starts on',
    views: 'Show dates as',
    viewList: 'List',
    viewCalendar: 'Calendar',
    viewCycle: 'Cycle',
    onDay: 'in the series',
    offDay: 'not in the series',
  };
