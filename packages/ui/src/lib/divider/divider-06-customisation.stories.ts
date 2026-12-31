import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Customisation',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Colour: Story = {
  name: 'Line colour',
  parameters: about(
    '--andes-divider-color takes any colour, best a token so both themes keep working.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider>Border token (default)</andes-divider><andes-divider style="--andes-divider-color: var(--andes-color-primary);">Primary</andes-divider><andes-divider style="--andes-divider-color: var(--andes-color-muted-foreground);">Stronger neutral</andes-divider></div>`,
  }),
};

export const TextGap: Story = {
  name: 'Label gap',
  parameters: about(
    '--andes-divider-text-gap sets the space between the label and the line.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider style="--andes-divider-text-gap: 0.25rem;">0.25rem</andes-divider><andes-divider>1rem (default)</andes-divider><andes-divider style="--andes-divider-text-gap: 3rem;">3rem</andes-divider></div>`,
  }),
};

export const LabelStyle: Story = {
  name: 'Label style',
  parameters: about(
    'The label inherits the colour and font size set on the element.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider style="color: var(--andes-color-muted-foreground); font-size: 0.75rem;">TODAY</andes-divider></div>`,
  }),
};
