import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpace } from './space';

const meta: Meta<AndesSpace> = {
  title: 'Layout/Space/Compositions and accessibility',
  component: AndesSpace,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpace>;

export const GroupsInsideSpace: Story = {
  parameters: about(
    'A compact group is one item of a space, so related controls join and unrelated ones keep their distance.',
  ),
  render: () => ({
    template: `
      <andes-space size="md" wrap>
        <andes-space-compact aria-label="View">
          <andes-button variant="outline">List</andes-button>
          <andes-button variant="outline">Grid</andes-button>
        </andes-space-compact>
        <andes-space-compact aria-label="Search">
          <andes-input type="search" placeholder="Search" aria-label="Search" />
          <andes-button>Go</andes-button>
        </andes-space-compact>
        <andes-button variant="outline">Export</andes-button>
      </andes-space>`,
  }),
};

export const Disabled: Story = {
  parameters: about(
    'Each control keeps its own disabled state, and a disabled one is never raised over its neighbours.',
  ),
  render: () => ({
    template: `
      <andes-space-compact aria-label="Coupon">
        <andes-input aria-label="Coupon code" placeholder="Code" disabled />
        <andes-button disabled>Apply</andes-button>
      </andes-space-compact>`,
  }),
};

export const RightToLeft: Story = {
  parameters: {
    ...about(
      'Under a right-to-left document the order, the shared borders and the rounded ends mirror.',
    ),
    dir: 'rtl',
  },
  render: () => ({
    template: `
      <div style="${STACK}">
        <andes-space split="|" size="md">
          <andes-link andesSpaceItem href="#one">تعديل</andes-link>
          <andes-link andesSpaceItem href="#two">أرشفة</andes-link>
        </andes-space>
        <andes-space-compact aria-label="بحث">
          <andes-space-addon>https://</andes-space-addon>
          <andes-input aria-label="النطاق" />
          <andes-button>بحث</andes-button>
        </andes-space-compact>
      </div>`,
  }),
};
