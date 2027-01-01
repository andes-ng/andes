import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  caption,
  grid,
  page,
  panel,
  state,
  withDescription,
  withRecurrencePickerKit,
} from '../../testing/recurrence-picker-story-kit';
import { AndesRecurrencePicker } from './recurrence-picker';

const meta: Meta<AndesRecurrencePicker> = {
  title: 'Data Entry/Recurrence Picker/Customization',
  component: AndesRecurrencePicker,
  decorators: [withDescription, withRecurrencePickerKit],
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

/** Fewer choices. */
export const SomeChoices: Story = {
  parameters: about(
    'freqs lists the frequencies the first list offers; with presets and cycle off it is only a weekly or a monthly repeat, or none.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', byDay: ['WE'] }),
    template: panel(
      `[freqs]="['WEEKLY', 'MONTHLY']" [presets]="false" [cycle]="false"`,
    ),
  }),
};

/** Without an end. */
export const NotEndable: Story = {
  parameters: about(
    'endModes limited to never leaves the end out: a series runs until its owner stops it, and a rule written with until or count keeps it.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY' }),
    template: panel(`[endModes]="['never']"`),
  }),
};

/** Week starting on Sunday. */
export const WeekStartsOnSunday: Story = {
  parameters: about(
    'weekStart puts Sunday first in the weekday buttons and in the rule, which changes which days share a fortnight in an every-other-week series.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', interval: 2, byDay: ['SU', 'MO'] }),
    template: panel('[weekStart]="0"'),
  }),
};

const SPANISH_UNITS = {
  HOURLY: ['hora', 'horas'],
  DAILY: ['día', 'días'],
  WEEKLY: ['semana', 'semanas'],
  MONTHLY: ['mes', 'meses'],
  YEARLY: ['año', 'años'],
} as const;

const SPANISH = {
  group: 'Repetir',
  repeat: 'Repetir',
  choices: {
    none: 'No se repite',
    hourly: 'Cada hora',
    daily: 'Cada día',
    weekday: 'Cada día laborable (lunes a viernes)',
    weekly: 'Cada semana',
    monthly: 'Cada mes',
    yearly: 'Cada año',
    cycle: 'Días de trabajo y de descanso',
  },
  interval: 'Cada',
  unit: (frequency: keyof typeof SPANISH_UNITS, count: number) =>
    SPANISH_UNITS[frequency][count === 1 ? 0 : 1],
  weekdays: 'Repetir el',
  monthlyOnDay: (day: number) => `El día ${day}`,
  monthlyOnLast: 'El último día',
  daysOn: 'Días de trabajo',
  daysOff: 'Días de descanso',
  ends: 'Termina',
  endsNever: 'Nunca',
  endsOnDate: 'El',
  endsAfter: 'Después de',
  occurrences: (count: number) => (count === 1 ? 'vez' : 'veces'),
  next: 'Próximas fechas',
  doesNotRepeat: 'No se repite',
  every: (frequency: keyof typeof SPANISH_UNITS, interval: number) =>
    `Cada ${interval === 1 ? '' : `${interval} `}${SPANISH_UNITS[frequency][interval === 1 ? 0 : 1]}`,
  on: (list: string) => `el ${list}`,
  until: (date: string) => `hasta el ${date}`,
  times: (count: number) => `${count} veces`,
  cycle: (on: number, off: number) =>
    `${on} días de trabajo y ${off} de descanso`,
};

/** In Spanish. */
export const Spanish: Story = {
  parameters: about(
    'locale writes the weekday, month and date names, and labels replaces every word of the control; the sentence of the summary is built from the same labels.',
  ),
  render: () => ({
    props: {
      ...state({ freq: 'WEEKLY', byDay: ['MO', 'WE'], until: '2026-06-30' }),
      labels: SPANISH,
    },
    template: panel('[labels]="labels"', 'es'),
  }),
};

/** Sizes. */
export const Sizes: Story = {
  parameters: about(
    'size follows the form, or is set on the picker: small, medium or large, applied to every control inside it.',
  ),
  render: () => ({
    props: {
      ...state({ freq: 'WEEKLY', byDay: ['MO', 'WE'] }),
      sizes: ['sm', 'md', 'lg'],
    },
    template: `<div style="${grid}">
      @for (size of sizes; track size) {
        <div>
          <div style="${caption}">size = {{ size }}</div>
          <div style="${page}"><andes-recurrence-picker aria-label="Repeat" [value]="value" [start]="start" [size]="size" [preview]="0" locale="en-US" /></div>
        </div>
      }
    </div>`,
  }),
};

/** Without the summary and the dates. */
export const Compact: Story = {
  parameters: about(
    'showSummary=false and preview=0 leave only the controls, for a place where the sentence is already shown elsewhere.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', byMonthDay: [-1] }),
    template: `<div style="${page}"><andes-recurrence-picker aria-label="Repeat" [(value)]="value" [start]="start" [showSummary]="false" [preview]="0" locale="en-US" /></div>`,
  }),
};

/** The compact layout. */
export const CompactLayout: Story = {
  parameters: about(
    'compact puts each label over its control, tightens the gaps and leaves the list of next dates out, for a popover or a narrow column. The controls keep their default size.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'] }),
    template: `<div style="${page} max-inline-size: 22rem;"><andes-recurrence-picker aria-label="Repeat" compact [(value)]="value" [start]="start" locale="en-US" /></div>`,
  }),
};

/** Dates to skip. */
export const SkippedDates: Story = {
  parameters: about(
    'exceptions adds a "Skip dates" row: pick a date to leave it out of the series, and remove it with the tag. The days are written to the rule, so the value is an object (the text format has no place for them).',
  ),
  render: () => ({
    props: state({
      freq: 'DAILY',
      cycle: { on: 14, off: 7 },
      exceptions: ['2026-03-13', '2026-03-17'],
    }),
    template: panel('exceptions'),
  }),
};

/** Quick picks for a cycle. */
export const CyclePresetsList: Story = {
  parameters: about(
    'cyclePresets sets the quick picks above the days on and off; the one matching the numbers is selected, and typing other numbers leaves none selected. Here a 14 on, 7 off pick sits beside two others.',
  ),
  render: () => ({
    props: {
      ...state({ freq: 'DAILY', cycle: { on: 14, off: 7 } }),
      presets: [
        { on: 14, off: 7 },
        { on: 10, off: 4 },
        { on: 28, off: 7 },
      ],
    },
    template: panel('[cyclePresets]="presets"'),
  }),
};
