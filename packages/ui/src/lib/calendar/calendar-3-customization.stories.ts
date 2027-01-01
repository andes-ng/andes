import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesSelect } from '../select';
import { AndesCalendar } from './calendar';

/** Pinned so the docs render the same grid regardless of when they are built. */
const FEBRUARY_2024 = new Date(2024, 1, 1);

const CAPTION =
  'margin: 0 0 0.5rem; font: 0.75rem/1.25rem var(--andes-font-family), sans-serif; color: var(--andes-color-muted-foreground);';
const ROW =
  'display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: flex-start;';

const meta: Meta<AndesCalendar> = {
  title: 'Data Display/Calendar/Customization',
  component: AndesCalendar,
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<AndesCalendar>;

/**
 * `picker` sets the selection granularity. The caption climbs to the coarser
 * grid (days → months → years); picking there drills back down.
 */
export const PickerModes: Story = {
  render: () => ({
    props: {
      week: new Date(2024, 1, 12),
      month: new Date(2024, 1, 1),
      quarter: new Date(2024, 3, 1),
      year: new Date(2024, 0, 1),
    },
    template: `
      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: flex-start;">
        <andes-calendar locale="en-US" picker="week" [weekStartsOn]="1" [value]="week" aria-label="Week picker" />
        <andes-calendar locale="en-US" picker="month" [value]="month" aria-label="Month picker" />
        <andes-calendar locale="en-US" picker="quarter" [value]="quarter" aria-label="Quarter picker" />
        <andes-calendar locale="en-US" picker="year" [value]="year" aria-label="Year picker" />
      </div>
    `,
  }),
};

/**
 * `cellTemplate` customises each cell. The context carries the date, the
 * resolved cell state and the grid it belongs to.
 */
export const CustomCells: Story = {
  render: () => ({
    props: {
      defaultMonth: FEBRUARY_2024,
      busy: (date: Date) => [5, 12, 13, 21].includes(date.getDate()),
    },
    template: `
      <ng-template #cell let-date let-cell="cell">
        <span style="display: inline-flex; flex-direction: column; align-items: center; line-height: 1;">
          {{ cell.text }}
          <span [style.visibility]="busy(date) && !cell.outside ? 'visible' : 'hidden'"
                style="width: 4px; height: 4px; margin-top: 2px; border-radius: 50%; background: currentColor;"></span>
        </span>
      </ng-template>
      <andes-calendar locale="en-US" [defaultMonth]="defaultMonth" [cellTemplate]="cell" />
    `,
  }),
};

/**
 * `headerTemplate` replaces the navigation header. The context exposes the
 * visible month plus `goTo` and `setView` - here driving two `AndesSelect`s (for
 * month and year selects alone, `captionLayout` has them built in).
 */
export const CustomHeader: Story = {
  render: () => ({
    moduleMetadata: { imports: [AndesSelect] },
    props: {
      defaultMonth: FEBRUARY_2024,
      monthOptions: Array.from({ length: 12 }, (_, month) => ({
        value: month,
        label: new Intl.DateTimeFormat('en-US', { month: 'long' }).format(
          new Date(2024, month, 1),
        ),
      })),
      yearOptions: [2022, 2023, 2024, 2025, 2026].map((year) => ({
        value: year,
        label: String(year),
      })),
      toDate: (year: string | number, month: string | number) =>
        new Date(Number(year), Number(month), 1),
    },
    template: `
      <ng-template #header let-month let-goTo="goTo">
        <div style="display: flex; gap: 0.5rem;">
          <andes-select size="sm" aria-label="Month" style="width: 8rem;" [showSearch]="false" [options]="monthOptions" [value]="month.getMonth()" (selectionChange)="goTo(toDate(month.getFullYear(), $event))" />
          <andes-select size="sm" aria-label="Year" style="width: 6.5rem;" [showSearch]="false" [options]="yearOptions" [value]="month.getFullYear()" (selectionChange)="goTo(toDate($event, month.getMonth()))" />
        </div>
      </ng-template>
      <andes-calendar locale="en-US" [defaultMonth]="defaultMonth" [headerTemplate]="header" />
    `,
  }),
};

/**
 * `captionLayout` puts the library's own select (`AndesSelect`, small and borderless)
 * in the header for the month and the year, in place of the caption: keyboard operable
 * and labelled ("Month", "Year"), its list opening above any popover around it. The
 * year list runs from `min` to `max` (here 2023-2025, with the months outside them
 * disabled), from `startYear`/`endYear`, or a hundred years either side.
 * With `numberOfMonths` each month has its own selects; in RTL the header mirrors.
 * `dropdown-months` / `dropdown-years` keep only one of the two as a select.
 */
export const CaptionDropdowns: Story = {
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      earliest: new Date(2023, 2, 15),
      latest: new Date(2025, 9, 2),
      caption: CAPTION,
      row: ROW,
    },
    template: `
      <div [style]="row">
        <div>
          <p [style]="caption">dropdown, min Mar 15 2023 / max Oct 2 2025</p>
          <andes-calendar locale="en-US" captionLayout="dropdown" [min]="earliest" [max]="latest" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Two months, range</p>
          <andes-calendar mode="range" locale="en-US" captionLayout="dropdown" [numberOfMonths]="2" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">dropdown-years, startYear 2000 / endYear 2030</p>
          <andes-calendar locale="en-US" captionLayout="dropdown-years" [startYear]="2000" [endYear]="2030" [defaultMonth]="febMonth" />
        </div>
        <div dir="rtl">
          <p [style]="caption">RTL, ar-EG</p>
          <andes-calendar locale="ar-EG" captionLayout="dropdown" [defaultMonth]="febMonth" />
        </div>
      </div>
    `,
  }),
};
