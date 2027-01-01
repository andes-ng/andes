import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CERTIFICATE_HTML,
  CONTRACT_HTML,
  ONBOARDING_HTML,
  SAMPLE_BRAND,
  SAMPLE_SNIPPETS,
  SAMPLE_TEMPLATES,
  SAMPLE_VARIABLES,
} from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import type { AndesRichTextPage } from './rich-text-export';

/* The document mode: a page canvas for contracts, letters and certificates, and printing. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Document',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const A4: AndesRichTextPage = {
  size: 'a4',
  margins: { top: 20, right: 20, bottom: 20, left: 25 },
  header: 'Northwind Andes · Service agreement',
  footer: 'Page {page} of {pages}',
};

/** A contract. */
export const DocumentContract: Story = {
  name: 'Contract on an A4 page',
  parameters: about(
    'The document mode lays the text on a sheet of the page size with its margins, header and footer and a faint line where each page ends, with tables, page breaks, variables, logic blocks and a print button.',
  ),
  render: () => ({
    props: {
      ...shared,
      sheet: A4,
      catalogue: SAMPLE_VARIABLES,
      starters: SAMPLE_TEMPLATES,
      pieces: SAMPLE_SNIPPETS,
      doc: signal(CONTRACT_HTML),
    },
    template: `
      <div [style]="wide">
        <div [style]="row">
          <andes-button size="sm" variant="secondary" (click)="ed.print()">Print or save as PDF</andes-button>
          <andes-button size="sm" variant="secondary" (click)="ed.print(ed.sampleData())">Print with sample data</andes-button>
        </div>
        <andes-rich-text-editor #ed aria-label="Contract" mode="document" [page]="sheet" [variables]="catalogue" [templates]="starters" [snippets]="pieces" [(value)]="doc" />
      </div>`,
  }),
};

/** A page in a limited height. */
export const DocumentScrolling: Story = {
  name: 'Contract in a limited height',
  parameters: about(
    'With maxHeight the sheet keeps growing with its text and the backdrop around it scrolls, so the text never runs over the footer.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(CONTRACT_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Long contract" mode="document" maxHeight="24rem" footer="<p>Confidential</p>" [variables]="catalogue" [(value)]="doc" />
      </div>`,
  }),
};

/** A certificate on a landscape page. */
export const DocumentCertificate: Story = {
  name: 'Certificate on a landscape page',
  parameters: about(
    'A landscape Letter page with wide margins holds a centred certificate, with the brand logo and the student, course and date as variables.',
  ),
  render: () => ({
    props: {
      ...shared,
      sheet: {
        size: 'letter',
        orientation: 'landscape',
        margins: { top: 25, right: 30, bottom: 25, left: 30 },
      } as AndesRichTextPage,
      catalogue: SAMPLE_VARIABLES,
      kit: SAMPLE_BRAND,
      doc: signal(CERTIFICATE_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Certificate" mode="document" [page]="sheet" [brand]="kit" [variables]="catalogue" [(value)]="doc" />
      </div>`,
  }),
};

/** A letter merged. */
export const DocumentMerged: Story = {
  name: 'Letter merged with data',
  parameters: about(
    'renderHtml merges the document with data through the template engine and returns sanitised HTML, here shown under the letter for the sample customer.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(ONBOARDING_HTML),
      merged: signal(''),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor #ed aria-label="Onboarding letter" mode="document" [variables]="catalogue" [(value)]="doc" />
        <div [style]="row"><andes-button size="sm" (click)="merged.set(ed.renderHtml())">Merge with sample data</andes-button></div>
        @if (merged()) { <pre [style]="mono">{{ shortData(merged()) }}</pre> }
      </div>`,
  }),
};

/** A draft under review, with its headings beside it. */
export const DocumentReview: Story = {
  name: 'Draft under review with its outline',
  parameters: about(
    'showOutline lists the headings beside the page and takes the reader to one, and while the preview is on the watermark stamps the text the application gives, on screen only.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(CONTRACT_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Draft contract" mode="document" showOutline watermark="Draft" [preview]="true" [variables]="catalogue" [(value)]="doc" />
      </div>`,
  }),
};
