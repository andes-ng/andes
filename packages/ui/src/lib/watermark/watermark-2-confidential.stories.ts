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
import { AndesWatermark } from './watermark';

const meta: Meta<AndesWatermark> = {
  title: 'Data Display/Watermark/Confidential document',
  component: AndesWatermark,
  decorators: [moduleMetadata({ imports: WATERMARK_STORY_IMPORTS })],
  parameters: { layout: 'padded', controls: { disable: true } },
};

export default meta;
type Story = StoryObj<AndesWatermark>;

/**
 * A repeating mark over a whole document. `vars` names the recipient inside the text, and
 * `tampered` lets the screen record that someone tried to take the mark off.
 */
export const ConfidentialDocument: Story = {
  name: 'Confidential document',
  render: () => {
    const attempts = signal(0);
    return {
      props: {
        lines: ORDER_LINES,
        mark: ['Confidential', 'Shared with {company}'],
        vars: { company: 'Northwind' },
        attempts,
        record: () => attempts.update((count) => count + 1),
      },
      template: `
        <andes-watermark [content]="mark" [vars]="vars" (tampered)="record()">
          <div style="${SHEET}">
            <h3 style="${HEADING}">Price agreement 2026</h3>
            <p style="${MUTED}">For the recipient only.</p>
            ${ORDER_TABLE}
          </div>
        </andes-watermark>
        <p style="margin: 12px 0 0;" aria-live="polite">Attempts to remove the mark: {{ attempts() }}</p>`,
    };
  },
};
