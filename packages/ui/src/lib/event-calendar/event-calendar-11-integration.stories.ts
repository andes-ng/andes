import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  mono,
  muted,
  ROOMS,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
} from '../../testing/event-calendar-story-kit';
import { withDataKit } from '../../testing/event-calendar-data-story-kit';
import { AndesEventCalendar } from './event-calendar';
import type { AndesEventCalendarReceive } from './event-calendar-external';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Integration',
  component: AndesEventCalendar,
  decorators: [withDescription, withDataKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const chipStyles = `
  .chip { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md, 6px); background: var(--andes-color-card, var(--andes-color-background)); color: var(--andes-color-foreground); font-family: var(--andes-font-family), sans-serif; font-size: 0.875rem; line-height: 1.25rem; cursor: grab; }
  .chip:focus-visible { outline: 2px solid var(--andes-color-focus-ring); outline-offset: 2px; }
  .chip[aria-pressed='true'] { border-color: var(--andes-color-primary); background: color-mix(in srgb, var(--andes-color-primary) 10%, transparent); }
  .dot { inline-size: 0.5rem; block-size: 0.5rem; border-radius: 999px; background: var(--c); }
`;

const dropLog = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const drops = (
  view: string,
  extra = '',
  props: Record<string, unknown> = {},
) => {
  const events = signal(sampleEvents().filter((event) => !event.recurrence));
  const log = signal<string[]>([]);
  return {
    styles: [chipStyles],
    props: {
      events,
      log,
      today: TODAY,
      date: TODAY,
      chips: [
        { title: 'Review', duration: 90, color: 'teal' },
        { title: 'Quick call', duration: 30, color: 'orange' },
        { title: 'Workshop', duration: '03:00', color: 'purple' },
        { title: 'Day off', allDay: true, color: 'red' },
      ],
      receive: (received: AndesEventCalendarReceive) => {
        events.update((list) => [...list, received.event]);
        log.update((lines) =>
          [
            `${received.event.title}: ${received.start.toLocaleString('en-US')} to ${received.end.toLocaleTimeString('en-US')}${received.resourceId ? ' in ' + received.resourceId : ''} (${received.source})`,
            ...lines,
          ].slice(0, 5),
        );
      },
      swatch: {
        teal: '#14b8a6',
        orange: '#f97316',
        purple: '#a855f7',
        red: '#ef4444',
      } as Record<string, string>,
      ...props,
    },
    template: `<div style="${stage}">
      <p style="${muted} margin: 0 0 0.75rem;">Drag a card onto the calendar, or focus it, press Enter, move to a day or a slot with the arrow keys and press Enter again.</p>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-end: 1rem;">
        @for (chip of chips; track chip.title) {
        <div class="chip" [andesEventDraggable]="chip" [style.--c]="swatch[chip.color ?? 'teal']"><span class="dot"></span>{{ chip.title }}</div>
        }
      </div>
      <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="${view}" [droppable]="true" ${base} ${extra}
        (eventReceive)="receive($event)" />
      ${dropLog}
    </div>`,
  };
};

/** Drop external elements on the week. */
export const ExternalDrop: Story = {
  parameters: about(
    'Mark any element with andesEventDraggable and set droppable on the calendar. While you drag, the slots the event would fill are marked; on the drop eventReceive gives the new event and externalDrop the slot, and your application stores it. The calendar never changes events itself.',
  ),
  render: () => drops('week'),
};

/** Drop on resource columns. */
export const ExternalDropOnResources: Story = {
  parameters: about(
    'With resource columns the event lands in the column it is dropped on and eventReceive reports its resourceId. A rule such as eventAllow or a constraint refuses a place while you drag: the cells turn red and nothing is dropped.',
  ),
  render: () =>
    drops(
      'day',
      `[resources]="rooms" [businessHours]="hours" [eventConstraint]="'businessHours'"`,
      {
        rooms: ROOMS,
        hours: { from: '09:00', to: '18:00' },
      },
    ),
};

/** Drop on the month. */
export const ExternalDropOnTheMonth: Story = {
  parameters: about(
    'In the month grid an element with a duration lands at nine in the morning of the day, and one without a duration, or marked allDay, becomes an all-day event. In the all-day row of the week it is always all-day.',
  ),
  render: () => drops('month'),
};

/** The display time zone. */
export const TimeZone: Story = {
  parameters: about(
    'timeZone takes an IANA name and draws every event on the wall clock of that zone; the events themselves stay instants, so what the calendar reports (clicks, moves, selections, ranges) is in real time. Daylight-saving changes of the zone are followed.',
  ),
  render: () => {
    const zone = signal('America/Lima');
    return {
      props: {
        zone,
        zones: [
          { value: 'America/Lima', label: 'Lima' },
          { value: 'Europe/Madrid', label: 'Madrid' },
          { value: 'Asia/Tokyo', label: 'Tokyo' },
          { value: 'local', label: 'This device' },
        ],
        events: [
          {
            id: 'standup',
            title: 'Standup, 15:00 UTC',
            start: new Date(Date.UTC(2026, 2, 11, 15)),
            end: new Date(Date.UTC(2026, 2, 11, 16)),
            color: 'blue',
          },
          {
            id: 'handoff',
            title: 'Handoff, 22:00 UTC',
            start: new Date(Date.UTC(2026, 2, 11, 22)),
            end: new Date(Date.UTC(2026, 2, 11, 23, 30)),
            color: 'green',
          },
        ],
        today: TODAY,
        date: TODAY,
      },
      template: `<div style="${stage}">
        <andes-segmented aria-label="Time zone" [options]="zones" [value]="zone()" (valueChange)="$event && zone.set($event)" style="margin-block-end: 1rem;" />
        <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="day" [timeZone]="zone()" ${base} />
      </div>`,
    };
  },
};

/** Printing. */
export const Printing: Story = {
  parameters: about(
    'On paper the calendar drops its navigation and view switch, opens the month cells to show every event instead of "+N more", lets the grids grow past their scroll area, keeps the colors and avoids splitting a view across pages. Use the button to open the print dialog.',
  ),
  render: () => ({
    props: {
      events: sampleEvents(),
      today: TODAY,
      date: TODAY,
      print: () => window.print(),
    },
    template: `<div style="${stage}">
      <andes-button variant="outline" (click)="print()" style="margin-block-end: 1rem;">Print this month</andes-button>
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" ${base} />
    </div>`,
  }),
};
