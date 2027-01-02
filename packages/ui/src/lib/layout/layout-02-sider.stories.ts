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
  title: 'Layout/Layout/Sider',
  component: AndesLayout,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesLayout>;

export const Collapsible: Story = {
  parameters: about(
    'The built-in toggle narrows the sider to a rail and the two-way collapsed model reports it.',
  ),
  render: () => {
    const collapsed = signal(false);
    return {
      styles: [LAYOUT_STYLES],
      props: { collapsed },
      template: `
      <p style="margin: 0 0 0.5rem">collapsed = {{ collapsed() }}</p>
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible [(collapsed)]="collapsed">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
    };
  },
};

export const CollapsedToNothing: Story = {
  parameters: about(
    'With a collapsed width of zero the sider disappears and a tab at its edge brings it back.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible [collapsedWidth]="0" [collapsed]="true">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title after-tab">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const Widths: Story = {
  parameters: about(
    'The width and collapsedWidth inputs take pixels or any CSS length.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible width="18rem" [collapsedWidth]="96">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const CustomTrigger: Story = {
  parameters: about(
    'The trigger input replaces the arrow of the toggle with your own template.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <ng-template #trigger><span>Toggle menu</span></ng-template>
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" collapsible [trigger]="trigger" collapseLabel="Toggle menu" expandLabel="Toggle menu">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const OwnTrigger: Story = {
  parameters: about(
    'A null trigger removes the built-in toggle so a button elsewhere can drive the collapsed model.',
  ),
  render: () => {
    const collapsed = signal(false);
    return {
      styles: [LAYOUT_STYLES],
      props: { collapsed },
      template: `
      <andes-button variant="outline" (click)="collapsed.set(!collapsed())">Toggle from outside</andes-button>
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" [trigger]="null" [(collapsed)]="collapsed">${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
    };
  },
};

export const Dark: Story = {
  parameters: about(
    'The dark theme draws the sider on a slate surface in both page themes.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout-sider label="Main" theme="dark" collapsible>${siderNav()}</andes-layout-sider>
          <andes-layout>
            <andes-layout-header><span class="title">Dashboard</span></andes-layout-header>
            <andes-layout-content class="pad">Content</andes-layout-content>
          </andes-layout>
        </andes-layout>
      </div>`,
  }),
};

export const EndSide: Story = {
  parameters: about(
    'An end sider moves its border to the other edge and reverseArrow turns its arrow to match.',
  ),
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <div class="frame">
        <andes-layout>
          <andes-layout><andes-layout-content class="pad">Content</andes-layout-content></andes-layout>
          <andes-layout-sider label="Details" side="end" collapsible reverseArrow>${siderNav('Details sections')}</andes-layout-sider>
        </andes-layout>
      </div>`,
  }),
};
