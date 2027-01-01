import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCalendar } from './calendar';

const meta: Meta<AndesCalendar> = {
  title: 'Data Display/Calendar/Navigator',
  component: AndesCalendar,
  decorators: [moduleMetadata({ imports: [AndesButton] })],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesCalendar>;

const font = 'font-family: var(--andes-font-family), sans-serif;';
const note = `${font} font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-muted-foreground); max-width: 40rem; margin: 0 0 1rem;`;
const mono = `${font} font-size: 0.75rem; color: var(--andes-color-muted-foreground);`;

const about = (story: string) => ({ docs: { description: { story } } });

const date = signal<Date | null>(new Date(2026, 2, 11));

/** Two-way date. */
export const DateBinding: Story = {
  parameters: about(
    'date is the day a bigger view beside the calendar shows, two-way: a date given from outside becomes the selected day and the month on show follows it, and picking a day writes it back. Bind the same field to that view and the calendar is its navigator.',
  ),
  render: () => ({
    props: {
      date,
      next: () => {
        const current = date();
        if (current) {
          date.set(new Date(current.getFullYear(), current.getMonth() + 1, 1));
        }
      },
    },
    template: `
      <p style="${note}">date is the day a bigger view beside the calendar shows, two-way. Pick a day, or use the buttons to move the date from outside.</p>
      <div style="display: flex; gap: 2rem; align-items: flex-start; flex-wrap: wrap;">
        <andes-calendar [(date)]="date" locale="en-US" [weekStartsOn]="1" />
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <span style="${mono}">date: {{ date()?.toDateString() }}</span>
          <span style="${mono}">Move it from outside:</span>
          <andes-button variant="outline" (click)="next()">Next month</andes-button>
        </div>
      </div>`,
  }),
};

/** Highlighting the week. */
export const HighlightWeek: Story = {
  parameters: about(
    'highlight marks the days the bigger view shows behind the day chips: here the week of the date, so a calendar beside a week view says which week it is on. A month and a day work the same way.',
  ),
  render: () => ({
    props: { date: signal<Date | null>(new Date(2026, 2, 11)) },
    template: `<andes-calendar [(date)]="date" highlight="week" locale="en-US" [weekStartsOn]="1" />`,
  }),
};

/** Highlighting a month or a range. */
export const HighlightMonthAndRange: Story = {
  parameters: about(
    'highlight also takes a month of the date, or a range of dates given as { start, end }, for a view that shows a fixed span.',
  ),
  render: () => ({
    props: {
      date: signal<Date | null>(new Date(2026, 2, 11)),
      range: { start: new Date(2026, 2, 16), end: new Date(2026, 2, 20) },
    },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <andes-calendar [(date)]="date" highlight="month" locale="en-US" [weekStartsOn]="1" />
        <andes-calendar [(date)]="date" [highlight]="range" locale="en-US" [weekStartsOn]="1" />
      </div>`,
  }),
};

/** Marks under the days with events. */
export const WithMarks: Story = {
  parameters: about(
    'marks takes the days to mark with a dot under the number, as dates or as { date, count }: a day with several events gets a longer dot. The marked days are also named for assistive technology.',
  ),
  render: () => ({
    props: {
      date: signal<Date | null>(new Date(2026, 2, 11)),
      marks: [
        new Date(2026, 2, 4),
        new Date(2026, 2, 11),
        { date: new Date(2026, 2, 12), count: 3 },
        new Date(2026, 2, 18),
        new Date(2026, 2, 25),
      ],
    },
    template: `<andes-calendar [(date)]="date" highlight="week" [marks]="marks" locale="en-US" [weekStartsOn]="1" />`,
  }),
};

/** The side navigator. */
export const SideNavigator: Story = {
  parameters: about(
    "navigator lays the calendar out as the one beside a schedule: a bold title, the arrows and Today as the library's buttons at their default size, round day chips, a filled selected day, a ring for today, the highlighted week and a dot under the days with events.",
  ),
  render: () => ({
    props: {
      date: signal<Date | null>(new Date(2026, 2, 11)),
      marks: [
        new Date(2026, 2, 4),
        new Date(2026, 2, 11),
        { date: new Date(2026, 2, 12), count: 3 },
        new Date(2026, 2, 18),
        new Date(2026, 2, 25),
      ],
    },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap; align-items: flex-start;">
        <andes-calendar navigator [(date)]="date" highlight="week" [marks]="marks" locale="en-US" [weekStartsOn]="1" />
        <andes-calendar navigator showWeek [(date)]="date" highlight="week" [marks]="marks" locale="en-US" [weekStartsOn]="1" />
      </div>`,
  }),
};

/** The navigator in right-to-left and dark. */
export const NavigatorRightToLeftAndDark: Story = {
  parameters: about(
    'The navigator mirrors in a right-to-left page, with its arrows pointing the other way, and takes the dark theme from the tokens.',
  ),
  render: () => ({
    props: {
      date: signal<Date | null>(new Date(2026, 2, 11)),
      marks: [new Date(2026, 2, 4), new Date(2026, 2, 12)],
    },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <div dir="rtl"><andes-calendar navigator [(date)]="date" highlight="week" [marks]="marks" locale="ar" [weekStartsOn]="6" /></div>
        <div data-andes-theme="dark" style="padding: 1rem; background: var(--andes-color-background); color: var(--andes-color-foreground); border-radius: 8px;"><andes-calendar navigator [(date)]="date" highlight="week" [marks]="marks" locale="en-US" [weekStartsOn]="1" /></div>
      </div>`,
  }),
};
