import type { Meta, StoryObj } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';

import {
  about,
  caption,
  mono,
  page,
  panel,
  show,
  START,
  state,
  withDescription,
  withRecurrencePickerKit,
} from '../../testing/recurrence-picker-story-kit';
import { AndesRecurrencePicker } from './recurrence-picker';

const meta: Meta<AndesRecurrencePicker> = {
  title: 'Data Entry/Recurrence Picker/Forms',
  component: AndesRecurrencePicker,
  decorators: [
    withDescription,
    withRecurrencePickerKit,
    moduleMetadata({ imports: [ReactiveFormsModule] }),
  ],
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

/** The value as an object, in a reactive form. */
export const ReactiveForm: Story = {
  parameters: about(
    'The picker is a form control: the value is the rule as a plain object, ready to be saved as JSON.',
  ),
  render: () => ({
    props: {
      control: new FormControl({ freq: 'WEEKLY', byDay: ['MO', 'WE'] }),
      start: START,
      show,
    },
    template: `<div style="${page}">
      <andes-recurrence-picker aria-label="Repeat" [formControl]="control" [start]="start" locale="en-US" />
    </div>
    <p style="${mono}">{{ show(control.value).json }}</p>`,
  }),
};

/** The value as RRULE text. */
export const AsRruleText: Story = {
  parameters: about(
    'With valueFormat="string" the form value is the RRULE text of the rule, which is what a calendar file or an API usually stores. A rule that is not readable shows as "does not repeat" and fails the control.',
  ),
  render: () => ({
    props: {
      control: new FormControl('FREQ=MONTHLY;BYDAY=2WE'),
      start: START,
    },
    template: `<div style="${page}">
      <andes-recurrence-picker aria-label="Repeat" valueFormat="string" [formControl]="control" [start]="start" locale="en-US" />
    </div>
    <p style="${mono}">{{ control.value }}</p>`,
  }),
};

/** Inside a form field. */
export const InAFormField: Story = {
  parameters: about(
    'Inside andes-form-field the picker takes the field label as its name, the description and the error message, and is required through the field.',
  ),
  render: () => ({
    props: { control: new FormControl(null), start: START },
    template: `<div style="${page}">
      <andes-form-field label="Repeats" [required]="true">
        <andes-recurrence-picker [formControl]="control" [start]="start" [required]="true" locale="en-US" />
        <andes-form-description>The shift is created on every date of the series.</andes-form-description>
      </andes-form-field>
    </div>`,
  }),
};

/** Disabled and read only. */
export const DisabledAndReadOnly: Story = {
  parameters: about(
    'A disabled picker is dimmed and cannot be reached; a read-only one keeps its colors and stays readable but does not change.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'], count: 10 }),
    template: `<div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div><div style="${caption}">Disabled</div><div style="${page}"><andes-recurrence-picker aria-label="Repeat (disabled)" [value]="value" [start]="start" [disabled]="true" locale="en-US" /></div></div>
      <div><div style="${caption}">Read only</div><div style="${page}"><andes-recurrence-picker aria-label="Repeat (read only)" [value]="value" [start]="start" [readonly]="true" locale="en-US" /></div></div>
    </div>`,
  }),
};

/** The error status. */
export const ErrorStatus: Story = {
  parameters: about(
    'status="error" paints the group as invalid and marks it aria-invalid; an end date before the start adds its own message.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', until: '2026-02-01' }),
    template: panel('status="error"'),
  }),
};
