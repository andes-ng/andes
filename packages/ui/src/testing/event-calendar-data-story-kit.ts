import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import {
  AndesEventCalendar,
  AndesEventDraggable,
  type AndesCalendarEvent,
} from '../lib/event-calendar';
import { AndesSegmented } from '../lib/segmented';
import { AndesTag } from '../lib/tag';

/*
 * What the data and rules stories of the Event Calendar share: the components they draw with and a
 * few helpers on the sample March. Internal to the stories: excluded from the library build in
 * `tsconfig.lib.json`.
 */

/** The components the data stories draw with, the draggable directive among them. */
export const withDataKit: Decorator = moduleMetadata({
  imports: [
    AndesEventCalendar,
    AndesEventDraggable,
    AndesButton,
    AndesSegmented,
    AndesTag,
  ],
});

const at = (day: number, hour = 0, minute = 0, month = 3) =>
  new Date(2026, month - 1, day, hour, minute);

/** The weekday hours of a small studio: mornings and afternoons with a gap at lunch, a short Saturday. */
export const STUDIO_HOURS = [
  { from: '09:00', to: '13:00', days: [1, 2, 3, 4, 5] },
  { from: '14:00', to: '18:00', days: [1, 2, 3] },
  { from: '14:00', to: '16:00', days: [4, 5] },
  { from: '10:00', to: '13:00', days: [6] },
] as const;

/** Events that fall in `[start, end)`, the way a server would answer for a range. */
export function eventsIn(
  events: readonly AndesCalendarEvent[],
  start: Date,
  end: Date,
): AndesCalendarEvent[] {
  return events.filter((event) => {
    const from = new Date(event.start as Date).getTime();
    const to = event.end ? new Date(event.end as Date).getTime() : from;
    return from < end.getTime() && to >= start.getTime();
  });
}

/** Some background events: a holiday, a closed lunch hour, the evenings. */
export function backgroundEvents(): AndesCalendarEvent[] {
  return [
    {
      id: 'holiday',
      title: 'Spring holiday',
      start: at(13),
      allDay: true,
      display: 'background',
      color: 'amber',
    },
    {
      id: 'lunch-closed',
      title: 'Closed for lunch',
      start: at(11, 13),
      end: at(11, 14),
      display: 'background',
      color: 'red',
    },
    {
      id: 'maintenance',
      title: 'Maintenance',
      start: at(12, 18),
      end: at(13, 6),
      display: 'background',
      color: 'volcano',
    },
  ];
}
