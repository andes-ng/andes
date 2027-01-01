import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  BOX,
  CAPTION,
  FRAME,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpace } from './space';

const meta: Meta<AndesSpace> = {
  title: 'Layout/Space/Alignment and wrapping',
  component: AndesSpace,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpace>;

export const Alignment: Story = {
  parameters: about(
    'Items of different heights align to the start, centre, end or baseline of a row, or stretch to fill it.',
  ),
  render: () => ({
    props: { box: BOX, cap: CAPTION },
    template: `
      <div style="${STACK}">
        @for (a of ['start', 'center', 'end', 'baseline', 'stretch']; track a) {
          <div>
            <p [style]="cap">align = {{ a }}</p>
            <andes-space [align]="a" style="${FRAME}">
              <div [style]="box + 'min-height: 4rem;'">Tall</div>
              <div [style]="box">Short</div>
              <div [style]="box">Short</div>
            </andes-space>
          </div>
        }
      </div>`,
  }),
};

export const Wrapping: Story = {
  parameters: about(
    'With `wrap`, a row that runs out of room continues on the next line with the same gap.',
  ),
  render: () => ({
    props: { box: BOX, items: Array.from({ length: 14 }, (_, i) => i + 1) },
    template: `
      <andes-space wrap size="md" style="max-width: 24rem">
        @for (n of items; track n) {<div [style]="box">Tag {{ n }}</div>}
      </andes-space>`,
  }),
};
