import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Layout',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const FullPage: Story = {
  name: 'Inside a page',
  parameters: about(
    'On its own, a result takes the width of its container and centres everything in it.',
  ),
  render: () => ({
    template: `<andes-result status="404" title="404" subTitle="This page does not exist."><span slot="extra"><andes-button size="sm">Back to dashboard</andes-button></span></andes-result>`,
  }),
};

export const Compact: Story = {
  name: 'Compact',
  parameters: about(
    'The `compact` input tightens the padding and shrinks the mark, for a card or a panel.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Saved" subTitle="Your changes are live." compact />`,
    ),
  }),
};

export const Narrow: Story = {
  name: 'Narrow container',
  parameters: about(
    'In a narrow column, long titles and unbroken words wrap instead of overflowing.',
  ),
  render: () => ({
    template: `<andes-card style="max-width: 16rem; margin-inline: auto;"><andes-result status="warning" title="Reconciliation-of-intercompany-balances needs review" subTitle="Reference 4f2a91c07b1e4d2f9a6c3e5b8d0a1c7e" compact /></andes-card>`,
  }),
};
