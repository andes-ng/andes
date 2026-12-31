import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  HEADING,
  MUTED,
  ORDER_LINES,
  ORDER_TABLE,
  SHEET,
  WATERMARK_STORY_IMPORTS,
} from '../../testing/watermark-story-kit';
import { AndesSwitch } from '../switch';
import { AndesWatermark } from './watermark';

const meta: Meta<AndesWatermark> = {
  title: 'Data Display/Watermark/Draft invoice',
  component: AndesWatermark,
  decorators: [
    moduleMetadata({ imports: [...WATERMARK_STORY_IMPORTS, AndesSwitch] }),
  ],
  parameters: { layout: 'padded', controls: { disable: true } },
};

export default meta;
type Story = StoryObj<AndesWatermark>;

/** `layout="single"` stamps a draft once; with no content the mark is gone. */
export const DraftInvoice: Story = {
  name: 'Draft invoice',
  render: () => {
    const issued = signal(false);
    return {
      props: {
        lines: ORDER_LINES,
        issued,
        font: { size: 64, weight: 700, color: 'rgba(220, 38, 38, 0.2)' },
      },
      template: `
        <andes-switch style="margin-bottom: 12px;" [checked]="issued()" (checkedChange)="issued.set($event)">Issued</andes-switch>
        <andes-watermark layout="single" [content]="issued() ? undefined : 'DRAFT'" [font]="font">
          <div style="${SHEET}">
            <h3 style="${HEADING}">Invoice F001-000128</h3>
            <p style="${MUTED}">Customer: Contoso Retail</p>
            ${ORDER_TABLE}
          </div>
        </andes-watermark>`,
    };
  },
};
