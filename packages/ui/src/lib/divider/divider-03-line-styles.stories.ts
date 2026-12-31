import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Line styles',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Variants: Story = {
  name: 'Variants',
  parameters: about(
    'variant draws a solid, dashed or dotted line, on both sides of the label.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider>Solid</andes-divider><andes-divider variant="dashed">Dashed</andes-divider><andes-divider variant="dotted">Dotted</andes-divider></div>`,
  }),
};

export const Shorthands: Story = {
  name: 'Shorthand attributes',
  parameters: about(
    'dashed and dotted are shorthands that win over a solid variant; with both, the line is dotted.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0; font-size: 0.75rem; color: var(--andes-color-muted-foreground);">dashed</p><andes-divider dashed /><p style="margin: 0; font-size: 0.75rem; color: var(--andes-color-muted-foreground);">dotted</p><andes-divider dotted /><p style="margin: 0; font-size: 0.75rem; color: var(--andes-color-muted-foreground);">dashed and dotted</p><andes-divider dashed dotted /></div>`,
  }),
};

export const Thickness: Story = {
  name: 'Thickness',
  parameters: about(
    '--andes-divider-thickness sets the weight of the line in any style.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider>Default, 1px</andes-divider><andes-divider style="--andes-divider-thickness: 2px;">2px</andes-divider><andes-divider dashed style="--andes-divider-thickness: 3px;">3px dashed</andes-divider><andes-divider dotted style="--andes-divider-thickness: 4px;">4px dotted</andes-divider></div>`,
  }),
};
