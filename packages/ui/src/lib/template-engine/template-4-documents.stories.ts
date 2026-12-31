import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  INVOICE_DOCUMENT,
  INVOICE_DOCUMENT_DATA,
  LETTER_DATA,
  LETTER_DOCUMENT,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Documents',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'Documents rendered as print-ready HTML: page size, orientation and margins, a header and a footer repeated on every printed page, page numbers, table headers repeated across pages and page breaks, printed to PDF by the browser or handed to an output adapter.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const InvoiceDocument: Story = {
  name: 'Invoice with a repeated table',
  parameters: about(
    'A two-page invoice whose line table repeats its header row on every page, with totals kept together, a forced page break before the terms, and the page number in the margin.',
  ),
  render: () => ({
    props: { template: INVOICE_DOCUMENT, data: INVOICE_DOCUMENT_DATA },
    template: `<andes-template-document-preview [template]="template" [data]="data" />`,
  }),
};

export const Agreement: Story = {
  name: 'Agreement on letter paper',
  parameters: about(
    'A service agreement on letter paper with one-inch margins, numbered clauses from a list, a running footer and signature blocks kept on one page.',
  ),
  render: () => ({
    props: { template: LETTER_DOCUMENT, data: LETTER_DATA },
    template: `<andes-template-document-preview [template]="template" [data]="data" initialLocale="es-PE" />`,
  }),
};

export const Adapter: Story = {
  name: 'Output adapter',
  parameters: about(
    'The download button passes the rendered document to a small adapter that makes an HTML file, the same interface a PDF or word-processing adapter would implement on a server.',
  ),
  render: () => ({
    props: { template: LETTER_DOCUMENT, data: LETTER_DATA },
    template: `<andes-template-document-preview [template]="template" [data]="data" [height]="420" />`,
  }),
};
