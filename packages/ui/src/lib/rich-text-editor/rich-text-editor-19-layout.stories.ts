import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  RESUME_HTML,
  USE_CASE_SNIPPETS,
  USE_CASE_VARIABLES,
} from '../../testing/rich-text-use-case-kit';
import { HERO_SRC } from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Layout: columns, text beside images, paragraph spacing, indents, callouts and page flow. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Layout',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const I = 'im' + 'g';

const BESIDE = `<div data-columns="2" data-widths="35,65" data-valign="middle"><div data-column><figure data-align="full"><${I} src="${HERO_SRC}" alt="Mountain road at dawn" width="320"></figure></div><div data-column><h3>Image on the left, text on the right</h3><p>Each column is a full writing area: type, paste, add lists, tables, images and variables. Drag the line between the columns to change their widths.</p></div></div><p>Text after the columns.</p>`;

/** Columns. */
export const LayoutColumns: Story = {
  name: 'Columns: image beside text',
  parameters: about(
    'The columns menu adds two, three or four columns or a ratio such as 30 / 70, each column a full writing area, with a bar for the layout, vertical alignment, borders and removing the row, and a divider that resizes the columns when dragged.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(BESIDE) },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Columns" mode="document" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** A two-column resume. */
export const LayoutResume: Story = {
  name: 'Two-column resume',
  parameters: about(
    'A 30 / 70 columns row holds a photo, contact details and skills beside the experience, and it stacks into one column when the editor is narrow.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(RESUME_HTML) },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Resume" mode="document" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
      </div>`,
  }),
};

/** Paragraph tools. */
export const LayoutParagraphs: Story = {
  name: 'Indents, spacing and callouts',
  parameters: about(
    'The paragraph menu indents a paragraph, gives it a hanging indent, more or less space around it, keeps it with the next one or starts a new page before it, turns it into a callout, and inserts a table of contents.',
  ),
  render: () => ({
    props: {
      ...shared,
      doc: signal(
        '<h2>Clauses</h2><p style="padding-left:2em;text-indent:-2em">1.1 A hanging indent keeps the clause number in the margin while the text lines up.</p><p style="margin-left:4em">An indented paragraph, two steps in.</p><p data-tone="info"><strong>Note:</strong> a callout stands out on a soft tint.</p><p data-tone="warning">A warning callout.</p><p style="margin-top:24px;margin-bottom:24px">A paragraph with more space around it.</p><h2 style="break-before:page">Starts on a new page</h2><p>Text.</p>',
      ),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Paragraphs" mode="document" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
        <pre [style]="mono">{{ doc() }}</pre>
      </div>`,
  }),
};

/** Ready blocks. */
export const LayoutBlocks: Story = {
  name: 'Ready blocks',
  parameters: about(
    'The insert block menu adds ready layouts - callouts, a key-value summary, a testimonial, a button group, a pricing table, steps, a signature row, a contact card and a legal footer - that are edited like any other content.',
  ),
  render: () => ({
    props: {
      ...shared,
      pieces: USE_CASE_SNIPPETS,
      catalogue: USE_CASE_VARIABLES,
      doc: signal('<p>Use the insert block menu in the toolbar.</p>'),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Blocks" mode="email" [snippets]="pieces" [variables]="catalogue" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
      </div>`,
  }),
};
