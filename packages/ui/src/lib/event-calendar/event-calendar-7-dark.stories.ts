import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  ROOMS,
  sampleEvents,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Dark',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const DARK =
  'padding: 1.25rem; border-radius: var(--andes-radius-lg); background: var(--andes-color-background); color: var(--andes-color-foreground); max-inline-size: 72rem; --andes-event-calendar-scroll-height: 30rem;';

const dark = (view: string, extra = '') => ({
  props: { events: sampleEvents(), rooms: ROOMS, today: TODAY, date: TODAY },
  template: `<div data-andes-theme="dark" style="${DARK}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="${view}" ${base} ${extra} /></div>`,
});

/** The month on the dark theme. */
export const DarkMonth: Story = {
  parameters: about(
    'The dark theme is a data-andes-theme="dark" attribute on any ancestor, and the calendar follows it through the tokens alone: the grid lines, the shaded days, the events and the today marker.',
  ),
  render: () => dark('month'),
};

/** The week on the dark theme. */
export const DarkWeek: Story = {
  parameters: about(
    'In the week the events keep their hue over the dark surface, and the line of the time now stays visible.',
  ),
  render: () => dark('week'),
};

/** Resources on the dark theme. */
export const DarkResources: Story = {
  parameters: about(
    'The columns of the resources and their colors on the dark theme.',
  ),
  render: () => dark('day', `[resources]="rooms"`),
};
