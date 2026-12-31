import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  anchorFrame,
  anchorPanel,
  anchorRow,
  anchorSections,
} from '../../testing/anchor-story-kit';
import { AndesButton } from '../button';
import { AndesAnchor, type AndesAnchorItem } from './anchor';
import { AndesAnchorLink } from './anchor-link';

const sections = (prefix: string) => [
  { id: `${prefix}-overview`, title: 'Overview' },
  { id: `${prefix}-install`, title: 'Installation' },
  { id: `${prefix}-usage`, title: 'Usage' },
  { id: `${prefix}-faq`, title: 'FAQ' },
];
const items = (prefix: string): AndesAnchorItem[] =>
  sections(prefix).map(({ id, title }) => ({
    key: id,
    href: `#${id}`,
    title,
  }));

const meta: Meta<AndesAnchor> = {
  title: 'Navigation/Anchor/Overview',
  component: AndesAnchor,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({ imports: [AndesAnchor, AndesAnchorLink, AndesButton] }),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    direction: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    offsetTop: { control: 'number' },
    bounds: { control: 'number' },
    smooth: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    direction: 'vertical',
    offsetTop: 0,
    bounds: 5,
    smooth: true,
    label: 'On this page',
  },
};

export default meta;
type Story = StoryObj<AndesAnchor>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, items: items('default') },
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 180px; flex: none;" [items]="items" [container]="scroller" [direction]="direction" [offsetTop]="offsetTop" [bounds]="bounds" [smooth]="smooth" [label]="label" />
        ${anchorPanel(anchorSections(sections('default')), 'Settings guide')}
      </div>`,
  }),
};

export const Horizontal: Story = {
  render: () => ({
    props: { items: items('horizontal') },
    template: `
      <div style="${anchorFrame}">
        <andes-anchor direction="horizontal" [items]="items" [container]="scroller" style="padding-bottom: 12px;" />
        ${anchorPanel(anchorSections(sections('horizontal')), 'Settings guide')}
      </div>`,
  }),
};

export const EventsAndUrlHash: Story = {
  name: 'Events and URL hash',
  render: () => ({
    props: {
      items: items('events'),
      active: signal<string | undefined>(undefined),
      clickLog: signal(''),
    },
    template: `
      <div style="${anchorRow}">
        <andes-anchor style="width: 180px; flex: none;" [items]="items" [container]="scroller" updateHash [(activeLink)]="active" (clicked)="clickLog.set('Clicked ' + $event.link.title)" />
        <div style="flex: 1; display: grid; gap: 8px; justify-items: start;">
          ${anchorPanel(anchorSections(sections('events')), 'Settings guide', 'height: 320px; overflow: auto; justify-self: stretch;')}
          <p style="margin: 0;">Active: {{ active() ?? 'none' }}. {{ clickLog() }}</p>
          <andes-button variant="outline" size="sm" (click)="active.set('#events-faq')">Highlight FAQ</andes-button>
        </div>
      </div>`,
  }),
};
