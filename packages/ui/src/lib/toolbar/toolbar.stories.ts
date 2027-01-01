import { moduleMetadata } from '@storybook/angular-vite';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesToggle } from '../toggle';
import { AndesToolbar } from './toolbar';
import { AndesToolbarGroup } from './toolbar-group';
import { AndesToolbarItem } from './toolbar-item';

const meta: Meta<AndesToolbar> = {
  title: 'Actions/Toolbar',
  component: AndesToolbar,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [AndesButton, AndesToggle, AndesToolbarGroup, AndesToolbarItem],
    }),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    layout: { control: 'select', options: ['collapse', 'wrap', 'scroll'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};

export default meta;

type Story = StoryObj<AndesToolbar>;

const controls = (pinned: boolean) => `
  <ng-container andesToolbarGroup>
    <ng-template andesToolbarItem>
      <andes-toggle size="sm" aria-label="Bold">Bold</andes-toggle>
    </ng-template>
    <ng-template andesToolbarItem>
      <andes-toggle size="sm" aria-label="Italic">Italic</andes-toggle>
    </ng-template>
  </ng-container>
  <ng-container andesToolbarGroup>
    <ng-template andesToolbarItem>
      <andes-button variant="ghost" size="sm">Header row</andes-button>
    </ng-template>
    <ng-template andesToolbarItem>
      <andes-button variant="ghost" size="sm">Merge cells</andes-button>
    </ng-template>
    <ng-template andesToolbarItem [pinned]="${pinned}">
      <andes-button variant="ghost" size="sm">Add row</andes-button>
    </ng-template>
  </ng-container>`;

const bar = (inputs: string, width: string, pinned = false) =>
  `<div style="max-width: ${width}; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md);">
  <andes-toolbar aria-label="Table tools" ${inputs}>${controls(pinned)}
  </andes-toolbar>
</div>`;

export const Playground: Story = {
  args: { layout: 'collapse', size: 'md' },
  render: (args) => ({
    props: args,
    template: bar('[layout]="layout" [size]="size"', '32rem'),
  }),
};

/** What does not fit goes behind "More", from the end of the row. */
export const Overflow: Story = {
  render: () => ({ template: bar('', '16rem') }),
};

/** "Add row" is pinned, so it stays in the row however narrow the bar is. */
export const Pinned: Story = {
  render: () => ({ template: bar('', '16rem', true) }),
};

/** More rows instead of a panel, a group at a time. */
export const Wrap: Story = {
  render: () => ({ template: bar('layout="wrap"', '16rem') }),
};

/** One row that scrolls sideways. */
export const Scroll: Story = {
  render: () => ({ template: bar('layout="scroll"', '16rem') }),
};
