import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Statuses',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const Success: Story = {
  name: 'Success',
  parameters: about('A finished operation, with a solid disc and a check.'),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Payment received" subTitle="Invoice F001-000123 was paid in full."><span slot="extra"><andes-button size="sm">View invoice</andes-button><andes-button size="sm" variant="outline">Create another</andes-button></span></andes-result>`,
    ),
  }),
};

export const Failure: Story = {
  name: 'Error',
  parameters: about(
    'A failed operation, announced as an alert so it is read right away.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="error" title="Submission failed" subTitle="The tax authority service did not accept the document."><span slot="extra"><andes-button size="sm">Try again</andes-button><andes-button size="sm" variant="outline">Contact support</andes-button></span></andes-result>`,
    ),
  }),
};

export const Information: Story = {
  name: 'Info',
  parameters: about(
    'Something to know that is neither good nor bad news, and the default status.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="info" title="Your import is queued" subTitle="We will email you when the 1,240 rows have been processed."></andes-result>`,
    ),
  }),
};

export const Warning: Story = {
  name: 'Warning',
  parameters: about(
    'An operation that went through with something left to check, drawn as a solid triangle.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="warning" title="Some rows need your attention" subTitle="12 of 1,240 rows were skipped because the tax id is missing."><span slot="extra"><andes-button size="sm">Review rows</andes-button></span></andes-result>`,
    ),
  }),
};

export const Processing: Story = {
  name: 'Processing',
  parameters: about(
    'Work that is still running, with a calm spinner that stops under reduced motion.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="processing" title="Closing the period" subTitle="This usually takes under a minute, and you can leave this page."><span slot="extra"><andes-button size="sm" variant="outline">Run in background</andes-button></span></andes-result>`,
    ),
  }),
};
