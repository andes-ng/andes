import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';

import { AndesCalendar } from './calendar';

/** Pinned so the docs render the same grid regardless of when they are built. */
const FEBRUARY_2024 = new Date(2024, 1, 1);

const CAPTION =
  'margin: 0 0 0.5rem; font: 0.75rem/1.25rem var(--andes-font-family), sans-serif; color: var(--andes-color-muted-foreground);';
const ROW =
  'display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: flex-start;';

const meta: Meta<AndesCalendar> = {
  title: 'Data Display/Calendar/Selection',
  component: AndesCalendar,
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [AndesButton] })],
};

export default meta;

type Story = StoryObj<AndesCalendar>;

/**
 * Pre-selected values, so the treatments show without clicking through a selection
 * first: a single day, a range (boundary and interior cells), two months side by side as
 * the range picker shows them (with the start picked, hovering or arrowing previews the
 * range the next pick would close), and a range of months picked in the month grid.
 */
export const Selection: Story = {
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      day: new Date(2024, 1, 15),
      range: { start: new Date(2024, 1, 10), end: new Date(2024, 1, 18) },
      twoMonths: { start: new Date(2024, 1, 20), end: null },
      monthRange: { start: new Date(2024, 2, 1), end: new Date(2024, 7, 1) },
      caption: CAPTION,
      row: ROW,
    },
    template: `
      <div [style]="row">
        <div>
          <p [style]="caption">Single day</p>
          <andes-calendar locale="en-US" [value]="day" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Range</p>
          <andes-calendar mode="range" locale="en-US" [value]="range" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Two months, start picked</p>
          <andes-calendar mode="range" locale="en-US" [numberOfMonths]="2" [defaultMonth]="febMonth" [(value)]="twoMonths" />
        </div>
        <div>
          <p [style]="caption">Range of months</p>
          <andes-calendar mode="range" picker="month" locale="en-US" [(value)]="monthRange" />
        </div>
      </div>
    `,
  }),
};

/**
 * `mode="multiple"` selects any number of separate days: each click (or Enter/Space)
 * toggles a day, and the value is a `Date[]` in order. `maxCount` caps it - with three
 * days picked, the rest are disabled until one is toggled off. It works with the period
 * pickers too (months here).
 */
export const Multiple: Story = {
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      days: [
        new Date(2024, 1, 6),
        new Date(2024, 1, 14),
        new Date(2024, 1, 22),
      ],
      cappedDays: [new Date(2024, 1, 5), new Date(2024, 1, 7)],
      monthList: [new Date(2024, 0, 1), new Date(2024, 3, 1)],
      caption: CAPTION,
      row: ROW,
    },
    template: `
      <div [style]="row">
        <div>
          <p [style]="caption">multiple: {{ days.length }} selected</p>
          <andes-calendar mode="multiple" locale="en-US" [(value)]="days" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">maxCount = 3</p>
          <andes-calendar mode="multiple" locale="en-US" [maxCount]="3" [(value)]="cappedDays" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">picker="month"</p>
          <andes-calendar mode="multiple" picker="month" locale="en-US" [(value)]="monthList" />
        </div>
      </div>
    `,
  }),
};

/**
 * Limits on what can be picked: `min`/`max` inside the month, `min`/`max` landing exactly
 * on the visible month's first and last day, a `dateDisabled` predicate (weekends) and
 * the `disabled` calendar.
 */
export const Constraints: Story = {
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      inside: [new Date(2024, 1, 8), new Date(2024, 1, 22)],
      edges: [new Date(2024, 1, 1), new Date(2024, 1, 29)],
      weekends: (date: Date) => date.getDay() === 0 || date.getDay() === 6,
      caption: CAPTION,
      row: ROW,
    },
    template: `
      <div [style]="row">
        <div>
          <p [style]="caption">min = Feb 8, max = Feb 22</p>
          <andes-calendar locale="en-US" [defaultMonth]="febMonth" [min]="inside[0]" [max]="inside[1]" />
        </div>
        <div>
          <p [style]="caption">min and max on the month edges</p>
          <andes-calendar locale="en-US" [defaultMonth]="febMonth" [min]="edges[0]" [max]="edges[1]" />
        </div>
        <div>
          <p [style]="caption">Weekends through dateDisabled</p>
          <andes-calendar locale="en-US" [defaultMonth]="febMonth" [dateDisabled]="weekends" />
        </div>
        <div>
          <p [style]="caption">disabled</p>
          <andes-calendar locale="en-US" disabled [defaultMonth]="febMonth" />
        </div>
      </div>
    `,
  }),
};

/**
 * `panelView` picks the grid to show (here the year grid of a day picker);
 * `cellSelect` reports each pick with the grid it came from, so a year or
 * month on the way down to a day can be told apart from the day itself.
 */
export const PanelViewAndSelectSource: Story = {
  render: () => ({
    props: {
      defaultMonth: FEBRUARY_2024,
      panelView: 'year',
      log: [] as string[],
      record(info: { date: Date; source: string }) {
        this['log'] = [
          ...(this['log'] as string[]),
          `${info.source}: ${info.date.toDateString()}`,
        ];
      },
    },
    template: `
      <div style="display: flex; gap: 1.5rem; align-items: flex-start;">
        <andes-calendar locale="en-US" [defaultMonth]="defaultMonth" [panelView]="panelView" (cellSelect)="record($event)" aria-label="Pick a day" />
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <div style="display: flex; gap: 0.5rem;">
            <andes-button variant="outline" (click)="panelView = 'year'">Years</andes-button>
            <andes-button variant="outline" (click)="panelView = 'month'">Months</andes-button>
            <andes-button variant="outline" (click)="panelView = 'date'">Days</andes-button>
          </div>
          <div style="font: 0.75rem/1.5 ui-monospace, monospace;">
            @for (line of log; track $index) {
              <div>{{ line }}</div>
            }
          </div>
        </div>
      </div>
    `,
  }),
};
