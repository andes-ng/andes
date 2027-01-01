import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  AI_REPLY,
  DOCS_PAGE,
  RICH_DOC,
  RTL_DOC,
  caption,
  card,
  column,
  muted,
  row,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Typography and layout',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Sizes: Story = {
  name: 'Sizes',
  parameters: about(
    'The size input sets the type scale of the whole document, and headings scale with it.',
  ),
  render: () => ({
    props: { doc: AI_REPLY, column, row, caption },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">sm</p><andes-markdown [source]="doc" size="sm" /></div><div [style]="column"><p [style]="caption">md</p><andes-markdown [source]="doc" size="md" /></div><div [style]="column"><p [style]="caption">lg</p><andes-markdown [source]="doc" size="lg" /></div></div>`,
  }),
};

export const Density: Story = {
  name: 'Density',
  parameters: about('Compact density halves the space between blocks.'),
  render: () => ({
    props: { doc: AI_REPLY, column, row, caption },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">default</p><andes-markdown [source]="doc" /></div><div [style]="column"><p [style]="caption">compact</p><andes-markdown [source]="doc" density="compact" /></div></div>`,
  }),
};

export const ContentWidth: Story = {
  name: 'Content width',
  parameters: about(
    'contentWidth keeps prose to a readable line length while tables and code still use the whole width.',
  ),
  render: () => ({
    props: { doc: RICH_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [contentWidth]="420" /></div>`,
  }),
};

export const ContentAlign: Story = {
  name: 'Centred content',
  parameters: about(
    'With contentAlign centre the narrower prose sits in the middle of the document.',
  ),
  render: () => ({
    props: { doc: RICH_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [contentWidth]="420" contentAlign="center" /></div>`,
  }),
};

export const HeadingAnchors: Story = {
  name: 'Heading anchors',
  parameters: about(
    'headingAnchors adds a link button to each heading that appears on hover or focus and copies the address of that heading.',
  ),
  render: () => ({
    props: {
      doc: DOCS_PAGE,
      card,
      muted,
      report: signal('Use the link button next to a heading'),
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" headingAnchors (copied)="report.set('Copied ' + $event.text)" /></div><p [style]="muted" style="margin-top: 1rem">{{ report() }}</p>`,
  }),
};

export const IdPrefix: Story = {
  name: 'Id prefix',
  parameters: about(
    'idPrefix puts a prefix before every heading id so two documents on one page never share an id, and repeated titles inside one document get a numeric suffix.',
  ),
  render: () => ({
    props: { doc: DOCS_PAGE, column, row, caption },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">idPrefix = first-</p><andes-markdown [source]="doc" idPrefix="first-" size="sm" /></div><div [style]="column"><p [style]="caption">idPrefix = second-</p><andes-markdown [source]="doc" idPrefix="second-" size="sm" /></div></div>`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: about(
    'Quotes, lists, tables, alignment and anchors follow the reading direction while code stays left to right.',
  ),
  render: () => ({
    props: { doc: RTL_DOC, card },
    template: `<div [style]="card" dir="rtl"><andes-markdown [source]="doc" headingAnchors /></div>`,
  }),
};

export const NarrowContainer: Story = {
  name: 'Narrow container',
  parameters: about(
    'The document fills whatever width it is given, wraps long words and lets tables and code scroll.',
  ),
  render: () => ({
    props: { doc: RICH_DOC, card },
    template: `<div [style]="card" style="max-width: 20rem"><andes-markdown [source]="doc" /></div>`,
  }),
};
