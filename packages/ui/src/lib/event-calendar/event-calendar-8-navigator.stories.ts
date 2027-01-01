import type { Meta, StoryObj } from '@storybook/angular-vite';
import { signal } from '@angular/core';

import {
  about,
  eventStore,
  sampleEvents,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/With a navigator',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const layout =
  'display: grid; grid-template-columns: 16rem minmax(0, 1fr); gap: 1.5rem; align-items: start; max-inline-size: 76rem; --andes-event-calendar-scroll-height: 28rem;';

/** A small calendar beside the big one. */
export const SideNavigator: Story = {
  parameters: about(
    'The same date is bound to both: choosing a day in the small calendar moves the event calendar, and stepping the event calendar moves the small one, month included. highlight marks the days the big view shows.',
  ),
  render: () => ({
    props: {
      events: sampleEvents(),
      date: signal<Date | null>(TODAY),
      view: signal('week'),
      today: TODAY,
    },
    template: `
      <div style="${layout}">
        <andes-calendar [(date)]="date" [highlight]="view() === 'week' ? 'week' : view() === 'day' ? 'day' : view() === 'month' ? 'month' : null" locale="en-US" [weekStartsOn]="1" />
        <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" [(view)]="view" [today]="today" locale="en-US" [weekStart]="1" />
      </div>`,
  }),
};

/** The navigator marks the days with events. */
export const NavigatorWithMarks: Story = {
  parameters: about(
    'The cell template of the small calendar draws a dot under the days that have events, from the same list the event calendar shows, and the editable calendar keeps both in step.',
  ),
  render: () => {
    const store = eventStore();
    const key = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return {
      props: {
        ...store,
        date: signal<Date | null>(TODAY),
        today: TODAY,
        busy: () =>
          new Set(
            store.events().map((event) => key(new Date(event.start as Date))),
          ),
        key,
      },
      template: `
      <ng-template #cell let-date let-cell="cell">
        <span style="position: relative; display: inline-flex; justify-content: center;">
          {{ cell.dayOfMonth }}
          @if (busy().has(key(date))) { <span style="position: absolute; inset-block-end: -3px; inline-size: 4px; block-size: 4px; border-radius: 50%; background: var(--andes-color-primary);"></span> }
        </span>
      </ng-template>
      <div style="${layout}">
        <andes-calendar [(date)]="date" highlight="week" [cellTemplate]="cell" locale="en-US" [weekStartsOn]="1" />
        <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="week" [editable]="true" [today]="today" locale="en-US" [weekStart]="1"
          (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)" />
      </div>`,
    };
  },
};
