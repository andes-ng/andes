import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Accessibility',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const Announcements: Story = {
  name: 'Announcements',
  parameters: about(
    'Errors are announced at once and the rest politely, and `role` overrides the choice.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="error" title="Announced as an alert" />`,
      `<andes-result status="warning" title="Forced to alert" role="alert" />`,
    ),
  }),
};

export const HeadingLevel: Story = {
  name: 'Heading level',
  parameters: about(
    'The title is a heading, and `titleLevel` fits it into the outline of the page.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Level one heading" [titleLevel]="1" />`,
    ),
  }),
};
