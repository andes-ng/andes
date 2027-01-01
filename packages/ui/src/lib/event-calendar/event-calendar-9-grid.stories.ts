import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';
import type { AndesCalendarEvent } from './event-calendar-model';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Grid and interaction',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const at = (day: number, hour = 0, minute = 0) =>
  new Date(2026, 2, day, hour, minute);

/** A morning with events that overlap in every way: a long one, short ones inside it, a staircase. */
function crowded(): AndesCalendarEvent[] {
  return [
    {
      id: 'o1',
      title: 'Planning',
      start: at(11, 9),
      end: at(11, 12),
      color: 'blue',
    },
    {
      id: 'o2',
      title: 'Design sync',
      start: at(11, 9),
      end: at(11, 10),
      color: 'purple',
    },
    {
      id: 'o3',
      title: 'Support',
      start: at(11, 9),
      end: at(11, 10),
      color: 'orange',
    },
    {
      id: 'o4',
      title: 'Code review',
      start: at(11, 10),
      end: at(11, 12),
      color: 'teal',
    },
    {
      id: 'o5',
      title: 'Call',
      start: at(11, 14),
      end: at(11, 15),
      color: 'red',
    },
    {
      id: 'o6',
      title: 'Lunch',
      start: at(11, 14, 30),
      end: at(11, 16),
      color: 'green',
    },
    {
      id: 'o7',
      title: 'Demo',
      start: at(11, 15),
      end: at(11, 17),
      color: 'magenta',
    },
    {
      id: 'o8',
      title: 'Retro',
      start: at(11, 15, 30),
      end: at(11, 16, 30),
      color: 'gold',
    },
    ...[1, 2, 3, 4, 5].map((n) => ({
      id: `p${n}`,
      title: `Standup ${n}`,
      start: at(12, 9),
      end: at(12, 10),
      color: 'cyan',
    })),
  ];
}

const log = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const grid = (
  view: string,
  extra = '',
  options: {
    events?: AndesCalendarEvent[];
    log?: boolean;
    width?: string;
  } = {},
) => ({
  props: {
    ...eventStore(options.events ?? crowded()),
    today: TODAY,
    date: TODAY,
  },
  template: `<div style="${stage}${options.width ? ` max-inline-size: ${options.width};` : ''}">
    <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="${view}" ${base} ${extra}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" />
    ${options.log ? log : ''}
  </div>`,
});

/** Overlapping events share the width. */
export const OverlappingEvents: Story = {
  parameters: about(
    'Events that overlap sit side by side in levels, and an event widens through the levels to its right that are free of it: here Code review takes two thirds of the column beside the two short meetings, and Retro stays narrow beside the longer ones. A block never shrinks under a readable width.',
  ),
  render: () => grid('day'),
};

/** A limit on side by side, and a "+N" tab. */
export const StackLimit: Story = {
  parameters: about(
    'eventMaxStack is how many events may overlap side by side before the rest go behind a "+N" tab at the end of the column. The tab opens the same list as "+N more" of the month. Five stand-ups at the same hour are two blocks and a "+3" here; 0 draws every one.',
  ),
  render: () => grid('week', '[eventMaxStack]="2"'),
};

/** The hours open on a time. */
export const ScrollTime: Story = {
  parameters: about(
    'scrollTime says where the hours are scrolled to when the week or the day is drawn ("13:00" here); without it they open on the start of the working hours, or eight in the morning. The time at the top is kept while moving between weeks and between views.',
  ),
  render: () => grid('week', 'scrollTime="13:00"', { events: sampleEvents() }),
};

/** A narrow calendar: a phone. */
export const NarrowScreen: Story = {
  parameters: about(
    'In a calendar narrower than 40rem, as on a phone, a day column keeps at least 5rem so a block is never a sliver: the week scrolls sideways under sticky day headings and a sticky hour column. This one is 375px wide.',
  ),
  render: () => grid('week', '', { width: '375px', events: sampleEvents() }),
};

/** The narrowest column. */
export const ColumnMinWidth: Story = {
  parameters: about(
    'columnMinWidth sets the narrowest a day column gets, in pixels or any CSS length ("10rem" here); when the columns do not fit, the hours scroll sideways. With resources the default is 7.5rem, so 21 columns scroll at any width.',
  ),
  render: () =>
    grid('week', 'columnMinWidth="10rem"', { events: sampleEvents() }),
};

/** Resize from the top or the bottom. */
export const ResizeFromStart: Story = {
  parameters: about(
    'An editable block has a handle at each end: drag the top one to move the start and the bottom one to move the end. From the keyboard, Alt and Shift with the up and down arrows move the end, and adding Ctrl moves the start.',
  ),
  render: () =>
    grid('week', '[editable]="true"', { events: sampleEvents(), log: true }),
};

/** Dragging with a step. */
export const SnapAndDrag: Story = {
  parameters: about(
    'snapMinutes is the step a drag or a keyboard move snaps to, apart from the row: rows of 30 minutes with a 15-minute step here. A mouse drag begins after 5px, a touch drag after a long press, a drag near the edge scrolls the grid, a dashed outline marks where the event was, and Escape cancels the drag.',
  ),
  render: () =>
    grid('week', '[editable]="true" [snapMinutes]="15"', {
      events: sampleEvents(),
      log: true,
    }),
};

/** Clicks and hover. */
export const ClickAndHover: Story = {
  parameters: about(
    'dateClick reports a click on an empty slot, all-day cell or day cell with its date and resource; eventHover and eventLeave report the pointer coming onto and going off an event; navLinkClick reports a day number, a day heading or a week chip used to jump to that day or week.',
  ),
  render: () => ({
    props: { ...eventStore(sampleEvents()), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="week" ${base}
        (dateClick)="note('dateClick ' + $event.date.toLocaleString('en-US') + ($event.allDay ? ' (all day)' : ''))"
        (eventHover)="note('hover ' + $event.event.title)" (eventLeave)="note('leave ' + $event.event.title)"
        (navLinkClick)="note('nav ' + $event.view + ' ' + $event.date.toDateString())" />
      ${log}
    </div>`,
  }),
};

/** Day numbers and week chips as links. */
export const NavLinks: Story = {
  parameters: about(
    'With navLinks (the default) a day number or day heading jumps to that day and a week-number chip to that week; navLinks="false" leaves them as plain text. The month is shown here: click a day number.',
  ),
  render: () => grid('month', '', { events: sampleEvents() }),
};

/** Working week. */
export const HiddenDays: Story = {
  parameters: about(
    'hiddenDays lists weekdays (0 is Sunday) to leave out of the month, the week and the few-days views, and the columns close up: [0, 6] is a working week. Bars that ran over a hidden day shrink to the days that remain.',
  ),
  render: () => ({
    props: { ...eventStore(sampleEvents()), today: TODAY, date: TODAY },
    template: `<div style="${stage}; display: flex; flex-direction: column; gap: 2rem;">
      <andes-event-calendar aria-label="Month without weekends" [events]="events()" [(date)]="date" view="month" [hiddenDays]="[0, 6]" ${base} />
      <andes-event-calendar aria-label="Week without weekends" [events]="events()" [(date)]="date" view="week" [hiddenDays]="[0, 6]" ${base} />
    </div>`,
  }),
};

/** The order inside a day. */
export const EventOrder: Story = {
  parameters: about(
    'eventOrder decides the order of the events of a day: a list of fields, "-" for descending (here the longest first, then by title), or a compare function. Without it events go by start, longest first, then title.',
  ),
  render: () =>
    grid('agenda', `[eventOrder]="['-duration', 'title']"`, {
      events: sampleEvents(),
    }),
};
