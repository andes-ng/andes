import type { AndesRecurrenceRule } from '../recurrence-picker';

/** The id of the event that stands for the draft in the grid. */
export const DRAFT_EVENT_ID = '__draft__';

/** The event being made: what the quick popover edits and the grid shows as a block. */
export interface AndesDraft {
  readonly title: string;
  readonly start: Date;
  /** Exclusive. */
  readonly end: Date;
  readonly allDay: boolean;
  readonly color: string | null;
  readonly resourceId: string | null;
  readonly recurrence: AndesRecurrenceRule | null;
}

const DAY_MS = 86_400_000;

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date: Date, amount: number): Date =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes(),
  );

/** The draft as an all-day event, or as a timed one (an hour from its start when it lasted days). */
export function draftSetAllDay(draft: AndesDraft, allDay: boolean): AndesDraft {
  if (allDay === draft.allDay) {
    return draft;
  }
  if (allDay) {
    const start = startOfDay(draft.start);
    const last = startOfDay(new Date(draft.end.getTime() - 1));
    const end = addDays(last, 1);
    return {
      ...draft,
      allDay,
      start,
      end: end.getTime() <= start.getTime() ? addDays(start, 1) : end,
    };
  }
  return {
    ...draft,
    allDay,
    end: new Date(draft.start.getTime() + 3_600_000),
  };
}

/** The start moved to `value`: the end follows it, so the length is kept. */
export function draftSetStart(draft: AndesDraft, value: Date): AndesDraft {
  const length = Math.max(draft.end.getTime() - draft.start.getTime(), 0);
  if (draft.allDay) {
    const start = startOfDay(value);
    return {
      ...draft,
      start,
      end: addDays(start, Math.max(1, Math.round(length / DAY_MS))),
    };
  }
  return { ...draft, start: value, end: new Date(value.getTime() + length) };
}

/** The end moved to `value` (for an all-day draft, its last day: the stored end is the day after). */
export function draftSetEnd(draft: AndesDraft, value: Date): AndesDraft {
  return {
    ...draft,
    end: draft.allDay ? addDays(startOfDay(value), 1) : value,
  };
}

/** What the end picker shows: the last day of an all-day draft, the end otherwise. */
export function draftEndShown(draft: AndesDraft): Date {
  return draft.allDay ? addDays(draft.end, -1) : draft.end;
}

/** Whether the draft can be saved: a title and an end after the start. */
export function draftProblem(draft: AndesDraft): 'title' | 'end' | null {
  if (!draft.title.trim()) {
    return 'title';
  }
  return draft.end.getTime() <= draft.start.getTime() ? 'end' : null;
}
