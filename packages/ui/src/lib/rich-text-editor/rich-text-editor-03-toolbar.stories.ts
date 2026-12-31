import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import {
  ANDES_RICH_TEXT_COMPACT_TOOLBAR,
  ANDES_RICH_TEXT_DEFAULT_TOOLBAR,
} from './rich-text-editor-types';

/* The formatting bar: the default one, shorter and custom ones, its place, and the selection bar. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Toolbar',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const HTML =
  '<p>Select some of this text and try the buttons, the shortcuts or the block menu.</p>';

/** The default bar. */
export const DefaultToolbar: Story = {
  name: 'Default toolbar',
  parameters: about(
    'The default bar holds undo and redo, the block menu, the inline marks, the link, the three kinds of list, quote, code block and divider.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(HTML),
      items: ANDES_RICH_TEXT_DEFAULT_TOOLBAR,
    },
    template: `<div [style]="wide"><andes-rich-text-editor aria-label="Default" [(value)]="html" /></div>`,
  }),
};

/** A compact bar. */
export const Compact: Story = {
  name: 'Compact',
  parameters: about(
    'A compact bar keeps the controls people reach for most and is meant for comment boxes and other narrow places.',
  ),
  render: () => ({
    props: { ...shared, html: signal(HTML) },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Compact" [(value)]="html" [compact]="true" minHeight="5rem" /></div>`,
  }),
};

/** A custom set of controls. */
export const CustomItems: Story = {
  name: 'Custom items',
  parameters: about(
    'The toolbar input takes the list of controls to show, and the word separator draws a divider between groups.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(HTML),
      items: [
        'bold',
        'italic',
        'separator',
        'bulletList',
        'orderedList',
        'separator',
        'indent',
        'outdent',
        'separator',
        'clearFormatting',
      ],
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Custom" [(value)]="html" [toolbar]="items" minHeight="6rem" /></div>`,
  }),
};

/** No bar. */
export const NoToolbar: Story = {
  name: 'No toolbar',
  parameters: about(
    'With the toolbar turned off the editor is still a rich text field, driven by shortcuts and by typing Markdown.',
  ),
  render: () => ({
    props: { ...shared, html: signal(HTML) },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Bare" [(value)]="html" [toolbar]="false" minHeight="6rem" /></div>`,
  }),
};

/** A bar below the text. */
export const Bottom: Story = {
  name: 'Toolbar below the text',
  parameters: about(
    'The bar can sit under the text, the way a message composer puts its controls, and it keeps the same keyboard behaviour.',
  ),
  render: () => ({
    props: { ...shared, html: signal(HTML) },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Bottom" [(value)]="html" toolbarPosition="bottom" [compact]="true" minHeight="5rem" /></div>`,
  }),
};

/** A bar that stays in view. */
export const Sticky: Story = {
  name: 'Sticky toolbar',
  parameters: about(
    'A sticky bar stays at the top of the viewport while a tall editor scrolls past it, so the controls are always within reach.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        Array.from(
          { length: 24 },
          (_, i) =>
            `<p>Paragraph ${i + 1}: keep scrolling and the toolbar stays in view.</p>`,
        ).join(''),
      ),
    },
    template: `
      <div [style]="column" style="height: 22rem; overflow: auto;">
        <andes-rich-text-editor aria-label="Sticky" [(value)]="html" [toolbarSticky]="true" />
      </div>`,
  }),
};

/** A bar over the selection. */
export const SelectionToolbar: Story = {
  name: 'Selection toolbar',
  parameters: about(
    'A small bar of inline formats floats over the selected text, and Alt+F10 moves the keyboard into whichever bar is on screen.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Select a few words in this sentence to bring up the floating bar.</p>',
      ),
    },
    template: `<div [style]="column" style="padding-top: 2.5rem;"><andes-rich-text-editor aria-label="Selection" [(value)]="html" [bubbleToolbar]="true" [toolbar]="false" minHeight="6rem" /></div>`,
  }),
};

/** Control sizes. */
export const ToolbarSizes: Story = {
  name: 'Toolbar sizes',
  parameters: about(
    'The toolbar controls come in a small and a medium size, which follow the size of the buttons around the editor.',
  ),
  render: () => ({
    props: { ...shared, items: ANDES_RICH_TEXT_COMPACT_TOOLBAR },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Small bar" toolbarSize="sm" minHeight="4rem" />
        <andes-rich-text-editor aria-label="Medium bar" toolbarSize="md" minHeight="4rem" />
      </div>`,
  }),
};

/** Narrowing what can be written. */
export const RestrictedContent: Story = {
  name: 'Restricted content',
  parameters: about(
    'The marks, the blocks and the links an editor accepts can be limited, and both the toolbar and pasted content follow the limits.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Only <strong>bold</strong> and <em>italic</em> text and bulleted lists are allowed here.</p>',
      ),
      allowedMarks: ['bold', 'italic'],
      allowedBlocks: ['bullet'],
    },
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Restricted" [(value)]="html" [marks]="allowedMarks" [blocks]="allowedBlocks" [links]="false" minHeight="6rem" /></div>`,
  }),
};

/** Extra controls. */
export const ExtraControls: Story = {
  name: 'Extra controls',
  parameters: about(
    'Content with the slot toolbar-end is placed after the built-in controls, which is where a send button or a mention picker goes.',
  ),
  render: () => ({
    props: { ...shared, html: signal('') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Message" [(value)]="html" [compact]="true" placeholder="Write a message" minHeight="5rem">
          <andes-button slot="toolbar-end" size="sm" [disabled]="html() === ''" (click)="html.set('')">Send</andes-button>
        </andes-rich-text-editor>
      </div>`,
  }),
};

/** Wrapping. */
export const WrappingToolbar: Story = {
  name: 'Wrapping toolbar',
  parameters: about(
    'A long toolbar in a narrow editor never scrolls sideways: each group of related controls moves to the next row as a whole, the arrow keys follow the rows in order, and toolbarLayout set to scroll keeps one sliding row instead.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>Resize the window: the controls wrap onto more rows.</p>',
      ),
      narrow:
        'display: flex; flex-direction: column; gap: 1.5rem; width: min(20rem, calc(100vw - 2rem));',
      catalogue: [
        { path: 'customer.name', label: 'Customer name', sample: 'Ana' },
      ],
    },
    template: `
      <div [style]="narrow">
        <andes-rich-text-editor aria-label="Wrapping" toolbarLayout="wrap" mode="document" [variables]="catalogue" [(value)]="html" minHeight="6rem" [showHeader]="false" [showFooter]="false" />
        <andes-rich-text-editor aria-label="Sliding row" toolbarLayout="scroll" [(value)]="html" minHeight="4rem" />
      </div>`,
  }),
};
