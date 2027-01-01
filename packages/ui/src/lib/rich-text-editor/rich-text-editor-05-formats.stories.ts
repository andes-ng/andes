import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  SAMPLE_HTML,
  SAMPLE_MARKDOWN,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import { andesRichTextToHtml } from './rich-text-html';
import { andesRichTextFromMarkdown } from './rich-text-markdown';

/* The value in HTML, Markdown and JSON, and reading the content from code. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Value formats',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** HTML. */
export const Html: Story = {
  name: 'HTML',
  parameters: about(
    'HTML is the default format and is written from the document, so it only ever holds the tags and attributes the editor documents.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(SAMPLE_HTML) },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="HTML" [(value)]="doc" minHeight="12rem" />
        <pre [style]="mono" tabindex="0" role="group" aria-label="Value">{{ doc() }}</pre>
      </div>`,
  }),
};

/** Markdown. */
export const Markdown: Story = {
  name: 'Markdown',
  parameters: about(
    'With the Markdown format the same document is read and written as Markdown, which suits content that is stored or edited as text.',
  ),
  render: () => ({
    props: { ...shared, doc: signal(SAMPLE_MARKDOWN) },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Markdown" format="markdown" [(value)]="doc" minHeight="12rem" />
        <pre [style]="mono" tabindex="0" role="group" aria-label="Value">{{ doc() }}</pre>
      </div>`,
  }),
};

/** JSON. */
export const Json: Story = {
  name: 'JSON',
  parameters: about(
    'JSON stores the document as plain data with a version, which is the format to keep when the content is processed by code.',
  ),
  render: () => ({
    props: { ...shared, doc: signal('') },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="JSON" format="json" [(value)]="doc" placeholder="Type to see the JSON" minHeight="12rem" />
        <pre [style]="mono" tabindex="0" role="group" aria-label="Value">{{ doc() || '(empty string)' }}</pre>
      </div>`,
  }),
};

/** Reading the content from code. */
export const Getters: Story = {
  name: 'Reading from code',
  parameters: about(
    'The editor can hand its content over in any format at any time, regardless of the format its value uses.',
  ),
  render: () => ({
    props: { ...shared, shown: signal('') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor #editor aria-label="Content" value="<h2>Title</h2><p>Some <strong>bold</strong> text.</p>" />
        <div [style]="row">
          <andes-button size="sm" variant="outline" (click)="shown.set(editor.getHtml())">getHtml()</andes-button>
          <andes-button size="sm" variant="outline" (click)="shown.set(editor.getMarkdown())">getMarkdown()</andes-button>
          <andes-button size="sm" variant="outline" (click)="shown.set(editor.getJson())">getJson()</andes-button>
          <andes-button size="sm" variant="outline" (click)="shown.set(editor.getText())">getText()</andes-button>
        </div>
        <pre [style]="mono" tabindex="0" role="group" aria-label="Value">{{ shown() }}</pre>
      </div>`,
  }),
};

/** Setting the value from outside. */
export const External: Story = {
  name: 'Changing the value from outside',
  parameters: about(
    'Writing a new value from outside replaces the document and clears the undo history, while the value the editor wrote itself never reloads it.',
  ),
  render: () => ({
    props: { ...shared, doc: signal('<p>Original text.</p>') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="External" [(value)]="doc" />
        <div [style]="row">
          <andes-button size="sm" variant="outline" (click)="doc.set('<h2>Loaded</h2><p>Replaced from outside.</p>')">Load another document</andes-button>
          <andes-button size="sm" variant="outline" (click)="doc.set('')">Empty it</andes-button>
        </div>
      </div>`,
  }),
};

/** One document, two formats. */
export const Converting: Story = {
  name: 'One document, two formats',
  parameters: about(
    'A Markdown editor and a read-only view of the same document written as HTML show one content in two formats.',
  ),
  render: () => {
    const md = signal(SAMPLE_MARKDOWN);
    return {
      props: {
        ...shared,
        md,
        html: computed(() =>
          andesRichTextToHtml(andesRichTextFromMarkdown(md())),
        ),
      },
      template: `
        <div [style]="split">
          <andes-rich-text-editor aria-label="Markdown source" format="markdown" [(value)]="md" minHeight="12rem" />
          <andes-rich-text-editor aria-label="HTML view" [value]="html()" [readonly]="true" [toolbar]="false" minHeight="12rem" />
        </div>`,
    };
  },
};
