import { BidiModule } from '@angular/cdk/bidi';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  CELLS,
  INVOICES,
  SCROLL_AREA_STYLES,
} from '../../testing/scroll-area-story-kit';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Accessibility',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

export const Keyboard: Story = {
  parameters: about(
    'The scroller is a named region and a tab stop, so the arrow and page keys scroll it.',
  ),
  render: () => ({
    props: { rows: INVOICES },
    styles: SCROLL_AREA_STYLES,
    template: `
      <andes-scroll-area class="box" aria-label="Invoices" showScrollButton="bottom">
        <div class="pad">@for (row of rows; track row.id) { <div class="row">{{ row.name }}</div> }</div>
      </andes-scroll-area>
    `,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: about('The bars and the shadows mirror.'),
  render: () => ({
    moduleMetadata: { imports: [BidiModule] },
    props: { cells: CELLS },
    styles: SCROLL_AREA_STYLES,
    template: `
      <div dir="rtl">
        <andes-scroll-area class="box" orientation="both" type="always" edgeShadow aria-label="Spreadsheet">
          <div class="grid">@for (cell of cells; track cell) { <div>{{ cell }}</div> }</div>
        </andes-scroll-area>
      </div>
    `,
  }),
};
