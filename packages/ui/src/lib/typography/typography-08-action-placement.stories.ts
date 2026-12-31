import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  expectActionsOnTheTextLine,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* Where the copy and edit buttons land: right after the text, on its last line. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Action placement',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const AfterTheText: Story = {
  parameters: about(
    'Copy and edit follow the last word on every element: inline text, a heading, a paragraph of several lines and a link.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <div><andes-text copyable editable>Q3 collections report</andes-text></div>
      <andes-title [level]="2" copyable editable>Weekly cash forecast</andes-title>
      <andes-paragraph copyable editable>Projected inflows assume customers pay on the due date. Update the figures every Monday morning.</andes-paragraph>
      <div><andes-link href="#" copyable>Open the dashboard</andes-link></div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expectActionsOnTheTextLine(canvasElement, 7);
  },
};

export const AroundATruncatedText: Story = {
  parameters: about(
    'While the text is cut the buttons sit beside its last visible line; once expanded they follow the last word.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-paragraph copyable [ellipsis]="{ rows: 2, expandable: true }">${LONG_TEXT}</andes-paragraph>
      <andes-paragraph copyable editable [ellipsis]="{ rows: 2, expandable: true }" [expanded]="true">${LONG_TEXT}</andes-paragraph>
      <andes-text copyable [ellipsis]="{ expandable: true }" [expanded]="true">${LONG_TEXT}</andes-text>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expectActionsOnTheTextLine(canvasElement, 7);
  },
};

export const RoomForTheButtons: Story = {
  parameters: about('Copy, edit and truncation together, in a narrow column.'),
  render: () => ({
    template: `<div style="width: 18rem;">
      <andes-text copyable editable [ellipsis]="true">Warehouse transfer WT-2026-004981</andes-text>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expectActionsOnTheTextLine(canvasElement, 2);
  },
};
