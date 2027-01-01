import { signal } from '@angular/core';
import { type Meta, type StoryObj } from '@storybook/angular-vite';

import {
  LAYOUT_STYLES,
  siderNav,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { about } from '../../testing/result-story-kit';
import { AndesLayout } from './layout';

const meta: Meta<AndesLayout> = {
  title: 'Layout/Layout/Responsive and pinned',
  component: AndesLayout,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesLayout>;

export const Breakpoint: Story = {
  parameters: about(
    'Below the breakpoint the sider collapses by itself, reports it through breakpointChange and can still be toggled.',
  ),
  render: () => {
    const broken = signal(false);
    return {
      styles: [LAYOUT_STYLES],
      props: { broken },
      template: `
      <p style="margin: 0 0 0.5rem">Collapses below 992px, now below it: {{ broken() }}</p>
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible breakpoint="lg" (breakpointChange)="broken.set($event)">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
    };
  },
};

export const StickyBars: Story = {
  parameters: about(
    'A sticky header and footer stay in view while the page between them scrolls.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame frame--scroll">
        <andes-layout-header position="sticky"><span class="title">Sticky header</span></andes-layout-header>
        <div class="pad tall" tabindex="0" role="region" aria-label="Long page">Scroll this box.</div>
        <andes-layout-footer position="sticky">Sticky footer</andes-layout-footer>
      </div>`,
  }),
};

export const FixedBars: Story = {
  parameters: {
    fillsViewport: true,
    docs: {
      story: { inline: false, iframeHeight: 360 },
      description: {
        story:
          'Fixed parts pin to the viewport and keep their room in the flow, shown here on a page of their own.',
      },
    },
  },
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <andes-layout>
        <andes-layout-header position="fixed"><span class="title">Fixed header</span></andes-layout-header>
        <andes-layout-content class="pad"><div class="tall">Scroll the page.</div></andes-layout-content>
        <andes-layout-footer position="fixed">Fixed footer</andes-layout-footer>
      </andes-layout>`,
  }),
};

export const StickySider: Story = {
  parameters: about(
    'A sticky sider stays in view while the content beside it scrolls.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame frame--scroll">
        <andes-layout>
          <andes-layout-sider label="Main" position="sticky">${siderNav()}</andes-layout-sider>
          <andes-layout><andes-layout-content class="pad"><div class="tall" tabindex="0" role="region" aria-label="Long page">Scroll this box.</div></andes-layout-content></andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const FixedSider: Story = {
  parameters: {
    fillsViewport: true,
    docs: {
      story: { inline: false, iframeHeight: 360 },
      description: {
        story:
          'A fixed sider is pinned to the viewport and keeps its width in the flow.',
      },
    },
  },
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <andes-layout>
        <andes-layout-sider label="Main" position="fixed" collapsible>${siderNav()}</andes-layout-sider>
        <andes-layout><andes-layout-content class="pad"><div class="tall">Scroll the page.</div></andes-layout-content></andes-layout>
      </andes-layout>`,
  }),
};

export const RightToLeft: Story = {
  parameters: {
    ...about(
      'In a right-to-left page the sider, its arrow and its edge tab mirror without any input.',
    ),
    dir: 'rtl',
  },
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible>${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};
