import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { AndesSidebarInset } from './sidebar-parts';
import { AndesSidebarProvider } from './sidebar-provider';
import { AndesSidebarTrigger } from './sidebar-trigger';

import {
  LAYOUT_STYLES,
  shell,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { about } from '../../testing/result-story-kit';
import { AndesSidebar } from './sidebar';

const meta: Meta<AndesSidebar> = {
  title: 'Layout/Layout/Sidebar',
  component: AndesSidebar,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
  subcomponents: {
    AndesSidebarProvider,
    AndesSidebarInset,
    AndesSidebarTrigger,
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['start', 'end'] },
    variant: {
      control: 'inline-radio',
      options: ['sidebar', 'floating', 'inset'],
    },
    collapsible: {
      control: 'inline-radio',
      options: ['icon', 'offcanvas', 'none'],
    },
  },
  args: { side: 'start', variant: 'sidebar', collapsible: 'icon' },
};

export default meta;

type Story = StoryObj<AndesSidebar>;

export const Playground: Story = {
  parameters: about(
    'An app shell whose side, variant and collapsible inputs are set from the controls.',
  ),
  render: (args) => ({
    props: args,
    styles: [LAYOUT_STYLES],
    template: shell(
      '[side]="side" [variant]="variant" [collapsible]="collapsible"',
    ),
  }),
};

export const Variants: Story = {
  parameters: about(
    'The panel attaches to the edge, floats as a card, or turns the page into an inset card.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `<div class="stack">${['sidebar', 'floating', 'inset']
      .map((variant) =>
        shell(`variant="${variant}" label="Sidebar, ${variant}"`, {
          frame: 'stage stage--short',
        }),
      )
      .join('')}</div>`,
  }),
};

export const CollapsibleModes: Story = {
  parameters: about(
    'A collapsed sidebar shrinks to an icon rail with tooltips or slides out of view, and none never collapses.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `<div class="stack">${['icon', 'offcanvas', 'none']
      .map((mode) =>
        shell(`collapsible="${mode}" label="Sidebar, ${mode}"`, {
          frame: 'stage stage--short',
          provider: '[open]="false"',
        }),
      )
      .join('')}</div>`,
  }),
};

export const EndSide: Story = {
  parameters: about('The side input puts the sidebar at the end of the page.'),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: shell('side="end" collapsible="icon"'),
  }),
};

export const Widths: Story = {
  parameters: about(
    'The provider sets the width of the panel, of the icon rail and of the overlay on narrow screens.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: shell('collapsible="icon"', {
      provider: 'width="20rem" widthIcon="4rem" widthMobile="16rem"',
    }),
  }),
};
