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
import { AndesSegmented } from '../segmented';
import { AndesWatermark } from './watermark';

const meta: Meta<AndesWatermark> = {
  title: 'Data Display/Watermark/Signed-in user stamp',
  component: AndesWatermark,
  decorators: [
    moduleMetadata({ imports: [...WATERMARK_STORY_IMPORTS, AndesSegmented] }),
  ],
  parameters: { layout: 'padded', controls: { disable: true } },
};

export default meta;
type Story = StoryObj<AndesWatermark>;

/**
 * The text is a template and `vars` carries who is looking and when, so a capture of the screen
 * says where it came from. Changing a value redraws the mark.
 */
export const SignedInUser: Story = {
  name: 'Signed-in user stamp',
  render: () => {
    const user = signal('Sam Rivera');
    return {
      props: {
        lines: ORDER_LINES,
        user,
        users: ['Sam Rivera', 'Robin Vega'],
        date: '14 Mar 2026 09:41',
      },
      template: `
        <andes-segmented aria-label="Signed in as" style="margin-bottom: 12px;" [options]="users" [value]="user()" (valueChange)="user.set($event ?? 'Sam Rivera')" />
        <andes-watermark [content]="['{user}', '{date}']" [vars]="{ user: user(), date: date }" [gap]="[80, 80]">
          <div style="${SHEET}">
            <h3 style="${HEADING}">Purchase order 10482</h3>
            <p style="${MUTED}">Viewed by {{ user() }}</p>
            ${ORDER_TABLE}
          </div>
        </andes-watermark>`,
    };
  },
};
