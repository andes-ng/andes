import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesLink } from './link';

/* Navigation: internal, external, downloads and unavailable destinations. */

const meta: Meta<AndesLink> = {
  title: 'General/Typography/Links',
  component: AndesLink,
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesLink>;

export const Destinations: Story = {
  parameters: about(
    '`external` opens a new tab, adds `noopener noreferrer` and an arrow that is announced. `download` saves the file.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-link href="#">Open the dashboard</andes-link>
      <andes-link href="https://example.com" external>Documentation</andes-link>
      <andes-link href="data:text/plain,total" download="statement.txt">Download the statement</andes-link>
    </div>`,
  }),
};

export const TypesAndDisabled: Story = {
  parameters: about(
    'A `type` replaces the link colour. A disabled link keeps its role and loses its destination.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-link href="#" type="secondary">Privacy notice</andes-link>
      <andes-link href="#" type="danger">Delete account</andes-link>
      <andes-link disabled href="#">Not available</andes-link>
    </div>`,
  }),
};

export const CopyAndTruncate: Story = {
  parameters: about(
    'A link takes the same copy button and truncation as a text.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-link href="#" copyable>Invoice F001-000123</andes-link>
      <div style="width: 14rem;"><andes-link href="#" [ellipsis]="{ tooltip: true }">A link with a very long label that gets cut</andes-link></div>
    </div>`,
  }),
};
