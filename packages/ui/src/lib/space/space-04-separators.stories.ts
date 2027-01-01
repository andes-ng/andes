import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  STACK,
  withDescription,
  withSpaceKit,
} from '../../testing/space-story-kit';
import { AndesSpace } from './space';

const meta: Meta<AndesSpace> = {
  title: 'Layout/Space/Separators',
  component: AndesSpace,
  tags: ['autodocs'],
  decorators: [withDescription, withSpaceKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpace>;

export const Text: Story = {
  parameters: about(
    'A `split` string is drawn between items marked with `andesSpaceItem`, and is hidden from screen readers.',
  ),
  render: () => ({
    template: `
      <andes-space split="|" size="md" wrap>
        <andes-link andesSpaceItem href="#edit">Edit</andes-link>
        <andes-link andesSpaceItem href="#duplicate">Duplicate</andes-link>
        <andes-link andesSpaceItem href="#archive">Archive</andes-link>
      </andes-space>`,
  }),
};

export const Template: Story = {
  parameters: about(
    'A template draws any separator, such as a dot between the steps of a process.',
  ),
  render: () => ({
    template: `
      <ng-template #dot><span style="display: block; width: 4px; height: 4px; border-radius: 50%; background: var(--andes-color-muted-foreground)"></span></ng-template>
      <andes-space [split]="dot" size="md" wrap>
        <andes-link andesSpaceItem href="#orders">Purchase orders</andes-link>
        <andes-link andesSpaceItem href="#receipts">Goods receipts</andes-link>
        <andes-link andesSpaceItem href="#invoices">Invoices</andes-link>
      </andes-space>`,
  }),
};

export const BetweenBlocks: Story = {
  parameters: about(
    'In a vertical space a template can draw a rule that spans the width of the blocks.',
  ),
  render: () => ({
    template: `
      <ng-template #rule><div style="height: 1px; background: var(--andes-color-border)"></div></ng-template>
      <andes-space direction="vertical" [split]="rule" size="md" style="width: 16rem">
        <andes-text andesSpaceItem>Supplier details</andes-text>
        <andes-text andesSpaceItem>Delivery terms</andes-text>
        <andes-text andesSpaceItem>Payment terms</andes-text>
      </andes-space>`,
  }),
};

export const ConditionalItems: Story = {
  parameters: about(
    'Items can be added and removed with the template control flow, and the separators always sit between what is shown.',
  ),
  render: () => {
    const showArchive = signal(true);
    return {
      props: { showArchive },
      template: `
        <div style="${STACK}">
          <andes-checkbox [(checked)]="showArchive">Show Archive</andes-checkbox>
          <andes-space split="/" size="md">
            <andes-link andesSpaceItem href="#edit">Edit</andes-link>
            @if (showArchive()) {
              <andes-link andesSpaceItem href="#archive">Archive</andes-link>
            }
            <andes-link andesSpaceItem href="#delete">Delete</andes-link>
          </andes-space>
        </div>`,
    };
  },
};
