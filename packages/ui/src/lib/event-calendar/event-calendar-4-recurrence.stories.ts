import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import type { AndesCalendarEvent } from './event-calendar-model';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Recurrence',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const at = (day: number, hour = 0, minute = 0, month = 3) =>
  new Date(2026, month - 1, day, hour, minute);

const log = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const series = (
  events: AndesCalendarEvent[],
  view = 'month',
  editable = false,
) => ({
  props: { ...eventStore(events), today: TODAY, date: TODAY },
  template: `<div style="${stage}">
    <andes-event-calendar aria-label="Calendar" [events]="events()" [(date)]="date" view="${view}" [editable]="${editable}" ${base}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" />
    ${editable ? log : ''}
  </div>`,
});

/** Repeating events. */
export const Repeating: Story = {
  parameters: about(
    'An event with a recurrence rule is expanded for the days on screen only, and every repeat keeps the duration of the event. A repeating event shows a small repeat mark and says so in its name.',
  ),
  render: () =>
    series([
      {
        id: 'standup',
        title: 'Team standup',
        start: at(2, 9, 30),
        end: at(2, 9, 45),
        color: 'blue',
        recurrence: { freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] },
      },
      {
        id: 'retro',
        title: 'Retrospective',
        start: at(6, 15),
        end: at(6, 16),
        color: 'indigo',
        recurrence: { freq: 'WEEKLY', interval: 2 },
      },
      {
        id: 'report',
        title: 'Monthly report',
        start: at(31),
        allDay: true,
        color: 'amber',
        recurrence: { freq: 'MONTHLY', byMonthDay: [-1] },
      },
      {
        id: 'water',
        title: 'Water the plants',
        start: at(3),
        allDay: true,
        color: 'green',
        recurrence: { freq: 'DAILY', interval: 3 },
      },
    ]),
};

/** Days on and days off. */
export const DaysOnDaysOff: Story = {
  parameters: about(
    'A block of days on and days off is a rule too: here 4 days on and 3 days off, written FREQ=DAILY;X-CYCLE=4,3. Each block of 4 days is one bar per week row, and the 3 days between them are empty.',
  ),
  render: () =>
    series([
      {
        id: 'cycle',
        title: 'On duty',
        start: at(2),
        end: at(3),
        allDay: true,
        color: 'teal',
        recurrence: { freq: 'DAILY', cycle: { on: 4, off: 3 } },
      },
    ]),
};

/** A series that ends, with days left out. */
export const EndsAndExceptions: Story = {
  parameters: about(
    'A rule can end with until or count, and exceptions leave days out of the series, still counted toward count. Here every weekday from 2 March to 20 March, without Wednesday 11.',
  ),
  render: () =>
    series(
      [
        {
          id: 'course',
          title: 'Course',
          start: at(2, 18),
          end: at(2, 19, 30),
          color: 'purple',
          recurrence: {
            freq: 'WEEKLY',
            byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
            until: '2026-03-20',
            exceptions: ['2026-03-11'],
          },
        },
      ],
      'week',
    ),
};

/** Editing a series. */
export const EditingASeries: Story = {
  parameters: about(
    'Moving or resizing one repeat of a repeating event changes the whole series: the event of eventChange has its start moved by the same distance, and recurring is true. The editor offers the repeat picker.',
  ),
  render: () =>
    series(
      [
        {
          id: 'standup',
          title: 'Team standup',
          start: at(2, 9, 30),
          end: at(2, 10),
          color: 'blue',
          recurrence: { freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'] },
        },
      ],
      'week',
      true,
    ),
};

/** The year with repeats. */
export const YearOfRepeats: Story = {
  parameters: about(
    'The year expands a repeating event over the whole year: a yearly birthday is one mark a year, a weekly meeting is a mark under every week.',
  ),
  render: () =>
    series(
      [
        {
          id: 'birthday',
          title: 'Birthday',
          start: at(14, 0, 0, 7),
          allDay: true,
          color: 'pink',
          recurrence: { freq: 'YEARLY' },
        },
        {
          id: 'review',
          title: 'Monthly review',
          start: at(5, 10),
          end: at(5, 11),
          color: 'blue',
          recurrence: { freq: 'MONTHLY', byDay: [{ day: 'TH', nth: 1 }] },
        },
      ],
      'year',
    ),
};
