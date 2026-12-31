import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { SAMPLE_BRAND } from '../../testing/rich-text-document-kit';
import {
  DOCUMENT_FOOTER_HTML,
  DOCUMENT_HEADER_HTML,
  INVOICE_HTML_WITH_NOTE,
  RECEIPT_HTML,
  USE_CASE_VARIABLES,
} from '../../testing/rich-text-use-case-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextPage } from './rich-text-export';

/* Header and footer: page headers with page numbers, and email header and footer regions. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Header and footer',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const A4: AndesRichTextPage = {
  size: 'a4',
  margins: { top: 20, right: 20, bottom: 20, left: 20 },
};

/** Document header and footer. */
export const HeaderDocument: Story = {
  name: 'Page header and footer',
  parameters: about(
    'In the document mode the header and footer are editable regions above and below the page, with the logo, variables and the page number and page count tokens, and they repeat on every printed page.',
  ),
  render: () => ({
    props: {
      ...shared,
      sheet: A4,
      catalogue: USE_CASE_VARIABLES,
      doc: signal(INVOICE_HTML_WITH_NOTE),
      top: signal(DOCUMENT_HEADER_HTML),
      bottom: signal(DOCUMENT_FOOTER_HTML),
    },
    template: `
      <div [style]="wide">
        <div [style]="row"><andes-button size="sm" variant="secondary" (click)="ed.print(ed.sampleData())">Print with sample data</andes-button></div>
        <andes-rich-text-editor #ed aria-label="Invoice" mode="document" [page]="sheet" [variables]="catalogue" [(header)]="top" [(footer)]="bottom" [(value)]="doc" />
      </div>`,
  }),
};

/** A different first page. */
export const HeaderFirstPage: Story = {
  name: 'Different first page',
  parameters: about(
    'With differentFirstPage the first page gets its own header and footer, printed as page-margin text with page numbers, while the other pages use the regular ones.',
  ),
  render: () => ({
    props: {
      ...shared,
      sheet: A4,
      catalogue: USE_CASE_VARIABLES,
      doc: signal(
        '<h1>Annual report</h1><p>The first page shows no page number.</p>',
      ),
      top: signal(
        '<p style="text-align:right">{{ company.name }} · Annual report</p>',
      ),
      bottom: signal(DOCUMENT_FOOTER_HTML),
      firstTop: signal(''),
      firstBottom: signal('<p style="text-align:center">Confidential</p>'),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Report" mode="document" [page]="sheet" [variables]="catalogue" [differentFirstPage]="true" [(header)]="top" [(footer)]="bottom" [(firstPageHeader)]="firstTop" [(firstPageFooter)]="firstBottom" [(value)]="doc" />
      </div>`,
  }),
};

/** Email header and footer. */
export const HeaderEmail: Story = {
  name: 'Email header and footer',
  parameters: about(
    'In the email mode the header (a view in browser link and the logo) and the footer (legal line, address, copyright year, the recipient, unsubscribe and preferences links) start from the brand, stay editable, can be hidden, and are written into the email-safe output.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: USE_CASE_VARIABLES,
      doc: signal(RECEIPT_HTML),
      headerShown: signal(true),
      footerShown: signal(true),
    },
    template: `
      <div [style]="wide">
        <div [style]="row">
          <andes-switch [checked]="headerShown()" (checkedChange)="headerShown.set($event)" aria-label="Show the header" /><span [style]="text">Header</span>
          <andes-switch [checked]="footerShown()" (checkedChange)="footerShown.set($event)" aria-label="Show the footer" /><span [style]="text">Footer</span>
        </div>
        <andes-rich-text-editor aria-label="Receipt" mode="email" [brand]="kit" [variables]="catalogue" [showHeader]="headerShown()" [showFooter]="footerShown()" emailSubject="Your receipt" [(value)]="doc" />
      </div>`,
  }),
};
