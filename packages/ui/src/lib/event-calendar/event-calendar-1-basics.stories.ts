import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Basics',
  component: AndesEventCalendar,
  tags: ['autodocs'],
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
  argTypes: {
    view: {
      control: 'inline-radio',
      options: ['month', 'week', 'day', 'days', 'agenda', 'year'],
    },
    weekStart: { control: 'inline-radio', options: [0, 1, 6] },
    slotMinutes: { control: 'inline-radio', options: [15, 30, 60] },
    editor: { control: 'inline-radio', options: ['dialog', 'none'] },
    detail: { control: 'inline-radio', options: ['popover', 'none'] },
    yearLayout: {
      control: 'inline-radio',
      options: ['grid', 'stacked', 'continuous'],
    },
    moreLink: { control: 'inline-radio', options: ['popover', 'day'] },
  },
  args: {
    view: 'month',
    weekStart: 1,
    slotMinutes: 30,
    maxEventsPerDay: 3,
    editable: false,
    editor: 'dialog',
    detail: 'popover',
    showToolbar: true,
    showAddEvent: true,
    showWeekNumbers: true,
    yearLayout: 'grid',
    moreLink: 'popover',
  },
  render: (args) => ({
    props: { ...args, events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [today]="today" [(date)]="date" [view]="view" locale="en-US" [weekStart]="weekStart" [slotMinutes]="slotMinutes" [maxEventsPerDay]="maxEventsPerDay" [editable]="editable" [editor]="editor" [detail]="detail" [showToolbar]="showToolbar" [showAddEvent]="showAddEvent" [showWeekNumbers]="showWeekNumbers" [yearLayout]="yearLayout" [moreLink]="moreLink" style="--andes-event-calendar-scroll-height: 30rem;" />
    </div>`,
  }),
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const view = (name: string) => ({
  props: { events: sampleEvents(), today: TODAY, date: TODAY },
  template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="${name}" ${base} /></div>`,
});

/** The playground: use the controls to try every input of the calendar. */
export const Playground: Story = {
  parameters: about(
    'Use the controls to change the view, the year layout, the first day of the week, the length of a slot, the events a day shows before "+N more", what that link opens and whether the user can create, move and resize events.',
  ),
};

/** The month: a grid of days with the events on each one. */
export const Month: Story = {
  parameters: about(
    'The month grid has whole weeks. Events of one day are lines, all-day and multi-day events are bars that run over the days, and a day with more events than fit ends in "+N more".',
  ),
  render: () => view('month'),
};

/** The week: seven columns of hours. */
export const Week: Story = {
  parameters: about(
    'The week has a column for each day (the weekday over its date, today in a filled circle), the week number, an all-day row on top and the hours below. Events that overlap share the width of the column, and a line marks the time now.',
  ),
  render: () => view('week'),
};

/** The day: one column of hours. */
export const Day: Story = {
  parameters: about(
    'The day is the week with one column, wide enough to read the details of each event.',
  ),
  render: () => view('day'),
};

/** The list: the events of the month, day by day. */
export const List: Story = {
  parameters: about(
    'The list shows only the days that have events: the date number and the month and weekday on the left, and each event on a row with a colored dot, its time and its title in aligned columns.',
  ),
  render: () => view('agenda'),
};

/** The year: twelve small months. */
export const Year: Story = {
  parameters: about(
    'The year shows twelve small months. A mark under a day says it has events, one, two or more; a month name opens that month and Enter on a day opens it.',
  ),
  render: () => view('year'),
};

/** The year as twelve full months, one above the other. */
export const YearStacked: Story = {
  parameters: about(
    'With yearLayout="stacked" every month of the year is a full month grid with its events, one above the other, each row with its week number. Scroll the page to read the year.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="year" yearLayout="stacked" ${base} /></div>`,
  }),
};

/** The year as one run of weeks. */
export const YearContinuous: Story = {
  parameters: about(
    'With yearLayout="continuous" the weeks of the year run on in one grid that scrolls, the weekdays stay on top, the first day of each month is named and the months alternate in shade.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="year" yearLayout="continuous" ${base} /></div>`,
  }),
};

/** "+N more" opens a popover with the day. */
export const MoreEvents: Story = {
  parameters: about(
    'A day with more events than maxEventsPerDay ends in "+N more". It opens a popover with every event of the day and a button to open the day; moreLink="day" goes straight to the day view instead.',
  ),
  render: () => ({
    props: {
      events: [
        ...sampleEvents(),
        ...Array.from({ length: 4 }, (_, index) => ({
          id: `extra-${index}`,
          title: `Extra ${index + 1}`,
          start: new Date(2026, 2, 11, 12 + index),
          end: new Date(2026, 2, 11, 13 + index),
        })),
      ],
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" [maxEventsPerDay]="2" ${base} /></div>`,
  }),
};
