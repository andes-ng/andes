import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* What a screen may change: tokens, its own spacing and the writing direction. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Customisation',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const Tokens: Story = {
  parameters: about(
    'Override the `--andes-*` tokens on a container to restyle everything inside it.',
  ),
  render: () => ({
    template: `<div style="${stack} --andes-font-size-sm: 1rem; --andes-text-line-height: 1.5rem; --andes-font-family: Georgia, serif;">
      <andes-title [level]="3">A reading surface</andes-title>
      <andes-paragraph copyable>${LONG_TEXT}</andes-paragraph>
    </div>`,
  }),
};

export const SpacingByTheScreen: Story = {
  parameters: about(
    'The components add no margin, so a tight list and a roomy article use the same parts.',
  ),
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 3rem;">
      <div style="display: flex; flex-direction: column;">
        <andes-title [level]="4">Tight</andes-title>
        <andes-paragraph type="secondary">Twelve open invoices.</andes-paragraph>
      </div>
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <andes-title [level]="4">Roomy</andes-title>
        <andes-paragraph type="secondary">Twelve open invoices.</andes-paragraph>
      </div>
    </div>`,
  }),
};

export const RightToLeft: Story = {
  parameters: {
    ...about('Buttons, the popup and the external arrow follow the direction.'),
    dir: 'rtl',
  },
  render: () => ({
    template: `<div style="${stack}" lang="ar">
      <andes-title [level]="3" editable>تقرير التحصيل</andes-title>
      <andes-paragraph copyable>المبلغ المستحق خلال ثلاثين يوما من تاريخ الفاتورة.</andes-paragraph>
      <andes-link href="https://example.com" external>دليل الاستخدام</andes-link>
    </div>`,
  }),
};
