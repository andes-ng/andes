import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Actions',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const OneAction: Story = {
  name: 'One action',
  parameters: about(
    'The `extra` slot holds the follow-up actions, centred under the sub title.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Saved"><andes-button slot="extra" size="sm">Continue</andes-button></andes-result>`,
    ),
  }),
};

export const SeveralElements: Story = {
  name: 'Several actions',
  parameters: about(
    'Each action may take the slot on its own, and they are spaced evenly.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Payment received"><andes-button slot="extra" size="sm">View invoice</andes-button><andes-button slot="extra" size="sm" variant="outline">Create another</andes-button></andes-result>`,
    ),
  }),
};

export const Wrapped: Story = {
  name: 'Wrapped actions',
  parameters: about(
    'Actions grouped in one `span` or `div` keep the same spacing.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="error" title="Submission failed"><span slot="extra"><andes-button size="sm">Try again</andes-button><andes-button size="sm" variant="outline">Contact support</andes-button></span></andes-result>`,
    ),
  }),
};

export const Wrapping: Story = {
  name: 'Many actions',
  parameters: about(
    'A long set of actions wraps onto new rows and stays centred.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="info" title="Your export is ready"><span slot="extra"><andes-button size="sm">Download spreadsheet</andes-button><andes-button size="sm" variant="outline">Download document</andes-button><andes-button size="sm" variant="outline">Send by email</andes-button><andes-button size="sm" variant="outline">Schedule every month</andes-button><andes-button size="sm" variant="ghost">Delete export</andes-button></span></andes-result>`,
    ),
  }),
};
