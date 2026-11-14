import type { Meta, StoryObj } from '@storybook/angular';

import {
  ALIGN_DOC,
  CELLS_DOC,
  TABLE_DOC,
  WIDE_DOC,
  card,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Tables',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Comparison: Story = {
  name: 'Comparison table',
  parameters: about(
    'A table is a native table with column header scopes, inside a labelled region that scrolls and takes focus when it is too wide.',
  ),
  render: () => ({
    props: { doc: TABLE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Alignment: Story = {
  name: 'Column alignment',
  parameters: about(
    'The colons in the delimiter row align a column to the start, the centre or the end, and follow the reading direction.',
  ),
  render: () => ({
    props: { doc: ALIGN_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const CellFormatting: Story = {
  name: 'Formatting in cells',
  parameters: about(
    'Cells hold inline markup, links and autolinks, and a pipe is escaped with a backslash.',
  ),
  render: () => ({
    props: { doc: CELLS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const WideTable: Story = {
  name: 'A wide table',
  parameters: about(
    'A table wider than its container scrolls inside its own region while the page around it stays put.',
  ),
  render: () => ({
    props: { doc: WIDE_DOC, card },
    template: `<div [style]="card" style="max-width: 28rem"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const TableLabel: Story = {
  name: 'Region label',
  parameters: about(
    'The labels input names the scrollable table region for the language of the page.',
  ),
  render: () => ({
    props: { doc: TABLE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [labels]="{ table: 'Tabla comparativa' }" /></div>`,
  }),
};
