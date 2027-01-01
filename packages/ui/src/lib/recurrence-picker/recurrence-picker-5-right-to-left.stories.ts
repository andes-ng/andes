import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  page,
  state,
  withDescription,
  withRecurrencePickerKit,
} from '../../testing/recurrence-picker-story-kit';
import { AndesRecurrencePicker } from './recurrence-picker';

const meta: Meta<AndesRecurrencePicker> = {
  title: 'Data Entry/Recurrence Picker/Right to left',
  component: AndesRecurrencePicker,
  decorators: [withDescription, withRecurrencePickerKit],
  parameters: { dir: 'rtl' },
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

/** The picker in a right-to-left document. */
export const RightToLeft: Story = {
  parameters: about(
    'In a right-to-left document the rows, the weekday buttons and the list of dates mirror with no extra rule: every offset is logical, and the weekday and month names come from the locale.',
  ),
  render: () => ({
    props: state({
      freq: 'WEEKLY',
      byDay: ['SU', 'TU', 'TH'],
      until: '2026-12-31',
    }),
    template: `<div style="${page}">
      <andes-recurrence-picker aria-label="تكرار" [(value)]="value" [start]="start" locale="ar" [weekStart]="6" />
    </div>`,
  }),
};
