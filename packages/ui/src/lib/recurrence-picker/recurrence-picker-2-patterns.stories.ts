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
  title: 'Data Entry/Recurrence Picker/Patterns',
  component: AndesRecurrencePicker,
  decorators: [withDescription, withRecurrencePickerKit],
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

/** 14 days on, 7 days off. */
export const FourteenOnSevenOff: Story = {
  parameters: about(
    'A block of 14 days on and 7 days off, repeated from the start: the cycle choice with 14 and 7. The dates skip the seven days of rest and start again the day after.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', cycle: { on: 14, off: 7 } }),
    template: panel('[preview]="6"'),
  }),
};

/** Four days on, three off, ended after eight days. */
export const CycleWithCount: Story = {
  parameters: about(
    'A cycle ends like any other rule: here after eight occurrences, which stops in the middle of the second block.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', cycle: { on: 4, off: 3 }, count: 8 }),
    template: panel(),
  }),
};

/** Every weekday. */
export const EveryWeekday: Story = {
  parameters: about(
    'Monday to Friday is a weekly rule with five weekdays on. Saturday and Sunday never appear in the dates.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', byDay: ['MO', 'TU', 'WE', 'TH', 'FR'] }),
    template: panel(),
  }),
};

/** Every other week. */
export const EveryOtherWeek: Story = {
  parameters: about(
    'An interval of 2 on a weekly rule skips every second week. The first day of the week decides which days share a week.',
  ),
  render: () => ({
    props: state({ freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'] }),
    template: panel(),
  }),
};

/** The last day of every month. */
export const LastDayOfMonth: Story = {
  parameters: about(
    'The last day follows the length of the month, 31 or 30 or 28 or 29, so the series never skips a short month.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', byMonthDay: [-1] }),
    template: panel(),
  }),
};

/** The 31st of every month. */
export const ThirtyFirstSkipsShortMonths: Story = {
  parameters: about(
    'A rule on day 31 falls only on the months that have one, so it skips April, June, September and November. Use the last day to cover every month.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', byMonthDay: [31] }),
    template: panel(),
  }),
};

/** The last Friday of every month. */
export const LastFridayOfMonth: Story = {
  parameters: about(
    'An nth weekday counts from the end with a negative position: the last Friday, whether the month has four or five.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', byDay: [{ day: 'FR', nth: -1 }] }),
    template: panel(),
  }),
};

/** Every three months. */
export const Quarterly: Story = {
  parameters: about(
    'A monthly rule with an interval of 3 repeats once a quarter, on the day of the start.',
  ),
  render: () => ({
    props: state({ freq: 'MONTHLY', interval: 3, byMonthDay: [11] }),
    template: panel(),
  }),
};

/** The leap day. */
export const LeapDay: Story = {
  parameters: about(
    'A yearly rule on 29 February falls only on leap years: 2028, 2032 and so on.',
  ),
  render: () => ({
    props: state({ freq: 'YEARLY', byMonth: [2], byMonthDay: [29] }),
    template: panel(),
  }),
};

/** The fourth Thursday of November. */
export const FourthThursdayOfNovember: Story = {
  parameters: about(
    'A rule written in code can be richer than the picker edits: this yearly nth weekday of a month is shown in the summary and in the dates all the same.',
  ),
  render: () => ({
    props: state({
      freq: 'YEARLY',
      byMonth: [11],
      byDay: [{ day: 'TH', nth: 4 }],
    }),
    template: panel(),
  }),
};
