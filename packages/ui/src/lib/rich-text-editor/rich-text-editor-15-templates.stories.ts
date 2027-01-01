import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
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
import type {
  AndesRichTextTemplateSave,
  AndesRichTextVersion,
  AndesRichTextVersionSave,
} from './rich-text-editor-types';
import { present } from './present';

/* Starter templates, saving a template, reusable snippets and version history. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Templates',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** The gallery. */
export const TemplateGallery: Story = {
  name: 'Template gallery',
  parameters: about(
    'The templates button opens a gallery with a search, category filters and cards with a thumbnail, category and language, and each template replaces the document or is inserted at the caret.',
  ),
  render: () => ({
    props: {
      ...shared,
      starters: SAMPLE_TEMPLATES,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(''),
      applied: signal(''),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor
          aria-label="Message"
          mode="document"
          [templates]="starters"
          [variables]="catalogue"
          [(value)]="doc"
          (templateApplied)="applied.set($event.name)"
          placeholder="Start from a template: use the templates button in the toolbar."
        />
        @if (applied()) { <span [style]="muted">Applied: {{ applied() }}</span> }
      </div>`,
  }),
};

/** Saving. */
export const TemplateSave: Story = {
  name: 'Save as template',
  parameters: about(
    'The gallery footer names the current document and hands it to the application as HTML, JSON and the list of variables it uses, to store as a new template.',
  ),
  render: () => ({
    props: {
      ...shared,
      starters: SAMPLE_TEMPLATES.slice(0, 2),
      catalogue: SAMPLE_VARIABLES,
      doc: signal(present(SAMPLE_TEMPLATES[1]).content),
      saved: signal<AndesRichTextTemplateSave | null>(null),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Reset email" mode="email" [templates]="starters" [variables]="catalogue" [(value)]="doc" (templateSave)="saved.set($event)" />
        @if (saved(); as s) {
        <span [style]="strong">Saved "{{ s.name }}" with {{ s.variables.length }} variables</span>
        <pre [style]="mono">{{ s.variables.join(', ') }}</pre>
        }
      </div>`,
  }),
};

/** Snippets. */
export const TemplateSnippets: Story = {
  name: 'Reusable blocks',
  parameters: about(
    'The insert block menu adds a reusable piece at the caret - a signature with its image, a legal notice or a support line - written once and kept the same everywhere.',
  ),
  render: () => ({
    props: {
      ...shared,
      pieces: SAMPLE_SNIPPETS,
      catalogue: SAMPLE_VARIABLES,
      doc: signal('<p>Dear customer,</p><p>Thank you for your order.</p>'),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Letter" [snippets]="pieces" [variables]="catalogue" [images]="true" [(value)]="doc" minHeight="12rem" />
      </div>`,
  }),
};

/** Versions. */
export const VersionHistory: Story = {
  name: 'Version history',
  parameters: about(
    'The history button lists the versions the application keeps, shows one as read-only text or as what changed since, and restores it in a single undo step; saving and storing them is up to the application.',
  ),
  render: () => {
    const versions = signal<readonly AndesRichTextVersion[]>([
      {
        id: '2',
        date: '2026-11-18T16:05:00Z',
        author: 'Rosa Quispe',
        name: 'Sent to review',
        content:
          '<h2>Offer</h2><p>Delivery in ten days.</p><p>Payment in 30 days.</p>',
      },
      {
        id: '1',
        date: '2026-11-12T09:40:00Z',
        author: 'Luis Vargas',
        content: '<h2>Offer</h2><p>Delivery in two weeks.</p>',
      },
    ]);
    return {
      props: {
        ...shared,
        kept: versions,
        doc: signal(
          '<h2>Offer</h2><p>Delivery in seven days.</p><p>Payment in 30 days.</p>',
        ),
        keep: (save: AndesRichTextVersionSave) =>
          versions.update((all) => [
            {
              id: String(all.length + 1),
              date: new Date().toISOString(),
              author: 'Rosa Quispe',
              ...save,
            },
            ...all,
          ]),
      },
      template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Offer" [(value)]="doc" [versions]="kept()" (versionSave)="keep($event)" />
      </div>`,
    };
  },
};
