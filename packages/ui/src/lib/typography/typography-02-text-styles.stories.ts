import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* Colour, size and the modifiers of a run of text. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Text styles',
  component: AndesText,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesText>;

export const Types: Story = {
  parameters: about(
    'The colour follows the meaning. Say the meaning in the words too: colour alone does not reach every reader.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text>Default: 12 invoices this month</andes-text>
      <andes-text type="secondary">Secondary: last synced 5 minutes ago</andes-text>
      <andes-text type="success">Success: payment received</andes-text>
      <andes-text type="warning">Warning: due in 2 days</andes-text>
      <andes-text type="danger">Danger: overdue by 14 days</andes-text>
      <andes-text type="disabled">Disabled: not part of this plan</andes-text>
    </div>`,
  }),
};

export const Sizes: Story = {
  parameters: about('14px for body text and 12px for captions.'),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text>Body text, 14px on a 22px line</andes-text>
      <andes-text size="sm" type="secondary">Caption text, 12px on a 20px line</andes-text>
    </div>`,
  }),
};

export const Modifiers: Story = {
  parameters: about(
    'Each modifier wraps the text in the matching element, so its meaning is not only visual. They combine.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text strong>Strong</andes-text>
      <andes-text italic>Italic</andes-text>
      <andes-text underline>Underline</andes-text>
      <andes-text delete>Delete</andes-text>
      <andes-text mark>Mark</andes-text>
      <andes-text code>Code</andes-text>
      <andes-text keyboard>Ctrl + K</andes-text>
      <andes-text strong italic underline>Strong, italic and underline together</andes-text>
    </div>`,
  }),
};

export const InRunningText: Story = {
  parameters: about(
    'Inline pieces sit inside a paragraph without breaking the line.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-paragraph>
        Press <andes-text keyboard>Ctrl + S</andes-text> to save, or run
        <andes-text code>pnpm build</andes-text> from the project root. The total is
        <andes-text strong>S/ 1,250.00</andes-text>, previously
        <andes-text delete type="secondary">S/ 1,400.00</andes-text>, and
        <andes-text mark>needs approval</andes-text> before
        <andes-link href="#">the period closes</andes-link>.
      </andes-paragraph>
    </div>`,
  }),
};

export const Disabled: Story = {
  parameters: about(
    '`disabled` dims the text and turns its copy and edit buttons off.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-text disabled>Disabled text</andes-text>
      <andes-text disabled copyable editable>Disabled with actions</andes-text>
    </div>`,
  }),
};
