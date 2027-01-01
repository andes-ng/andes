import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  SAMPLE_HTML,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/*
 * The first stories: the playground, the plain editor and the things every editor needs (a
 * placeholder, starting content, the value it writes).
 */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Overview',
  component: AndesRichTextEditor,
  tags: ['autodocs'],
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
  argTypes: {
    format: { control: 'inline-radio', options: ['html', 'markdown', 'json'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: {
      control: 'inline-radio',
      options: ['outlined', 'filled', 'borderless'],
    },
    status: {
      control: 'inline-radio',
      options: [undefined, 'error', 'warning'],
    },
    toolbarPosition: { control: 'inline-radio', options: ['top', 'bottom'] },
    toolbarSize: { control: 'inline-radio', options: ['sm', 'md'] },
    toolbarSticky: { control: 'boolean' },
    compact: { control: 'boolean' },
    bubbleToolbar: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    markdownShortcuts: { control: 'boolean' },
    autoLink: { control: 'boolean' },
    newTabLinks: { control: 'boolean' },
    pastePlainText: { control: 'boolean' },
    showCount: { control: 'boolean' },
    maxLength: { control: 'number' },
    countMax: { control: 'number' },
    minHeight: { control: 'text' },
    maxHeight: { control: 'text' },
    placeholder: { control: 'text' },
  },
  args: {
    format: 'html',
    size: 'md',
    variant: 'outlined',
    toolbarPosition: 'top',
    toolbarSize: 'sm',
    toolbarSticky: false,
    compact: false,
    bubbleToolbar: false,
    disabled: false,
    readonly: false,
    markdownShortcuts: true,
    autoLink: true,
    newTabLinks: true,
    pastePlainText: false,
    showCount: false,
    minHeight: '10rem',
    placeholder: 'Write something...',
  },
  render: (args) => ({
    props: { ...args, ...shared, html: signal(SAMPLE_HTML) },
    template: `
      <div style="width: min(44rem, calc(100vw - 2rem));">
        <andes-rich-text-editor aria-label="Notes" [(value)]="html"
          [format]="format" [size]="size" [variant]="variant" [status]="status"
          [toolbarPosition]="toolbarPosition" [toolbarSize]="toolbarSize" [toolbarSticky]="toolbarSticky"
          [compact]="compact" [bubbleToolbar]="bubbleToolbar" [disabled]="disabled" [readonly]="readonly"
          [markdownShortcuts]="markdownShortcuts" [autoLink]="autoLink" [newTabLinks]="newTabLinks"
          [pastePlainText]="pastePlainText" [showCount]="showCount" [maxLength]="maxLength"
          [countMax]="countMax" [minHeight]="minHeight" [maxHeight]="maxHeight" [placeholder]="placeholder" />
      </div>`,
  }),
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** The playground. */
export const Playground: Story = {
  name: 'Playground',
  parameters: about(
    'Use the controls to try every input on one editor: the value format, the size, the toolbar, the shortcuts and the limits.',
  ),
};

/** The smallest editor. */
export const Basic: Story = {
  name: 'Basic',
  parameters: about(
    'An empty editor is a multiline textbox with a formatting toolbar above it, and it grows with what is typed.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Notes" /></div>`,
  }),
};

/** A hint while empty. */
export const Placeholder: Story = {
  name: 'Placeholder',
  parameters: about(
    'The placeholder shows while the document is empty, uses the same type and inset as the text, and is not read as content.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Update" placeholder="Share an update with your team..." /></div>`,
  }),
};

/** Starting content. */
export const InitialContent: Story = {
  name: 'Initial content',
  parameters: about(
    'The value is HTML by default, and it is cleaned as it loads, so markup that is not part of the editor is dropped before it is shown.',
  ),
  render: () => ({
    props: { ...shared, html: signal(SAMPLE_HTML) },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Release notes" [(value)]="html" minHeight="14rem" /></div>`,
  }),
};

/** The value, live. */
export const LiveValue: Story = {
  name: 'Live value',
  parameters: about(
    'The value is a two-way model, so the markup it writes can be read next to the editor and changed from outside it.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal('<p>Type here and watch the markup on the right.</p>'),
    },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Source" [(value)]="html" />
        <pre [style]="mono">{{ html() }}</pre>
      </div>`,
  }),
};

/** An empty document is an empty string. */
export const EmptyValue: Story = {
  name: 'Empty value',
  parameters: about(
    'A document with nothing in it has the value of an empty string, so a required check works the way it does on any text field.',
  ),
  render: () => ({
    props: { ...shared, html: signal('') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Message" [(value)]="html" placeholder="Empty means an empty string" />
        <span [style]="muted">Value: <code>{{ html() === '' ? '(empty string)' : 'has content' }}</code></span>
      </div>`,
  }),
};

/** Moving focus from code. */
export const Focus: Story = {
  name: 'Focus and clear',
  parameters: about(
    'The editor can be focused with the caret at the start, the end or selecting everything, and cleared as one step that can be undone.',
  ),
  render: () => ({
    props: shared,
    template: `
      <div [style]="column">
        <andes-rich-text-editor #editor aria-label="Draft" value="<p>Some text to work with.</p>" />
        <div [style]="row">
          <andes-button size="sm" variant="outline" (click)="editor.focus({ cursor: 'start' })">Focus at start</andes-button>
          <andes-button size="sm" variant="outline" (click)="editor.focus({ cursor: 'end' })">Focus at end</andes-button>
          <andes-button size="sm" variant="outline" (click)="editor.focus({ cursor: 'all' })">Select all</andes-button>
          <andes-button size="sm" variant="outline" (click)="editor.clear()">Clear</andes-button>
        </div>
      </div>`,
  }),
};
