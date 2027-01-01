import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesTitle } from './title';

/* Headings, the element behind them and blocks of body copy. */

const meta: Meta<AndesTitle> = {
  title: 'General/Typography/Titles and paragraphs',
  component: AndesTitle,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesTitle>;

export const Levels: Story = {
  parameters: about('Five levels: 24, 20, 18, 16 and 14px, all weight 600.'),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="1">Level 1 - Financial overview</andes-title>
      <andes-title [level]="2">Level 2 - Receivables aging</andes-title>
      <andes-title [level]="3">Level 3 - Customers over 60 days</andes-title>
      <andes-title [level]="4">Level 4 - Pending follow-ups</andes-title>
      <andes-title [level]="5">Level 5 - Notes</andes-title>
    </div>`,
  }),
};

export const LooksAndElement: Story = {
  parameters: about(
    '`level` picks the look and `as` the element, so the document outline stays right whatever the size.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="3" as="h1">Looks like level 3, is an h1</andes-title>
      <andes-title [level]="4" as="h2">Looks like level 4, is an h2</andes-title>
      <andes-title [level]="1" as="div">Looks like level 1, is a div</andes-title>
    </div>`,
  }),
};

export const Paragraphs: Story = {
  parameters: about(
    'Body and caption paragraphs. The space between blocks comes from the layout around them.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="3">Closing the period</andes-title>
      <andes-paragraph>${LONG_TEXT}</andes-paragraph>
      <andes-paragraph type="secondary" size="sm">Last reviewed on 14 October by the accounting team.</andes-paragraph>
    </div>`,
  }),
};

export const LongWords: Story = {
  parameters: about(
    'A word longer than the column breaks instead of overflowing it.',
  ),
  render: () => ({
    template: `<div style="width: 16rem;">
      <andes-paragraph>Reference 20512345678-F001-000123-000456-000789-REJECTED-AND-RESENT</andes-paragraph>
    </div>`,
  }),
};
