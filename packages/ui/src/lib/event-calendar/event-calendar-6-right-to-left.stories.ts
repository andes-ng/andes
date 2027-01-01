import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import type { AndesCalendarEvent } from './event-calendar-model';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Right to left',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded', dir: 'rtl' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const at = (day: number, hour = 0, minute = 0) =>
  new Date(2026, 2, day, hour, minute);

const events: AndesCalendarEvent[] = [
  {
    id: 'a',
    title: 'اجتماع الفريق',
    start: at(11, 10),
    end: at(11, 11, 30),
    color: 'purple',
  },
  {
    id: 'b',
    title: 'مراجعة التصميم',
    start: at(11, 10, 30),
    end: at(11, 12),
    color: 'teal',
  },
  {
    id: 'c',
    title: 'إطلاق المنتج',
    start: at(16),
    end: at(19),
    allDay: true,
    color: 'red',
  },
  {
    id: 'd',
    title: 'غداء',
    start: at(12, 13),
    end: at(12, 14),
    color: 'orange',
  },
];

const rtl = (view: string, editable = false) => ({
  props: { events, today: TODAY, date: TODAY },
  template: `<div style="${stage}"><andes-event-calendar aria-label="التقويم" [events]="events" [(date)]="date" view="${view}" [editable]="${editable}" locale="ar" [today]="today" [weekStart]="6" style="--andes-event-calendar-scroll-height: 28rem;" /></div>`,
});

/** The month. */
export const RightToLeftMonth: Story = {
  parameters: about(
    'Under a right-to-left document the first day is on the right, bars run toward the left, the toolbar mirrors and the arrows of the toolbar point the other way. Every offset is logical, so no rule is needed.',
  ),
  render: () => rtl('month'),
};

/** The week. */
export const RightToLeftWeek: Story = {
  parameters: about(
    'The hour column moves to the right and time runs from right to left across the days; the arrow keys follow the reading direction, so Left goes to the next day.',
  ),
  render: () => rtl('week', true),
};

/** The list and the year. */
export const RightToLeftList: Story = {
  parameters: about('The list and the year read from the right too.'),
  render: () => rtl('agenda'),
};
