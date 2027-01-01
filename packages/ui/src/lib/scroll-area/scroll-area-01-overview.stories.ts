import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  CELLS,
  INVOICES,
  SCROLL_AREA_STYLES,
} from '../../testing/scroll-area-story-kit';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Overview',
  component: AndesScrollArea,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['auto', 'always', 'scroll', 'hover'],
    },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal', 'both'],
    },
    hideDelay: { control: 'number' },
    minThumbSize: { control: 'number' },
    edgeShadow: { control: 'boolean' },
    focusable: { control: 'boolean' },
    stickToBottom: { control: 'boolean' },
    showScrollButton: {
      control: 'inline-radio',
      options: [undefined, 'top', 'bottom'],
    },
    scrolled: { action: 'scrolled' },
    reachedStart: { action: 'reachedStart' },
    reachedEnd: { action: 'reachedEnd' },
  },
  args: {
    type: 'auto',
    orientation: 'vertical',
    hideDelay: 600,
    minThumbSize: 24,
    edgeShadow: false,
    focusable: true,
    stickToBottom: false,
  },
  render: (args) => ({
    props: { ...args, rows: INVOICES },
    styles: SCROLL_AREA_STYLES,
    template: `
      <andes-scroll-area class="box" aria-label="Invoices" [type]="type" [orientation]="orientation" [hideDelay]="hideDelay" [minThumbSize]="minThumbSize" [edgeShadow]="edgeShadow" [focusable]="focusable" [stickToBottom]="stickToBottom" [showScrollButton]="showScrollButton" (scrolled)="scrolled($event)" (reachedStart)="reachedStart()" (reachedEnd)="reachedEnd()">
        <div class="pad">
          @for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }
        </div>
      </andes-scroll-area>
    `,
  }),
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

export const Default: Story = {
  parameters: about('Every input, ready to change from the controls.'),
};

export const Types: Story = {
  parameters: about(
    'type decides when the bars show: auto, always, scroll or hover.',
  ),
  render: () => ({
    props: { rows: INVOICES, types: ['auto', 'always', 'scroll', 'hover'] },
    styles: SCROLL_AREA_STYLES,
    template: `
      <div class="gallery">
        @for (type of types; track type) {
          <div>
            <p class="caption">type="{{ type }}"</p>
            <andes-scroll-area class="box" [aria-label]="'Invoices, ' + type" [type]="type">
              <div class="pad">@for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }</div>
            </andes-scroll-area>
          </div>
        }
      </div>
    `,
  }),
};

export const Orientation: Story = {
  parameters: about(
    'Both axes, with a corner so the two bars never overlap. A strip of cards is under Horizontal gallery.',
  ),
  render: () => ({
    props: { cells: CELLS },
    styles: SCROLL_AREA_STYLES,
    template: `
      <andes-scroll-area class="box" orientation="both" type="always" aria-label="Spreadsheet">
        <div class="grid">@for (cell of cells; track cell) { <div>{{ cell }}</div> }</div>
      </andes-scroll-area>
    `,
  }),
};

export const MaxHeight: Story = {
  name: 'Max height',
  parameters: about('A max-height is enough; short content shows no bar.'),
  render: () => ({
    props: { few: INVOICES.slice(0, 3), many: INVOICES },
    styles: SCROLL_AREA_STYLES,
    template: `
      <div class="gallery">
        <andes-scroll-area class="box" style="height: auto; max-height: 10rem;" aria-label="Three invoices">
          <div class="pad">@for (row of few; track row.id) { <div class="row">{{ row.name }}</div> }</div>
        </andes-scroll-area>
        <andes-scroll-area class="box" style="height: auto; max-height: 10rem;" aria-label="Thirty invoices">
          <div class="pad">@for (row of many; track row.id) { <div class="row">{{ row.name }}</div> }</div>
        </andes-scroll-area>
      </div>
    `,
  }),
};
