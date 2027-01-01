import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* The copy button: what it writes, what it says and what it reports. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Copying',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const Copyable: Story = {
  parameters: about(
    'Copies the visible text, announces it and reports it through `(copied)`.',
  ),
  render: () => ({
    props: { copiedValue: signal('') },
    template: `<div style="${stack}">
      <andes-text copyable (copied)="copiedValue.set($event)">F001-000123</andes-text>
      <andes-text type="secondary" size="sm">Last copied: {{ copiedValue() || 'nothing yet' }}</andes-text>
    </div>`,
  }),
};

export const CustomTextAndLabels: Story = {
  parameters: about(
    'Copy something other than what is shown, with your own button name and confirmation. `tooltip: false` drops the hover hint.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text [copyable]="{ text: 'https://example.com/invoices/F001-000123', label: 'Copy link', copiedLabel: 'Link copied' }">Share this invoice</andes-text>
      <andes-text [copyable]="{ label: 'Copiar', copiedLabel: 'Copiado' }">Cuenta 0011-0174-0100012345</andes-text>
      <andes-text [copyable]="{ tooltip: false }">No hover hint</andes-text>
    </div>`,
  }),
};
