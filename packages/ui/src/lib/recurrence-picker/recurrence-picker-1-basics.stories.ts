import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  panel,
  state,
  withDescription,
  withRecurrencePickerKit,
} from '../../testing/recurrence-picker-story-kit';
import { AndesRecurrencePicker } from './recurrence-picker';

const meta: Meta<AndesRecurrencePicker> = {
  title: 'Data Entry/Recurrence Picker/Basics',
  component: AndesRecurrencePicker,
  tags: ['autodocs'],
  decorators: [withDescription, withRecurrencePickerKit],
  argTypes: {
    size: { control: 'inline-radio', options: [undefined, 'sm', 'md', 'lg'] },
    valueFormat: { control: 'inline-radio', options: ['object', 'string'] },
    weekStart: { control: 'inline-radio', options: [0, 1, 6] },
    preview: { control: { type: 'number', min: 0, max: 12 } },
  },
  args: {
    valueFormat: 'object',
    weekStart: 1,
    preview: 3,
    showSummary: true,
    endModes: ['never', 'count', 'until'],
    disabled: false,
    readonly: false,
    required: false,
  },
  render: (args) => ({
    props: { ...args, ...state({ freq: 'WEEKLY', byDay: ['MO', 'WE', 'FR'] }) },
    template: `<div style="max-inline-size: 40rem;">
      <andes-recurrence-picker aria-label="Repeat" [(value)]="value" [start]="start" [valueFormat]="valueFormat" [weekStart]="weekStart" [preview]="preview" [showSummary]="showSummary" [endModes]="endModes" [disabled]="disabled" [readonly]="readonly" [required]="required" [size]="size" locale="en-US" />
    </div>`,
  }),
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

/** The playground: use the controls to try every input of the picker. */
export const Playground: Story = {
  parameters: about(
    'Use the controls to try the value format, the first day of the week, the number of next dates, the size and the states. The picker starts as a weekly rule on Monday, Wednesday and Friday.',
  ),
};

/** No rule yet: the list alone. */
export const DoesNotRepeat: Story = {
  parameters: about(
    'The empty value is "does not repeat": the picker shows only its first list, with the summary under it.',
  ),
  render: () => ({ props: state(null), template: panel() }),
};

/** Every day. */
export const Daily: Story = {
  parameters: about(
    'A daily rule with the interval it shows next to the list: "Every 3 days" is the same picker with the number changed.',
  ),
  render: () => ({ props: state({ freq: 'DAILY' }), template: panel() }),
};

/** Every week, on the chosen weekdays. */
export const Weekly: Story = {
  parameters: about(
    'A weekly rule shows seven weekday buttons from the first day of the week; at least one stays on. The sentence under them names the days in full.',
  ),
  render: () => ({
    props: state({
      freq: 'WEEKLY',
      byDay: ['MO', 'WE', 'FR'],
      weekStart: 'MO',
    }),
    template: panel(),
  }),
};

/** Every month, on a day, an nth weekday or the last day. */
export const Monthly: Story = {
  parameters: about(
    'A monthly rule offers the day of the start, its nth weekday ("the second Wednesday") and the last day, which also covers the months that are shorter than the day.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', byDay: [{ day: 'WE', nth: 2 }] }),
    template: panel(),
  }),
};

/** Every year, on a month and a day. */
export const Yearly: Story = {
  parameters: about(
    'A yearly rule takes a month and a day. A rule on 29 February falls only on the years that have one.',
  ),
  render: () => ({
    props: state({ freq: 'YEARLY', byMonth: [3], byMonthDay: [11] }),
    template: panel(),
  }),
};

/** A block of days on followed by days off. */
export const DaysOnDaysOff: Story = {
  parameters: about(
    'The last choice of the list repeats a block of days on followed by days off, counted in calendar days from the start: here 5 days on and 2 days off.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', cycle: { on: 5, off: 2 } }),
    template: panel(),
  }),
};

/** A series that ends on a date. */
export const EndsOnDate: Story = {
  parameters: about(
    'Ending on a date includes that day and cannot be before the start: an earlier date shows an error under the field.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', byDay: ['WE'], until: '2026-04-29' }),
    template: panel(),
  }),
};

/** A series that ends after a number of times. */
export const EndsAfterCount: Story = {
  parameters: about(
    'Ending after a number of times counts from the start, so a date left out as an exception still counts as one.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', interval: 2, count: 5 }),
    template: panel(),
  }),
};
