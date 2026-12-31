import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  INVOICES,
  SCROLL_AREA_STYLES,
} from '../../testing/scroll-area-story-kit';
import { AndesButton } from '../button';
import { AndesScrollArea, type AndesScrollPosition } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Motion and styling',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

export const EdgeShadows: Story = {
  name: 'Edge shadows',
  parameters: about('Soft shadows fade in at the edges with content beyond.'),
  render: () => ({
    props: { rows: INVOICES },
    styles: SCROLL_AREA_STYLES,
    template: `
      <andes-scroll-area class="box" edgeShadow aria-label="Invoices with edge shadows">
        <div class="pad">@for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }</div>
      </andes-scroll-area>
    `,
  }),
};

export const SmoothJumps: Story = {
  name: 'Smooth jumps',
  parameters: about(
    'The imperative API and the position output. Under reduced motion the jumps are instant.',
  ),
  render: () => {
    const position = signal<AndesScrollPosition | undefined>(undefined);
    return {
      moduleMetadata: { imports: [AndesButton] },
      props: { rows: INVOICES, position },
      styles: SCROLL_AREA_STYLES,
      template: `
        <div class="stack">
          <div class="actions">
            <andes-button size="sm" variant="outline" (click)="area.scrollToTop('smooth')">Top</andes-button>
            <andes-button size="sm" variant="outline" (click)="area.scrollBy({ top: 120, behavior: 'smooth' })">Down 120px</andes-button>
            <andes-button size="sm" variant="outline" (click)="area.scrollToBottom('smooth')">Bottom</andes-button>
          </div>
          <andes-scroll-area #area class="box" aria-label="Invoices" (scrolled)="position.set($event)">
            <div class="pad">@for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }</div>
          </andes-scroll-area>
          <p class="caption">top: {{ position()?.top ?? 0 }}px - {{ position()?.atBottom ? 'at the bottom' : 'more below' }}</p>
        </div>
      `,
    };
  },
};

export const CustomStyling: Story = {
  name: 'Custom styling',
  parameters: about('The thumb, its size and the track take custom values.'),
  render: () => ({
    props: { rows: INVOICES },
    styles: [
      ...SCROLL_AREA_STYLES,
      `.box { --andes-scroll-area-thumb-color: var(--andes-color-primary); --andes-scroll-area-thumb-hover-color: var(--andes-color-primary-hover); --andes-scroll-area-size: 0.875rem; }
       .brand-bar { background: color-mix(in srgb, var(--andes-color-primary) 10%, transparent); }`,
    ],
    template: `
      <andes-scroll-area class="box" type="always" scrollbarClass="brand-bar" aria-label="Styled invoices">
        <div class="pad">@for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }</div>
      </andes-scroll-area>
    `,
  }),
};
