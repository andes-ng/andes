import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  card,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Spacing',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Presets: Story = {
  name: 'Size presets',
  parameters: about(
    'size is the space above and below a horizontal line: sm is 8px, md 16px (default) and lg 24px.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">sm</p><andes-divider size="sm" /><p style="margin: 0;">md</p><andes-divider /><p style="margin: 0;">lg</p><andes-divider size="lg" /><p style="margin: 0;">End</p></div>`,
  }),
};

export const CustomSpacing: Story = {
  name: 'Custom spacing',
  parameters: about('size also takes a number of pixels or any CSS length.'),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">40 pixels</p><andes-divider [size]="40" /><p style="margin: 0;">2.5rem</p><andes-divider size="2.5rem" /><p style="margin: 0;">End</p></div>`,
  }),
};

export const NoSpacing: Story = {
  name: 'No spacing',
  parameters: about(
    'With size 0 the line adds no space, for a container that already spaces its children.',
  ),
  render: () => ({
    props: { card },
    template: `<div [style]="card"><div style="display: flex; flex-direction: column; gap: 0.75rem;"><p style="margin: 0;">The gap of this column spaces the content.</p><andes-divider [size]="0" /><p style="margin: 0;">The divider adds nothing to it.</p></div></div>`,
  }),
};
