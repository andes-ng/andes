import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Content',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const TextInputs: Story = {
  name: 'Title and sub title',
  parameters: about(
    'The `title` and `subTitle` inputs take plain text for the common case.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" [title]="'Order placed'" [subTitle]="'We sent the confirmation to your inbox.'" />`,
    ),
  }),
};

export const Templates: Story = {
  name: 'Templates',
  parameters: about(
    'Both texts also take a template, which receives the status, for rich content.',
  ),
  render: () => ({
    template: `<ng-template #title><span>Order <andes-text code>#2024-118</andes-text> placed</span></ng-template>
      <ng-template #sub><span>Paid with the card ending in <andes-text strong>4242</andes-text>.</span></ng-template>
      ${row('<andes-result status="success" [title]="title" [subTitle]="sub" />')}`,
  }),
};

export const Slots: Story = {
  name: 'Title and sub title slots',
  parameters: about(
    'The `title` and `subtitle` slots serve markup that needs its own elements.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="info"><span slot="title">Scheduled for <time datetime="2026-10-20">20 October</time></span><span slot="subtitle">The report will be generated overnight.</span></andes-result>`,
    ),
  }),
};

export const Details: Story = {
  name: 'Body with details',
  parameters: about(
    'Anything else you project becomes a centred body block under the actions, lists included.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="error" title="Submission failed" subTitle="Review the details below and try again."><span slot="extra"><andes-button size="sm">Try again</andes-button></span><andes-text strong>Details</andes-text><ul><li>Error 2335: the document number was already used.</li><li>Series F001 must be sequential, and the last accepted number is 000122.</li></ul><andes-link href="#errors">Read the error reference</andes-link></andes-result>`,
    ),
  }),
};

export const CardInBody: Story = {
  name: 'Card in the body',
  parameters: about(
    'The body holds other components too, such as a card that summarises the operation.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Payment received"><andes-card><andes-card-content><andes-text strong>S/ 1,250.00</andes-text><br /><andes-text type="secondary">Invoice F001-000123</andes-text></andes-card-content></andes-card></andes-result>`,
    ),
  }),
};
