import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import type { AndesCommandEntry } from '../command';

import {
  about,
  caption,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Typing shortcuts and the keyboard: Markdown while typing, automatic links, shortcuts, history. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Typing and shortcuts',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const rows = (items: string[][]) =>
  items
    .map(
      ([keys, result]) =>
        `<div style="display: contents;"><code style="font-size: 0.75rem;">${keys}</code><span>${result}</span></div>`,
    )
    .join('');

/** Markdown shortcuts. */
export const MarkdownShortcuts: Story = {
  name: 'Markdown shortcuts',
  parameters: about(
    'Typing the Markdown for a block or a mark converts it as you go, and Undo brings back the text that was typed.',
  ),
  render: () => ({
    props: { ...shared, html: signal('') },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Markdown" [(value)]="html" placeholder="Try # then a space" minHeight="10rem" />
        <div style="display: grid; grid-template-columns: max-content 1fr; gap: 0.25rem 1rem; font-family: var(--andes-font-family), sans-serif; font-size: 0.875rem;">
          ${rows([
            ['# , ## , ###', 'Heading 1, 2 or 3'],
            ['&gt; ', 'Quote'],
            ['- , * or + ', 'Bulleted list'],
            ['1. ', 'Numbered list'],
            ['[] ', 'Task list'],
            ['--- then Enter', 'Divider'],
            [
              'three backticks then Enter',
              'Code block (add a language after them)',
            ],
            ['**text**', 'Bold'],
            ['*text* or _text_', 'Italic'],
            ['~~text~~', 'Strikethrough'],
            ['`text`', 'Inline code'],
            ['[label](url)', 'Link'],
          ])}
        </div>
      </div>`,
  }),
};

/** Keyboard shortcuts. */
export const KeyboardShortcuts: Story = {
  name: 'Keyboard shortcuts',
  parameters: about(
    'Every format has a shortcut that works on Ctrl or on Cmd, and the toolbar tooltips show the one for the platform in use.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal('<p>Select this text and try the shortcuts below.</p>'),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Shortcuts" [(value)]="html" />
        <div style="display: grid; grid-template-columns: max-content 1fr; gap: 0.25rem 1rem; font-family: var(--andes-font-family), sans-serif; font-size: 0.875rem;">
          ${rows([
            ['Ctrl/Cmd + B, I, U', 'Bold, italic, underline'],
            ['Ctrl/Cmd + Shift + X', 'Strikethrough'],
            ['Ctrl/Cmd + E', 'Inline code'],
            ['Ctrl/Cmd + K', 'Link'],
            ['Ctrl/Cmd + Alt + 0, 1, 2, 3', 'Paragraph, heading 1, 2, 3'],
            ['Ctrl/Cmd + Shift + 7, 8, 9', 'Numbered, bulleted, task list'],
            ['Ctrl/Cmd + Alt + Q, C', 'Quote, code block'],
            ['Tab, Shift + Tab', 'Indent or outdent a list item'],
            ['Ctrl/Cmd + Z, Shift + Z', 'Undo, redo'],
            ['Ctrl/Cmd + Enter', 'Submit (the submitted event)'],
            ['Alt + F10', 'Go to the toolbar'],
            ['Escape, then Tab', 'Leave the editor from a list or code block'],
          ])}
        </div>
      </div>`,
  }),
};

/** Links from typed addresses. */
export const AutoLink: Story = {
  name: 'Automatic links',
  parameters: about(
    'An address followed by a space or Enter becomes a link, and the same happens for www addresses and emails.',
  ),
  render: () => ({
    props: { ...shared, html: signal(''), off: signal(false) },
    template: `
      <div [style]="column">
        <andes-switch [(checked)]="off">Turn automatic links off</andes-switch>
        <andes-rich-text-editor aria-label="Links" [(value)]="html" [autoLink]="!off()" placeholder="Type https://example.com and a space" minHeight="6rem" />
      </div>`,
  }),
};

/** Turning the Markdown conversion off. */
export const ShortcutsOff: Story = {
  name: 'Shortcuts off',
  parameters: about(
    'With the Markdown shortcuts off, characters like the hash and the asterisk stay exactly as typed.',
  ),
  render: () => ({
    props: shared,
    template: `<div [style]="column"><andes-rich-text-editor aria-label="Plain typing" [markdownShortcuts]="false" [autoLink]="false" placeholder="# stays a hash" minHeight="6rem" /></div>`,
  }),
};

/** Undo and redo. */
export const History: Story = {
  name: 'Undo and redo',
  parameters: about(
    'A run of typing is one undo step, while a format or a block change is a step of its own, and setting the value from outside starts a fresh history.',
  ),
  render: () => ({
    props: { ...shared, html: signal('<p>Type, format, then undo.</p>') },
    template: `
      <div [style]="column">
        <andes-rich-text-editor #editor aria-label="History" [(value)]="html" />
        <div [style]="row">
          <andes-button size="sm" variant="outline" [disabled]="!editor.canUndo()" (click)="editor.undo()">Undo</andes-button>
          <andes-button size="sm" variant="outline" [disabled]="!editor.canRedo()" (click)="editor.redo()">Redo</andes-button>
        </div>
      </div>`,
  }),
};

/** Leaving the editor with Tab. */
export const TabEscape: Story = {
  name: 'Leaving with Tab',
  parameters: about(
    'Tab indents inside a list or a code block, so Escape followed by Tab is the way out, and a note read by screen readers says so.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<ul><li>Press Tab here to indent</li><li>Press Escape then Tab to leave</li></ul>',
      ),
    },
    template: `
      <div [style]="column">
        <span style="${caption}">Before the editor</span>
        <andes-rich-text-editor aria-label="Tab" [(value)]="html" />
        <andes-button size="sm" variant="outline">After the editor</andes-button>
      </div>`,
  }),
};

/** Find and replace. */
export const FindAndReplace: Story = {
  name: 'Find and replace',
  parameters: about(
    'Ctrl or Cmd+F with the focus in the editor, or the search button of the toolbar, marks every match, walks them with Enter and replaces one or all of them, keeping the formatting.',
  ),
  render: () => ({
    props: {
      ...shared,
      html: signal(
        '<p>The <strong>report</strong> is due on Friday. Send the report to the team.</p><ul><li>Report draft</li><li>Reporting calendar</li></ul>',
      ),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Minutes" [(value)]="html" />
      </div>`,
  }),
};

/** The "/" menu. */
export const SlashMenu: Story = {
  name: 'Blocks from the slash key',
  parameters: about(
    'A slash at the start of a line or after a space opens a searchable list of the blocks this editor allows, and the application can add its own entries or leave some out.',
  ),
  render: () => {
    const html = signal('<p>Put the caret at the end and type a slash: </p>');
    return {
      props: {
        ...shared,
        html,
        entries: (own: readonly AndesCommandEntry[]) => [
          ...own,
          {
            key: 'app',
            heading: 'Ours',
            items: [
              {
                value: 'app:sign-off',
                label: 'Add the sign-off',
                action: () => html.update((now) => `${now}<p>Kind regards</p>`),
              },
            ],
          },
        ],
      },
      template: `<div [style]="column"><andes-rich-text-editor aria-label="Notes with a slash menu" [slashMenu]="entries" [(value)]="html" minHeight="8rem" /></div>`,
    };
  },
};
