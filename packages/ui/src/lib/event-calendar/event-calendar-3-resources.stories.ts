import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  MANY_ROOMS,
  ROOMS,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';
import { must } from '../../testing/must';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Resources',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const log = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const withRooms = (
  view: string,
  editable = false,
  many = false,
  extra = '',
) => ({
  props: {
    ...eventStore([
      ...sampleEvents().filter(
        (event) => event.resourceId || event.id === 'a1',
      ),
      // Events for the extra rooms too, so every column has something.
      ...(many
        ? sampleEvents()
            .filter((event) => event.resourceId && !event.allDay)
            .map((event, index) => ({
              ...event,
              id: `${event.id}-extra`,
              resourceId: must(MANY_ROOMS[3 + (index % 3)]).id,
            }))
        : []),
    ]),
    rooms: many ? MANY_ROOMS : ROOMS,
    today: TODAY,
    date: TODAY,
  },
  template: `<div style="${stage}">
    <andes-event-calendar aria-label="Studio calendar" [events]="events()" [resources]="rooms" [(date)]="date" view="${view}" [editable]="${editable}" ${extra} ${base}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" />
    ${editable ? log : ''}
  </div>`,
});

/** A column for each room in the day. */
export const DayByResource: Story = {
  parameters: about(
    'With resources the day has one column for each of them, headed by its name and the date: every event goes to the column of its resourceId, and an event with no resource is not drawn. The color of a resource is the default color of its events.',
  ),
  render: () => withRooms('day'),
};

/** The week, each day split by room. */
export const WeekByResource: Story = {
  parameters: about(
    'In the week each resource is a header over the columns of its days, in one grid. A day column is never narrower than --andes-event-calendar-column-min-width, so the grid scrolls sideways when they do not fit, and the hours and the heads stay in place.',
  ),
  render: () => withRooms('week'),
};

/** Six resources, a grid that scrolls. */
export const ManyResources: Story = {
  parameters: about(
    'Six resources over seven days are forty-two columns: they keep a readable width, the grid scrolls sideways, the heads stay on top and the hours stay at the start edge. A long resource name ends in an ellipsis.',
  ),
  render: () => withRooms('week', true, true),
};

/** A few days of every resource. */
export const TwoDaysByResource: Story = {
  parameters: about(
    'With resources the switcher offers a few-days view next to Day and Week: dayCount sets how many days it shows (two here), from the date shown.',
  ),
  render: () => withRooms('days', false, false, '[dayCount]="2"'),
};

/** Moving an event to another room. */
export const MoveBetweenResources: Story = {
  parameters: about(
    'Drag an event to another column of the day to change its resource: eventChange carries the new resourceId, and a range chosen over a column reports the resource of that column in slotSelect.',
  ),
  render: () => withRooms('day', true),
};

/** The month ignores the columns. */
export const MonthWithResources: Story = {
  parameters: about(
    'The month, the list and the year show the events of every resource together, colored by their own color or their resource, and the list adds the name of the resource to each event.',
  ),
  render: () => withRooms('agenda'),
};
