import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpaceCompact } from './space-compact';

const meta: Meta<AndesSpaceCompact> = {
  title: 'Layout/Space/Compact layout',
  component: AndesSpaceCompact,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpaceCompact>;

const fields = [
  { value: 'supplier', label: 'Supplier' },
  { value: 'status', label: 'Status' },
];

export const Vertical: Story = {
  parameters: about(
    'A vertical group stacks its controls and gives every one the width of the group.',
  ),
  render: () => ({
    template: `
      <andes-space align="start" size="lg">
        <andes-space-compact direction="vertical" aria-label="Zoom" style="width: 8rem">
          <andes-button variant="outline">Zoom in</andes-button>
          <andes-button variant="outline">Zoom out</andes-button>
          <andes-button variant="outline">Reset</andes-button>
        </andes-space-compact>
        <andes-space-compact direction="vertical" aria-label="Move order">
          <andes-button variant="outline">Move up</andes-button>
          <andes-button variant="outline">Move down</andes-button>
        </andes-space-compact>
      </andes-space>`,
  }),
};

export const Block: Story = {
  parameters: about(
    'With `block` the group fills the available width and its text fields take the room left over.',
  ),
  render: () => ({
    props: { fields },
    template: `
      <div style="${STACK} max-width: 32rem;">
        <andes-space-compact block aria-label="Subscribe">
          <andes-input type="email" placeholder="you@company.com" aria-label="Email" />
          <andes-button>Subscribe</andes-button>
        </andes-space-compact>
        <andes-space-compact block aria-label="Filter">
          <andes-select aria-label="Field" value="supplier" [options]="fields" />
          <andes-input placeholder="contains…" aria-label="Value" />
          <andes-button variant="outline">Apply</andes-button>
        </andes-space-compact>
      </div>`,
  }),
};

export const Grow: Story = {
  parameters: about(
    'Put `data-grow` on any child to make it the one that takes the remaining width.',
  ),
  render: () => ({
    template: `
      <andes-space-compact block aria-label="Invite link" style="max-width: 28rem">
        <andes-space-addon>Link</andes-space-addon>
        <andes-button data-grow variant="outline" fullWidth>Copy the invitation</andes-button>
      </andes-space-compact>`,
  }),
};
