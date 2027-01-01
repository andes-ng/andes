import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  mono,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
} from '../../testing/event-calendar-story-kit';
import {
  eventsIn,
  withDataKit,
} from '../../testing/event-calendar-data-story-kit';
import { AndesEventCalendar } from './event-calendar';
import type { AndesEventCalendarFeed } from './event-calendar-source';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Event sources',
  component: AndesEventCalendar,
  decorators: [withDescription, withDataKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

/** What the calendar reported, printed under the example. */
const logLines = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

/** A feed that answers after `delay` ms, and fails the first `failures` times. */
function feedOf(
  delay: number,
  failures: number,
  note: (message: string) => void,
): AndesEventCalendarFeed {
  const all = sampleEvents();
  let attempts = 0;
  return (range, signal) =>
    new Promise((resolve, reject) => {
      attempts++;
      note(
        `request ${attempts}: ${range.start.toLocaleDateString('en-US')} to ${range.end.toLocaleDateString('en-US')}`,
      );
      const timer = setTimeout(() => {
        if (attempts <= failures) {
          reject(new Error('offline'));
        } else {
          resolve(eventsIn(all, range.start, range.end));
        }
      }, delay);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        note(`request ${attempts} dropped`);
      });
    });
}

const sourced = (view: string, delay: number, failures: number, extra = '') => {
  const log = signal<string[]>([]);
  const note = (message: string) =>
    log.update((lines) => [message, ...lines].slice(0, 5));
  return {
    props: {
      log,
      note,
      feed: feedOf(delay, failures, note),
      today: TODAY,
      date: TODAY,
    },
    template: `<div style="${stage}">
      <andes-event-calendar aria-label="Studio calendar" [events]="feed" [(date)]="date" view="${view}" ${base} ${extra}
        (loading)="note($event ? 'loading' : 'loaded')" (loadError)="note('failed')" (datesSet)="note('showing ' + $event.title)" />
      ${logLines}
    </div>`,
  };
};

/** Events from a function. */
export const FromAFunction: Story = {
  parameters: about(
    'events can be a function of the visible range that returns the events or a promise of them. The calendar calls it for the days it shows, once a quiet moment passes after you step through the weeks, and not again for days it already holds.',
  ),
  render: () => sourced('week', 350, 0),
};

/** The loading state. */
export const Loading: Story = {
  parameters: about(
    'While a request runs a slim bar moves under the toolbar, the view loses some of its color, the events already shown stay, and the loading output reports true. The signal handed to the function aborts when you move on, so a slow answer is dropped.',
  ),
  render: () => sourced('month', 6000, 0),
};

/** The error state with a retry. */
export const LoadErrorWithRetry: Story = {
  parameters: about(
    'When the request fails the calendar keeps what it shows, reports loadError and offers an alert with a Retry button. The first request of this story fails; Retry sends it again and it succeeds.',
  ),
  render: () => sourced('week', 500, 1),
};

/** A separate input for the function. */
export const EventSourceInput: Story = {
  parameters: about(
    'eventSource takes the function when events holds a list of your own: the two are shown together. Call refetch() on the calendar to load the days again, for instance after a change on the server.',
  ),
  render: () => {
    const shown = sourced('week', 300, 0);
    return {
      ...shown,
      props: {
        ...shown.props,
        own: [
          {
            id: 'own',
            title: 'Added by hand',
            start: new Date(2026, 2, 11, 15),
            end: new Date(2026, 2, 11, 16),
            color: 'pink',
          },
        ],
      },
      template: shown.template.replace(
        '[events]="feed"',
        '[events]="own" [eventSource]="feed"',
      ),
    };
  },
};

/** The valid range. */
export const ValidRange: Story = {
  parameters: about(
    'minDate and maxDate set the days that can be shown and chosen. The arrows and Today stop at the limits, days outside are dimmed with a hatch and cannot be selected, and events cannot be moved, resized or created on them.',
  ),
  render: () => ({
    props: {
      events: sampleEvents(),
      today: TODAY,
      date: TODAY,
      min: new Date(2026, 2, 4),
      max: new Date(2026, 2, 22),
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" [editable]="true" [minDate]="min" [maxDate]="max" ${base} /></div>`,
  }),
};

/** The visible range, reported. */
export const DatesSet: Story = {
  parameters: about(
    'datesSet reports every range the view shows, with its title, as soon as it changes; visibleRangeChange gives the same range without the title. Use either to load data for the days on screen.',
  ),
  render: () => {
    const log = signal<string[]>([]);
    return {
      props: {
        log,
        events: sampleEvents(),
        today: TODAY,
        date: TODAY,
        view: 'week',
        range: (set: { title: string; start: Date; end: Date; view: string }) =>
          log.update((lines) =>
            [
              `${set.view}: ${set.title} (${set.start.toLocaleDateString('en-US')} to ${set.end.toLocaleDateString('en-US')})`,
              ...lines,
            ].slice(0, 5),
          ),
      },
      template: `<div style="${stage}">
        <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" [(view)]="view" ${base} (datesSet)="range($event)" />
        ${logLines}
      </div>`,
    };
  },
};
