import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  BOX,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpace } from './space';

const meta: Meta<AndesSpace> = {
  title: 'Layout/Space/Overview',
  component: AndesSpace,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
  argTypes: {
    direction: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: {
      control: 'text',
      description:
        '`sm`, `md`, `lg`, a number of pixels, a CSS length or `[h, v]`.',
    },
    align: {
      control: 'select',
      options: [undefined, 'start', 'end', 'center', 'baseline', 'stretch'],
    },
    wrap: { control: 'boolean' },
    split: {
      control: 'text',
      description: 'Text or a template drawn between items.',
    },
  },
  args: {
    direction: 'horizontal',
    size: 'sm',
    align: undefined,
    wrap: false,
    split: undefined,
  },
};

export default meta;
type Story = StoryObj<AndesSpace>;

export const Playground: Story = {
  parameters: about(
    'Use the controls to try the direction, gap, alignment, wrapping and separator on four items.',
  ),
  render: (args) => ({
    props: { ...args, box: BOX },
    template: `
      <andes-space [direction]="direction" [size]="size" [align]="align" [wrap]="wrap" [split]="split || null">
        @for (n of [1, 2, 3, 4]; track n) {
          <div andesSpaceItem [style]="box">Item {{ n }}</div>
        }
      </andes-space>`,
  }),
};

export const Toolbar: Story = {
  parameters: about(
    'The everyday case: a row of actions with an even gap and no margin on any of them.',
  ),
  render: () => ({
    template: `
      <andes-space wrap>
        <andes-button>Approve</andes-button>
        <andes-button variant="outline">Send back</andes-button>
        <andes-button variant="ghost">Cancel</andes-button>
      </andes-space>`,
  }),
};
