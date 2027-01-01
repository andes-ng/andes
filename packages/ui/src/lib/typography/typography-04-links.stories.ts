import { provideRouter, RouterLink, withHashLocation } from '@angular/router';
import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import {
  about,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesLink } from './link';
import { AndesLinkAnchor } from './link-anchor';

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

export const InsideTheApplication: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideRouter([{ path: '**', children: [] }], withHashLocation()),
      ],
    }),
  ],
  parameters: about(
    'An `a[andesLinkAnchor]` inside `andes-link` is the anchor the link draws, so `routerLink` navigates without loading the page again.',
  ),
  render: () => ({
    moduleMetadata: { imports: [AndesLinkAnchor, RouterLink] },
    template: `<div style="${stack}">
      <andes-link><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link>
      <andes-link copyable><a andesLinkAnchor routerLink="/invoices/F001-000123">Invoice F001-000123</a></andes-link>
      <andes-link disabled><a andesLinkAnchor routerLink="/payroll">Payroll, not available</a></andes-link>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const view = canvasElement.ownerDocument.defaultView;
    const link = within(canvasElement).getByRole('link', { name: 'Invoices' });
    await userEvent.click(link);
    await waitFor(() => expect(view?.location.hash).toBe('#/invoices'));
  },
};
