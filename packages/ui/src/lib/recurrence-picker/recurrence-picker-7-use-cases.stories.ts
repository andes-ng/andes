import { JsonPipe } from '@angular/common';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import {
  about,
  mono,
  START,
  withDescription,
  withRecurrencePickerKit,
} from '../../testing/recurrence-picker-story-kit';
import { AndesSwitch } from '../switch';
import { AndesRecurrencePicker } from './recurrence-picker';
import type {
  AndesRecurrenceField,
  AndesRecurrenceTemplate,
} from './recurrence-picker-types';

/*
 * Real jobs the picker does. Every field, template and color here is declared by the story, the
 * way an application declares its own: the picker knows nothing about shifts.
 */

const meta: Meta<AndesRecurrencePicker> = {
  title: 'Data Entry/Recurrence Picker/Use cases',
  component: AndesRecurrencePicker,
  parameters: { layout: 'padded' },
  decorators: [
    withDescription,
    withRecurrencePickerKit,
    moduleMetadata({ imports: [AndesSwitch] }),
  ],
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

const COLORS = [
  { value: '#2563eb', label: 'Blue' },
  { value: '#0f766e', label: 'Teal' },
  { value: '#7c3aed', label: 'Violet' },
  { value: '#c2410c', label: 'Orange' },
] as const;

const SHIFT_FIELDS: readonly AndesRecurrenceField[] = [
  {
    key: 'role',
    label: 'Role',
    type: 'select',
    placeholder: 'Choose a role',
    options: [
      { value: 'operator', label: 'Operator' },
      { value: 'supervisor', label: 'Supervisor' },
      { value: 'guard', label: 'Guard' },
    ],
    section: 'Assignment',
  },
  {
    key: 'site',
    label: 'Site',
    type: 'text',
    placeholder: 'North plant',
    section: 'Assignment',
  },
  {
    key: 'seats',
    label: 'People needed',
    type: 'number',
    min: 1,
    unit: 'people',
    section: 'Assignment',
  },
  {
    key: 'color',
    label: 'Color',
    type: 'color',
    colors: COLORS,
    section: 'Appearance',
  },
  {
    key: 'notify',
    label: 'Notify the team',
    type: 'switch',
    hint: 'A message is sent when the shift is published.',
    section: 'Appearance',
  },
];

const ROTATIONS: readonly AndesRecurrenceTemplate[] = [
  {
    id: 'camp',
    label: 'Camp 14 × 7',
    hint: '07:00–19:00',
    rule: { freq: 'DAILY', cycle: { on: 14, off: 7 } },
    time: { start: '07:00', end: '19:00', breakMinutes: 60 },
    fieldValues: { color: '#2563eb' },
  },
  {
    id: 'six-one',
    label: 'Six and one',
    hint: '06:00–14:00',
    rule: { freq: 'DAILY', cycle: { on: 6, off: 1 } },
    time: { start: '06:00', end: '14:00', breakMinutes: 45 },
    fieldValues: { color: '#0f766e' },
  },
  {
    id: 'nights',
    label: 'Nights 4 × 4',
    hint: '19:00–07:00',
    rule: { freq: 'DAILY', cycle: { on: 4, off: 4 } },
    time: { start: '19:00', end: '07:00', breakMinutes: 60 },
    fieldValues: { color: '#7c3aed' },
  },
];

const frame = 'max-inline-size: 64rem;';

function shift(extra: Record<string, unknown>, attrs = '') {
  return {
    props: {
      start: START,
      fields: SHIFT_FIELDS,
      templates: ROTATIONS,
      value: { freq: 'DAILY', cycle: { on: 14, off: 7 } },
      time: { start: '07:00', end: '19:00', breakMinutes: 60 },
      values: { role: 'operator', seats: 6, color: '#2563eb', notify: true },
      ...extra,
    },
    template: `<div style="${frame}">
      <andes-recurrence-picker aria-label="Shift" sectioned timeRange startEditable exceptions locale="en-GB"
        [(value)]="value" [(time)]="time" [(fieldValues)]="values" [(start)]="start" [preview]="5"
        [previewViews]="['cycle', 'calendar', 'list']" ${attrs} />
    </div>`,
  };
}

/** A rotating shift. */
export const RotatingShift: Story = {
  parameters: about(
    'A work rotation: pick a template or set the days on and off, the hours and the application’s own fields; the cycle, a calendar and the next dates show what it amounts to.',
  ),
  render: () => shift({}, '[fields]="fields" [templates]="templates"'),
};

/** A night shift. */
export const NightShift: Story = {
  parameters: about(
    'Hours that end before they start run into the next day: the picker says so, takes the break off the time worked and marks every date with +1.',
  ),
  render: () =>
    shift(
      {
        value: { freq: 'DAILY', cycle: { on: 4, off: 4 } },
        time: { start: '22:00', end: '06:00', breakMinutes: 30 },
      },
      `[previewViews]="['list', 'calendar']"`,
    ),
};

/** Office hours. */
export const OfficeHours: Story = {
  parameters: about(
    'Monday to Friday with fixed hours and no templates or extra fields: only the blocks the application asks for are drawn.',
  ),
  render: () => ({
    props: {
      start: START,
      value: { freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] },
      time: { start: '09:00', end: '18:00', breakMinutes: 60 },
    },
    template: `<div style="max-inline-size: 36rem;">
      <andes-recurrence-picker aria-label="Office hours" sectioned timeRange locale="en-GB"
        [(value)]="value" [(time)]="time" [start]="start" [hiddenSections]="['exceptions']" />
    </div>`,
  }),
};

/** A reminder. */
export const Reminder: Story = {
  parameters: about(
    'The smallest use: how often and until when, with the sentence and three next dates.',
  ),
  render: () => ({
    props: { start: START, value: { freq: 'WEEKLY', byDay: ['WE'] } },
    template: `<div style="max-inline-size: 30rem;">
      <andes-recurrence-picker aria-label="Reminder" sectioned stacked locale="en-GB"
        [(value)]="value" [start]="start" [preview]="3" />
    </div>`,
  }),
};

/** A monthly charge. */
export const MonthlyCharge: Story = {
  parameters: about(
    'A charge on the last day of each month, with the fields a billing screen would declare and no hours.',
  ),
  render: () => ({
    props: {
      start: START,
      value: { freq: 'MONTHLY', byMonthDay: [-1] },
      values: { amount: 120, method: 'card' },
      fields: [
        {
          key: 'amount',
          label: 'Amount',
          type: 'number',
          min: 0,
          section: 'Charge',
        },
        {
          key: 'method',
          label: 'Payment method',
          type: 'select',
          options: [
            { value: 'card', label: 'Card' },
            { value: 'transfer', label: 'Bank transfer' },
          ],
          section: 'Charge',
        },
        {
          key: 'reference',
          label: 'Reference',
          type: 'text',
          section: 'Charge',
        },
      ] satisfies readonly AndesRecurrenceField[],
    },
    template: `<div style="${frame}">
      <andes-recurrence-picker aria-label="Charge" sectioned startEditable locale="en-GB"
        [(value)]="value" [(fieldValues)]="values" [(start)]="start" [fields]="fields"
        [previewViews]="['list', 'calendar']" [preview]="6" />
    </div>`,
  }),
};

/** Every option. */
export const EveryOption: Story = {
  parameters: about(
    'Switch each part on and off to see what the picker draws, and read the values it reports underneath.',
  ),
  render: () => ({
    props: {
      start: START,
      fields: SHIFT_FIELDS,
      templates: ROTATIONS,
      value: { freq: 'DAILY', cycle: { on: 6, off: 1 } },
      time: { start: '06:00', end: '14:00', breakMinutes: 45 },
      values: {},
      on: {
        sectioned: true,
        timeRange: true,
        startEditable: true,
        exceptions: true,
        fields: true,
        templates: true,
        disabled: false,
        readonly: false,
      },
      names: {
        sectioned: 'Sections',
        timeRange: 'Hours',
        startEditable: 'Editable start',
        exceptions: 'Skipped dates',
        fields: 'Own fields',
        templates: 'Templates',
        disabled: 'Disabled',
        readonly: 'Read only',
      },
      keys: [
        'sectioned',
        'timeRange',
        'startEditable',
        'exceptions',
        'fields',
        'templates',
        'disabled',
        'readonly',
      ],
    },
    template: `<div style="display: flex; flex-direction: column; gap: 1.5rem; ${frame}">
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem;">
        @for (key of keys; track key) {
          <andes-switch [checked]="on[key]" (checkedChange)="on[key] = $event">{{ names[key] }}</andes-switch>
        }
      </div>
      <andes-recurrence-picker aria-label="Shift" locale="en-GB"
        [(value)]="value" [(time)]="time" [(fieldValues)]="values" [(start)]="start"
        [sectioned]="on.sectioned" [timeRange]="on.timeRange" [startEditable]="on.startEditable"
        [exceptions]="on.exceptions" [fields]="on.fields ? fields : []" [templates]="on.templates ? templates : []"
        [disabled]="on.disabled" [readonly]="on.readonly" [previewViews]="['list', 'calendar', 'cycle']" />
      <div style="${mono}">{{ value | json }} {{ time | json }} {{ values | json }}</div>
    </div>`,
    moduleMetadata: { imports: [JsonPipe] },
  }),
};
