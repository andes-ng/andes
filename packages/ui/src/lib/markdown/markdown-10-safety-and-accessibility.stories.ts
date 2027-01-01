import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  A11Y_DOC,
  HOSTILE_DOC,
  SAFE_DOC,
  caption,
  card,
  column,
  row,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { andesParseMarkdown } from './markdown-parser';
import { AndesMarkdown } from './markdown';

const SAMPLE = 'Some **bold** and a [link](javascript:alert(1)).';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Safety and accessibility',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const HostileInput: Story = {
  name: 'Hostile input',
  parameters: about(
    'Raw tags, script addresses and encoded schemes in the text are shown as text or lose their address, and nothing in the document runs.',
  ),
  render: () => ({
    props: { doc: HOSTILE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const AllowedAddresses: Story = {
  name: 'Allowed addresses',
  parameters: about(
    'Links accept web, mail, phone and relative addresses, and images accept web and relative addresses only.',
  ),
  render: () => ({
    props: { doc: SAFE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const ParsedTree: Story = {
  name: 'The parsed tree',
  parameters: about(
    'The text becomes a tree of plain nodes that you can read with andesParseMarkdown, without a single piece of markup in it.',
  ),
  render: () => ({
    props: {
      doc: SAMPLE,
      json: JSON.stringify(andesParseMarkdown(SAMPLE).blocks, null, 2),
      column,
      row,
      caption,
    },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">Drawn</p><andes-markdown [source]="doc" /></div><div [style]="column"><p [style]="caption">Parsed</p><pre style="margin: 0; overflow: auto; font-family: var(--andes-font-family-mono); font-size: 0.75rem">{{ json }}</pre></div></div>`,
  }),
};

export const Structure: Story = {
  name: 'Accessible structure',
  parameters: about(
    'Headings, lists, read-only checkboxes and focusable scroll regions for tables and code give screen reader and keyboard users the same structure.',
  ),
  render: () => ({
    props: { doc: A11Y_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const TranslatedLabels: Story = {
  name: 'Translated labels',
  parameters: about(
    'The labels input replaces the texts the document speaks, such as the copy button, the new tab note and the region names.',
  ),
  render: () => ({
    props: {
      doc: A11Y_DOC + '\n\n[External](https://example.org)',
      card,
      labels: {
        copy: 'Copiar codigo',
        copied: 'Copiado',
        copyFailed: 'No se pudo copiar',
        externalLink: '(se abre en una pestana nueva)',
        table: 'Tabla',
        codeBlock: 'Codigo {language}',
      },
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" [labels]="labels" /></div>`,
  }),
};
