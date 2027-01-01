import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  link,
  shared,
  UNSAFE_HTML,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* What reaches the document: pasting, copying, unsafe markup and the plain-text mode. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Paste and safety',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** Pasted web content. */
export const PasteRich: Story = {
  name: 'Pasting formatted content',
  parameters: about(
    'Formatted text copied from a web page or a document keeps its headings, lists, emphasis and links, and nothing else.',
  ),
  render: () => ({
    props: { ...shared, html: signal('') },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Paste here" [(value)]="html" placeholder="Paste formatted text here" minHeight="10rem" />
        <pre [style]="mono">{{ html() || '(empty string)' }}</pre>
      </div>`,
  }),
};

/** Unsafe markup. */
export const Sanitised: Story = {
  name: 'Unsafe markup is dropped',
  parameters: about(
    'Scripts, event handlers, frames, styles, images and javascript links in a value are removed as it loads, and the markup the editor gives back is clean.',
  ),
  render: () => ({
    props: { ...shared, html: signal(UNSAFE_HTML) },
    template: `
      <div [style]="split">
        <andes-rich-text-editor #editor aria-label="Sanitised" [(value)]="html" minHeight="10rem" />
        <div>
          <span [style]="caption">The editor's own HTML after loading</span>
          <pre [style]="mono">{{ editor.getHtml() }}</pre>
        </div>
      </div>`,
  }),
};

/** Plain text only. */
export const PlainOnly: Story = {
  name: 'Plain text paste',
  parameters: about(
    'With pastePlainText on, anything pasted keeps its words and loses its formatting, which suits a field where only the editor styles the text.',
  ),
  render: () => ({
    props: { ...shared, html: signal('') },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Plain paste" [(value)]="html" [pastePlainText]="true" placeholder="Paste formatted text: it arrives plain" minHeight="8rem" /></div>`,
  }),
};

/** An address pasted over a selection. */
export const PasteLink: Story = {
  name: 'Pasting an address over a selection',
  parameters: about(
    'Pasting a web address while text is selected turns the selection into a link instead of replacing it, and an unsafe address is just text.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Select these words, copy https://example.com anywhere and paste it over them.</p>',
      ),
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Paste link" [(value)]="html" minHeight="6rem" /></div>`,
  }),
};

/** Copy and cut. */
export const CopyCut: Story = {
  name: 'Copy and cut',
  parameters: about(
    'Copying puts plain text, clean HTML and a lossless copy on the clipboard, so pasting back into an editor keeps every format.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Select <strong>some</strong> of <em>this</em>, copy it and paste it into a second editor.</p>',
      ),
      other: signal(''),
    },
    template: `
      <div [style]="split">
        <andes-rich-text-editor aria-label="Source" [(value)]="html" minHeight="8rem" />
        <andes-rich-text-editor aria-label="Target" [(value)]="other" placeholder="Paste here" minHeight="8rem" />
      </div>`,
  }),
};

/** Links. */
export const LinkTarget: Story = {
  name: 'Links in a new tab',
  parameters: about(
    'Links are written with a new-tab target and a no-opener relation unless newTabLinks is turned off, and the choice is part of the stored HTML.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(`<p>A ${link('https://example.com', 'link')}.</p>`),
      same: signal(false),
    },
    template: `
      <div [style]="split">
        <div [style]="column">
          <andes-switch [(checked)]="same">Open links in the same tab</andes-switch>
          <andes-rich-text-editor aria-label="Links" [(value)]="html" [newTabLinks]="!same()" minHeight="6rem" />
        </div>
        <pre [style]="mono">{{ html() }}</pre>
      </div>`,
  }),
};
