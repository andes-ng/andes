import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesCalendar } from './calendar';

/** Pinned so the docs render the same grid regardless of when they are built. */
const FEBRUARY_2024 = new Date(2024, 1, 1);

const meta: Meta<AndesCalendar> = {
  title: 'Data Display/Calendar/Basics',
  component: AndesCalendar,
  tags: ['autodocs'],
  argTypes: {
    mode: { control: 'select', options: ['single', 'range', 'multiple'] },
    locale: {
      control: 'select',
      options: ['en-US', 'es-PE', 'es-ES', 'fr-FR', 'ja-JP'],
    },
    weekStartsOn: { control: 'select', options: [0, 1, 6] },
    showOutsideDays: { control: 'boolean' },
    fixedWeeks: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    mode: 'single',
    locale: 'en-US',
    weekStartsOn: 0,
    showOutsideDays: true,
    fixedWeeks: false,
    disabled: false,
  },
  render: (args) => ({
    props: { ...args, defaultMonth: FEBRUARY_2024 },
    template: `<andes-calendar
      [mode]="mode"
      [locale]="locale"
      [weekStartsOn]="weekStartsOn"
      [showOutsideDays]="showOutsideDays"
      [fixedWeeks]="fixedWeeks"
      [disabled]="disabled"
      [defaultMonth]="defaultMonth" />`,
  }),
};

export default meta;

type Story = StoryObj<AndesCalendar>;

/** The playground: the `mode` control switches to range selection (see Selection for ranges). */
export const Single: Story = {};

const CAPTION =
  'margin: 0 0 0.5rem; font: 0.75rem/1.25rem var(--andes-font-family), sans-serif; color: var(--andes-color-muted-foreground);';
const ROW =
  'display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: flex-start;';

/**
 * Grid layout options (also available as controls on the playground): `weekStartsOn`
 * (Monday first), `showOutsideDays` off, `fixedWeeks` (always six rows) and `showWeek`,
 * the ISO week numbers (Monday-first) in their own row-header column. Then months that stress
 * the grid: February 2024 is a leap February (the grid must run to the 29th), and December
 * 2024 has trailing cells that belong to January *2025*. Last, month and weekday names come
 * from `Intl`, so no locale is hard-coded.
 */
export const Layout: Story = {
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      december: new Date(2024, 11, 1),
      caption: CAPTION,
      row: ROW,
    },
    template: `
      <div [style]="row">
        <div>
          <p [style]="caption">Monday first</p>
          <andes-calendar locale="en-US" [weekStartsOn]="1" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Outside days hidden</p>
          <andes-calendar locale="en-US" [showOutsideDays]="false" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Fixed weeks</p>
          <andes-calendar locale="en-US" fixedWeeks [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Week numbers</p>
          <andes-calendar locale="en-GB" [weekStartsOn]="1" showWeek [defaultMonth]="december" />
        </div>
        <div>
          <p [style]="caption">Leap February</p>
          <andes-calendar locale="en-US" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">Month rollover</p>
          <andes-calendar locale="en-US" [defaultMonth]="december" />
        </div>
        <div>
          <p [style]="caption">es-PE</p>
          <andes-calendar locale="es-PE" [weekStartsOn]="1" [defaultMonth]="febMonth" />
        </div>
        <div>
          <p [style]="caption">ja-JP</p>
          <andes-calendar locale="ja-JP" [defaultMonth]="febMonth" />
        </div>
      </div>
    `,
  }),
};

/**
 * `fullscreen`: a full-width grid. The first calendar holds `cellTemplate` content under
 * the day number; the second uses `fullCellTemplate`, which draws each cell from scratch,
 * the day number included - here an availability board.
 */
export const Fullscreen: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      febMonth: FEBRUARY_2024,
      picked: new Date(2024, 1, 14),
      events: {
        '2024-02-05': ['Sprint planning'],
        '2024-02-14': ['Design review', 'Release 2.4'],
        '2024-02-21': ['Retro'],
      } as Record<string, string[]>,
      key: (date: Date) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      seats: (date: Date) => (date.getDate() * 7) % 13,
    },
    template: `
      <ng-template #cell let-date let-cell="cell">
        @if (cell.view === 'date') {
          @for (event of events[key(date)] ?? []; track event) {
            <div style="overflow: hidden; margin-top: 2px; padding: 1px 4px; border-radius: 4px; background: var(--andes-color-accent); color: var(--andes-color-accent-foreground); white-space: nowrap; text-overflow: ellipsis;">{{ event }}</div>
          }
        }
      </ng-template>
      <ng-template #full let-date let-cell="cell">
        <span style="display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
          <strong style="font-size: 1rem;">{{ cell.text }}</strong>
          @if (!cell.outside) {
            <span style="font-size: 0.75rem;" [style.color]="seats(date) ? 'var(--andes-color-muted-foreground)' : 'var(--andes-color-danger-text)'">
              {{ seats(date) ? seats(date) + ' seats left' : 'Full' }}
            </span>
          }
        </span>
      </ng-template>
      <div style="padding: 1rem; display: flex; flex-direction: column; gap: 2rem;">
        <andes-calendar fullscreen locale="en-US" [defaultMonth]="febMonth" [(value)]="picked" [cellTemplate]="cell" />
        <andes-calendar fullscreen locale="en-US" [defaultMonth]="febMonth" [fullCellTemplate]="full" />
      </div>
    `,
  }),
};
