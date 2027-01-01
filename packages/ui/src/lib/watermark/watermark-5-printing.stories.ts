import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePrinter } from '@ng-icons/lucide';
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
  title: 'Data Display/Watermark/Printing',
  component: AndesWatermark,
  decorators: [
    moduleMetadata({
      imports: [...WATERMARK_STORY_IMPORTS, AndesSwitch, NgIcon],
      providers: [provideIcons({ lucidePrinter })],
    }),
  ],
  parameters: { layout: 'padded', controls: { disable: true } },
};

export default meta;
type Story = StoryObj<AndesWatermark>;

/**
 * The mark is printed and exported to PDF even though browsers leave backgrounds off the paper.
 * With `print` off the paper carries the content alone.
 */
export const Printing: Story = {
  render: () => {
    const keep = signal(true);
    return {
      props: {
        lines: ORDER_LINES,
        keep,
        printPage: () => window.print(),
      },
      template: `
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-bottom: 12px;">
          <andes-switch [checked]="keep()" (checkedChange)="keep.set($event)">Keep the mark on paper</andes-switch>
          <andes-button size="sm" variant="outline" (click)="printPage()">
            <ng-icon slot="icon-start" name="lucidePrinter" />
            Print
          </andes-button>
        </div>
        <andes-watermark content="Internal copy" [print]="keep()">
          <div style="${SHEET}">
            <h3 style="${HEADING}">Delivery note 0042</h3>
            <p style="${MUTED}">Warehouse: North dock</p>
            ${ORDER_TABLE}
          </div>
        </andes-watermark>`,
    };
  },
};
