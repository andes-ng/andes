import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* The components doing a screen's work. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Compositions',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const RecordDetails: Story = {
  parameters: about(
    'Identifiers to copy, a name to correct and a status in words.',
  ),
  render: () => ({
    props: { owner: signal('Lucia Paredes') },
    template: `<div style="${stack}">
      <andes-title [level]="3">Invoice F001-000123</andes-title>
      <dl style="display: grid; grid-template-columns: 8rem 1fr; gap: 0.5rem 1rem; margin: 0;">
        <dt><andes-text type="secondary">Status</andes-text></dt>
        <dd style="margin: 0;"><andes-text type="warning">Due in 2 days</andes-text></dd>
        <dt><andes-text type="secondary">Payment code</andes-text></dt>
        <dd style="margin: 0;"><andes-text code copyable>9004-1182-7731</andes-text></dd>
        <dt><andes-text type="secondary">Owner</andes-text></dt>
        <dd style="margin: 0;"><andes-text [(text)]="owner" [editable]="{ label: 'Change owner' }">Lucia Paredes</andes-text></dd>
      </dl>
    </div>`,
  }),
};

export const HelpArticle: Story = {
  parameters: about('A short article with a summary, steps and a way out.'),
  render: () => ({
    template: `<article style="${stack}">
      <andes-title [level]="2">Correcting a rejected document</andes-title>
      <andes-paragraph type="secondary" size="sm">Updated on 14 October</andes-paragraph>
      <andes-paragraph>${LONG_TEXT}</andes-paragraph>
      <andes-title [level]="4" as="h3">Before you resend</andes-title>
      <andes-paragraph>Check the tax id, the series and the <andes-text mark>issue date</andes-text>. Then press <andes-text keyboard>Ctrl + Enter</andes-text>.</andes-paragraph>
      <andes-link href="https://example.com/help" external>Read the full guide</andes-link>
    </article>`,
  }),
};
