import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CITED_DOC,
  SOURCES,
  card,
  muted,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Citations',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const LabelCitations: Story = {
  name: 'Label chips',
  parameters: about(
    'A marker such as [wiki] that matches a key of sources becomes a chip with the source title, linked to the source when it has a safe address.',
  ),
  render: () => ({
    props: { doc: CITED_DOC, sources: SOURCES, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [sources]="sources" /></div>`,
  }),
};

export const NumberCitations: Story = {
  name: 'Numbered badges',
  parameters: about(
    'With citationStyle number each source becomes a compact badge numbered in the order the sources first appear.',
  ),
  render: () => ({
    props: { doc: CITED_DOC, sources: SOURCES, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [sources]="sources" citationStyle="number" /></div>`,
  }),
};

export const MarkersWithoutSources: Story = {
  name: 'Markers without a source',
  parameters: about(
    'A marker that matches no key of sources stays as written text.',
  ),
  render: () => ({
    props: {
      doc: 'This claim has a source [wiki] and this one does not [unknown].',
      sources: SOURCES,
      card,
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" [sources]="sources" /></div>`,
  }),
};

export const CitationClicks: Story = {
  name: 'Citation clicks',
  parameters: about(
    'A click on a citation goes through the same linkClick output as any other link.',
  ),
  render: () => ({
    props: {
      doc: CITED_DOC,
      sources: SOURCES,
      card,
      muted,
      last: signal('Nothing clicked yet'),
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" [sources]="sources" (linkClick)="$event.event.preventDefault(); last.set($event.href)" /></div><p [style]="muted" style="margin-top: 1rem">{{ last() }}</p>`,
  }),
};
