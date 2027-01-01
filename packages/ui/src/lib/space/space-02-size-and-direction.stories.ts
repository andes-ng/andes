import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  BOX,
  CAPTION,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpace } from './space';

const meta: Meta<AndesSpace> = {
  title: 'Layout/Space/Size and direction',
  component: AndesSpace,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpace>;

const abc = `<div [style]="box">A</div><div [style]="box">B</div><div [style]="box">C</div>`;

export const Presets: Story = {
  parameters: about(
    'The presets `sm`, `md` and `lg` follow the spacing tokens, 8, 16 and 24 pixels by default.',
  ),
  render: () => ({
    props: { box: BOX, cap: CAPTION },
    template: `
      <div style="${STACK}">
        @for (s of ['sm', 'md', 'lg']; track s) {
          <div>
            <p [style]="cap">size = {{ s }}</p>
            <andes-space [size]="s">${abc}</andes-space>
          </div>
        }
      </div>`,
  }),
};

export const CustomSizes: Story = {
  parameters: about(
    'A number is read as pixels and any other text as a CSS length.',
  ),
  render: () => ({
    props: { box: BOX, cap: CAPTION },
    template: `
      <div style="${STACK}">
        <div><p [style]="cap">size = 4</p><andes-space [size]="4">${abc}</andes-space></div>
        <div><p [style]="cap">size = 2rem</p><andes-space size="2rem">${abc}</andes-space></div>
      </div>`,
  }),
};

export const Pair: Story = {
  parameters: about(
    'A pair sets the horizontal and the vertical gap apart, and the vertical one shows once items wrap.',
  ),
  render: () => ({
    props: { box: BOX, items: Array.from({ length: 12 }, (_, i) => i + 1) },
    template: `
      <andes-space [size]="[8, 24]" wrap style="max-width: 22rem">
        @for (n of items; track n) {<div [style]="box">Tag {{ n }}</div>}
      </andes-space>`,
  }),
};

export const Vertical: Story = {
  parameters: about(
    'A vertical space stacks its items and stretches them to the widest one unless an alignment is set.',
  ),
  render: () => ({
    props: { box: BOX, cap: CAPTION },
    template: `
      <andes-space size="lg" align="start">
        <div>
          <p [style]="cap">stretched</p>
          <andes-space direction="vertical" size="md">
            <div [style]="box">Short</div><div [style]="box">A much longer item</div>
          </andes-space>
        </div>
        <div>
          <p [style]="cap">align = start</p>
          <andes-space direction="vertical" size="md" align="start">
            <div [style]="box">Short</div><div [style]="box">A much longer item</div>
          </andes-space>
        </div>
      </andes-space>`,
  }),
};
