import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  ROOMS,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
} from '../../testing/event-calendar-story-kit';
import {
  backgroundEvents,
  STUDIO_HOURS,
  withDataKit,
} from '../../testing/event-calendar-data-story-kit';
import { AndesEventCalendar } from './event-calendar';
import type { AndesEventCalendarAllowInfo } from './event-calendar-rules';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Rules',
  component: AndesEventCalendar,
  decorators: [withDescription, withDataKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const logLines = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const editable = (
  view: string,
  extra = '',
  props: Record<string, unknown> = {},
  events = sampleEvents(),
) => ({
  props: { ...eventStore(events), today: TODAY, date: TODAY, ...props },
  template: `<div style="${stage}">
    <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="${view}" [editable]="true" ${base} ${extra}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" (slotSelect)="note('selected ' + $event.start.toLocaleTimeString('en-US'))" />
    ${logLines}
  </div>`,
});

/** Business hours with several ranges. */
export const BusinessHoursPerDay: Story = {
  parameters: about(
    'businessHours takes a list of ranges: here mornings and afternoons with a gap at lunch, shorter afternoons on Thursday and Friday, a short Saturday and Sunday off. Everything outside is shaded in the week and day; workingHours still works for a single range.',
  ),
  render: () => ({
    props: {
      events: sampleEvents(),
      today: TODAY,
      date: TODAY,
      hours: STUDIO_HOURS,
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="week" [businessHours]="hours" ${base} /></div>`,
  }),
};

/** Background events in the week. */
export const BackgroundEvents: Story = {
  parameters: about(
    'An event with display set to background is a tinted band under the regular events, with its title as a label: a holiday, a closed hour, a maintenance window. It is never moved, focused or listed. Here a holiday, a closed lunch hour and a night of maintenance.',
  ),
  render: () => ({
    props: {
      events: [...sampleEvents(), ...backgroundEvents()],
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="week" ${base} /></div>`,
  }),
};

/** Background events in the month. */
export const BackgroundInTheMonth: Story = {
  parameters: about(
    'In the month grid a background event tints the days it touches, and its title shows when you hover them. The year view marks the same days in its small months.',
  ),
  render: () => ({
    props: {
      events: [...sampleEvents(), ...backgroundEvents()],
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" ${base} /></div>`,
  }),
};

/** Inverse background, with resources. */
export const AvailabilityByResource: Story = {
  parameters: about(
    'inverse-background shades everything around its event: here Studio A is open from 10 to 15 and Studio B from 9 to 12, so the rest of each column is shaded. A background event with a resourceId draws in that column only.',
  ),
  render: () => ({
    props: {
      events: [
        {
          id: 'open-a',
          title: 'Open',
          start: new Date(2026, 2, 11, 10),
          end: new Date(2026, 2, 11, 15),
          resourceId: 'studio-a',
          display: 'inverse-background',
          color: 'teal',
        },
        {
          id: 'open-b',
          title: 'Open',
          start: new Date(2026, 2, 11, 9),
          end: new Date(2026, 2, 11, 12),
          resourceId: 'studio-b',
          display: 'inverse-background',
          color: 'indigo',
        },
        ...sampleEvents().filter((event) => event.resourceId),
      ],
      rooms: ROOMS.slice(0, 2),
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [resources]="rooms" [(date)]="date" view="day" ${base} /></div>`,
  }),
};

/** Where events may go. */
export const ConstrainedEvents: Story = {
  parameters: about(
    'An event with constraint businessHours stays inside the business hours, one with the id of a background event stays inside that band, and eventConstraint is the rule of the rest. While you drag onto a place that is refused the cursor says so, the ghost turns red and nothing is dropped.',
  ),
  render: () =>
    editable(
      'week',
      `[businessHours]="hours" [eventConstraint]="'businessHours'"`,
      { hours: STUDIO_HOURS },
      [
        ...sampleEvents().filter((event) => !event.allDay && !event.recurrence),
        {
          id: 'open-slot',
          title: 'Open slot',
          start: new Date(2026, 2, 12, 15),
          end: new Date(2026, 2, 12, 18),
          display: 'background',
          color: 'green',
        },
        {
          id: 'inside',
          title: 'Stays in the open slot',
          start: new Date(2026, 2, 12, 15),
          end: new Date(2026, 2, 12, 16),
          constraint: 'open-slot',
          color: 'green',
        },
      ],
    ),
};

/** Overlap rules. */
export const NoOverlap: Story = {
  parameters: about(
    'eventOverlap false keeps every event from landing on another; a function decides case by case (it gets the event that stays and the one that moves). An event with overlap false is never covered, and selectOverlap does the same for new ranges.',
  ),
  render: () =>
    editable('week', `[eventOverlap]="false" [selectOverlap]="false"`),
};

/** Predicates for moves, resizes and new ranges. */
export const AllowPredicates: Story = {
  parameters: about(
    'eventAllow and selectAllow are called with the range a drop or a selection would make (start, end, resource, what is being done) and answer true or false. Here nothing may start on a weekend, and no event may last more than two hours.',
  ),
  render: () => {
    const rule = (info: AndesEventCalendarAllowInfo) =>
      ![0, 6].includes(info.start.getDay()) &&
      (info.end.getTime() - info.start.getTime()) / 3_600_000 <= 2;
    return editable('week', `[eventAllow]="rule" [selectAllow]="rule"`, {
      rule,
    });
  },
};

/** Per-event editing. */
export const PerEventEditing: Story = {
  parameters: about(
    'Each event can say what may be done to it: editable false freezes it, startEditable false keeps it in place but lets you change its length, durationEditable false lets you move it but not resize it. Locked actions show no handle and no move cursor.',
  ),
  render: () => {
    const events = sampleEvents().filter((event) => !event.recurrence);
    return editable(
      'week',
      '',
      {},
      events.map((event) =>
        event.id === 'review'
          ? { ...event, startEditable: false }
          : event.id === 'sync'
            ? { ...event, durationEditable: false }
            : event.id === 'workshop'
              ? { ...event, editable: false }
              : event,
      ),
    );
  },
};

/** The forbidden drag, reported. */
export const RefusedDrop: Story = {
  parameters: about(
    'When a rule refuses a move, a resize or a selection nothing is reported and a live message says the time is not available; a keyboard move is refused the same way. The log shows only what was accepted.',
  ),
  render: () =>
    editable('week', `[eventAllow]="rule"`, {
      rule: (info: AndesEventCalendarAllowInfo) => info.start.getHours() < 18,
    }),
};
