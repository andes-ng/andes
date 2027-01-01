import { signal, type WritableSignal } from '@angular/core';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import { AndesCalendar } from '../lib/calendar';
import {
  AndesEventCalendar,
  type AndesCalendarEvent,
  type AndesCalendarResource,
  type AndesEventCalendarChange,
  type AndesEventCalendarCreate,
  type AndesEventCalendarDelete,
} from '../lib/event-calendar';
import { AndesTag } from '../lib/tag';

/*
 * What the Event Calendar stories share: the text and layout styles, the decorator that prints a
 * story's description, the components the stories draw with, and one set of sample events so
 * every story shows the same March. Internal to the stories: excluded from the library build in
 * `tsconfig.lib.json`.
 */

export const font = 'font-family: var(--andes-font-family), sans-serif;';

/** Secondary text. */
export const muted = `${font} font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-muted-foreground);`;

/** A small caption above or under an example. */
export const caption = `${font} font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);`;

/** Code-like output: what the calendar reported. */
export const mono = `font-family: var(--andes-font-family-mono), monospace; font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground); overflow-wrap: anywhere;`;

/** Examples stacked 2rem apart. */
export const column = 'display: flex; flex-direction: column; gap: 2rem;';

/** A bar of controls. */
export const bar =
  'display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;';

/** The surface a calendar is drawn on, a frame to see its size. */
export const stage =
  'max-inline-size: 72rem; --andes-event-calendar-scroll-height: 30rem;';

/** "Today" in every story: Wednesday 11 March 2026, a little after ten in the morning. */
export const TODAY = new Date(2026, 2, 11, 10, 20);

/**
 * Stories take a description from `parameters.docs.description.story`; this builds the
 * parameter, so the sentence is shown in the docs page and, through `withDescription`, above the
 * example on its canvas.
 */
export function about(story: string) {
  return { docs: { description: { story } } };
}

export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p style="max-width: 44rem; margin: 0 0 1.25rem; ${muted}">${description}</p>${rendered.template}`,
      }
    : rendered;
};

/** The components the Event Calendar stories draw with. */
export const withEventCalendarKit: Decorator = moduleMetadata({
  imports: [AndesEventCalendar, AndesCalendar, AndesButton, AndesTag],
});

const at = (day: number, hour = 0, minute = 0, month = 3) =>
  new Date(2026, month - 1, day, hour, minute);

/** Rooms of a sample studio, one column each. */
export const ROOMS: readonly AndesCalendarResource[] = [
  { id: 'studio-a', label: 'Studio A', color: 'teal' },
  { id: 'studio-b', label: 'Studio B', color: 'indigo' },
  { id: 'studio-c', label: 'Studio C', color: 'orange' },
];

/** Six rooms, to see a grid that scrolls sideways. */
export const MANY_ROOMS: readonly AndesCalendarResource[] = [
  ...ROOMS,
  { id: 'studio-d', label: 'Recording booth', color: 'magenta' },
  {
    id: 'studio-e',
    label: 'Rehearsal room with the long name',
    color: 'green',
  },
  { id: 'studio-f', label: 'Studio F', color: 'blue' },
];

/** A month of sample events: timed, all-day, multi-day, overlapping and repeating. */
export function sampleEvents(): AndesCalendarEvent[] {
  return [
    {
      id: 'standup',
      title: 'Team standup',
      start: at(2, 9, 30),
      end: at(2, 9, 45),
      color: 'blue',
      recurrence: { freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] },
    },
    {
      id: 'review',
      title: 'Design review',
      start: at(11, 10),
      end: at(11, 11, 30),
      color: 'purple',
      resourceId: 'studio-a',
    },
    {
      id: 'sync',
      title: 'Sprint planning',
      start: at(11, 10, 30),
      end: at(11, 12),
      color: 'teal',
      resourceId: 'studio-b',
    },
    {
      id: 'lunch',
      title: 'Lunch with the partners',
      start: at(11, 13),
      end: at(11, 14),
      color: 'orange',
      resourceId: 'studio-a',
    },
    {
      id: 'workshop',
      title: 'Workshop',
      start: at(12, 14),
      end: at(12, 17),
      color: 'green',
      resourceId: 'studio-c',
    },
    {
      id: 'interviews',
      title: 'Interviews',
      start: at(12, 9),
      end: at(12, 12, 30),
      color: 'magenta',
      resourceId: 'studio-b',
    },
    {
      id: 'launch',
      title: 'Product launch',
      start: at(16),
      end: at(19),
      allDay: true,
      color: 'red',
    },
    {
      id: 'offsite',
      title: 'Team offsite',
      start: at(23),
      end: at(26),
      allDay: true,
      color: 'cyan',
      resourceId: 'studio-c',
    },
    {
      id: 'holiday',
      title: 'Spring holiday',
      start: at(20),
      allDay: true,
      color: 'amber',
    },
    {
      id: 'retro',
      title: 'Retrospective',
      start: at(13, 15),
      end: at(13, 16),
      color: 'indigo',
      resourceId: 'studio-a',
      recurrence: { freq: 'WEEKLY', interval: 2 },
    },
    {
      id: 'night',
      title: 'Maintenance window',
      start: at(18, 22),
      end: at(19, 2),
      color: 'volcano',
      resourceId: 'studio-b',
    },
    {
      id: 'dentist',
      title: 'Dentist',
      start: at(25, 8, 30),
      end: at(25, 9, 15),
      color: 'pink',
    },
    {
      id: 'a1',
      title: 'Budget check',
      start: at(11, 16),
      end: at(11, 16, 30),
      color: 'geekblue',
    },
    {
      id: 'a2',
      title: 'Customer call',
      start: at(11, 11),
      end: at(11, 11, 30),
      color: 'lime',
    },
    {
      id: 'a3',
      title: 'Inbox zero',
      start: at(11, 8),
      end: at(11, 8, 30),
      color: 'gold',
    },
  ];
}

/** A list of events kept in a signal, with the handlers that apply what the calendar reports. */
export function eventStore(events: AndesCalendarEvent[] = sampleEvents()): {
  events: WritableSignal<AndesCalendarEvent[]>;
  onChange: (change: AndesEventCalendarChange) => void;
  onCreate: (created: AndesEventCalendarCreate) => void;
  onDelete: (deleted: AndesEventCalendarDelete) => void;
  log: WritableSignal<string[]>;
  note: (message: string) => void;
} {
  const store = signal(events);
  const log = signal<string[]>([]);
  const note = (message: string) =>
    log.update((lines) => [message, ...lines].slice(0, 4));
  return {
    events: store,
    log,
    note,
    onChange: (change) => {
      store.update((list) =>
        list.map((event) =>
          event.id === change.event.id ? change.event : event,
        ),
      );
      note(`${change.source}: ${change.event.title}`);
    },
    onCreate: ({ event }) => {
      store.update((list) => [...list, event]);
      note(`created: ${event.title}`);
    },
    onDelete: ({ event }) => {
      store.update((list) =>
        list.filter((candidate) => candidate.id !== event.id),
      );
      note(`deleted: ${event.title}`);
    },
  };
}

/** The template attributes every story puts on the calendar: a fixed today and a locale. */
export const base = 'locale="en-US" [today]="today" [weekStart]="1"';
