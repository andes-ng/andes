import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular-vite';

import {
  LAYOUT_STYLES,
  shell,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { about } from '../../testing/result-story-kit';
import { AndesSidebar } from './sidebar';

const meta: Meta<AndesSidebar> = {
  title: 'Layout/Layout/Sidebar state',
  component: AndesSidebar,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesSidebar>;

export const Controlled: Story = {
  parameters: about(
    'The two-way open model lets the application drive the sidebar.',
  ),
  render: () => {
    const open = signal(true);
    return {
      styles: [LAYOUT_STYLES],
      props: { open },
      template: `
      <p style="margin: 0 0 0.5rem">open = {{ open() }}</p>
      <andes-button variant="outline" size="sm" (click)="open.set(!open())">Toggle from outside</andes-button>
      ${shell('collapsible="icon"', { provider: '[(open)]="open"' })}`,
    };
  },
};

export const Persisted: Story = {
  parameters: about(
    'A storageKey remembers the state, so a collapsed sidebar stays collapsed after a reload.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      ${shell('collapsible="icon"', { provider: 'storageKey="andes-story-sidebar"' })}`,
  }),
};

export const Shortcut: Story = {
  parameters: about(
    'The shortcut input changes the key used with Ctrl or Cmd, and typing in a field never triggers it.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      ${shell('collapsible="icon"', {
        provider: 'shortcut="k"',
        page: `<div class="pad"><andes-input aria-label="Notes" placeholder="Type here" /><p>Press <andes-kbd shortcut="Mod+K" /> outside the field.</p></div>`,
      })}`,
  }),
};

export const MobileOverlay: Story = {
  parameters: about(
    'Below mobileBreakpoint the sidebar is a modal overlay that closes on Escape, on the scrim or on following a link.',
  ),
  render: () => {
    const openMobile = signal(false);
    return {
      styles: [LAYOUT_STYLES],
      props: { openMobile },
      template: `
        <p style="margin: 0 0 0.5rem">openMobile = {{ openMobile() }}</p>
        ${shell('', { provider: '[mobileBreakpoint]="100000" [(openMobile)]="openMobile"' })}`,
    };
  },
};

export const RightToLeft: Story = {
  parameters: {
    ...about(
      'In a right-to-left page the sidebar, the tooltips and the arrows mirror without any input.',
    ),
    dir: 'rtl',
  },
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      ${shell('collapsible="icon"')}`,
  }),
};
