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
  title: 'Data Entry/Recurrence Picker/Dark',
  component: AndesRecurrencePicker,
  decorators: [withDescription, withRecurrencePickerKit],
};

export default meta;

type Story = StoryObj<AndesRecurrencePicker>;

const DARK =
  'padding: 1.25rem; border-radius: var(--andes-radius-lg); background: var(--andes-color-background); color: var(--andes-color-foreground);';

/** The picker on the dark theme. */
export const Dark: Story = {
  parameters: about(
    'The dark theme is a data-andes-theme="dark" attribute on any ancestor, and the picker follows it through the tokens alone: the labels, the summary and the controls inside.',
  ),
  render: () => ({
    props: state({ freq: 'DAILY', cycle: { on: 14, off: 7 } }),
    template: `<div data-andes-theme="dark" style="${DARK}">${panel()}</div>`,
  }),
};
