import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  link,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* What the document can hold: inline marks, headings, quotes, lists, code, dividers and links. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Formatting',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const show = (html: string, label: string, extra = '') => ({
  props: { ...shared, html: signal(html) },
  template: `<div [style]="column"><andes-rich-text-editor aria-label="${label}" [(value)]="html" ${extra} /></div>`,
});

/** Inline marks. */
export const Marks: Story = {
  name: 'Inline marks',
  parameters: about(
    'Bold, italic, underline, strikethrough and inline code combine on the same text, and each has a toolbar toggle and a shortcut.',
  ),
  render: () =>
    show(
      '<p>Plain, <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strikethrough</s>, <code>code</code> and <strong><em><u>all three together</u></em></strong>.</p>',
      'Marks',
    ),
};

/** Headings. */
export const Headings: Story = {
  name: 'Headings',
  parameters: about(
    'Three heading levels sit above the body text, and the block menu in the toolbar shows which one the caret is in.',
  ),
  render: () =>
    show(
      '<h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3><p>Body text under the headings.</p>',
      'Headings',
    ),
};

/** Quotes. */
export const Quote: Story = {
  name: 'Quote',
  parameters: about(
    'A quote is set apart with a bar at the start of the line, and consecutive quote lines share one block.',
  ),
  render: () =>
    show(
      '<p>As the saying goes:</p><blockquote><p>A good tool disappears into the work.</p><p>A great one makes the work better.</p></blockquote>',
      'Quote',
    ),
};

/** Bulleted and numbered lists. */
export const Lists: Story = {
  name: 'Bulleted and numbered lists',
  parameters: about(
    'Lists nest up to five levels with Tab, outdent with Shift+Tab, and numbered lists change their style on each level.',
  ),
  render: () =>
    show(
      '<ul><li>Fruit<ul><li>Apples</li><li>Pears<ul><li>Conference</li></ul></li></ul></li><li>Vegetables</li></ul><ol><li>First<ol><li>Nested<ol><li>Deeper</li></ol></li></ol></li><li>Second</li></ol>',
      'Lists',
    ),
};

/** Task lists. */
export const Tasks: Story = {
  name: 'Task lists',
  parameters: about(
    'Task items carry a checkbox that can be clicked, and Ctrl or Cmd with Shift and Enter flips the item the caret is in.',
  ),
  render: () =>
    show(
      '<ul data-task-list><li data-checked="true">Write the draft</li><li data-checked="false">Review with the team</li><li data-checked="false">Publish</li></ul>',
      'Tasks',
    ),
};

/** Code blocks. */
export const CodeBlock: Story = {
  name: 'Code block',
  parameters: about(
    'A code block keeps its spacing, takes only plain text, and Tab inserts two spaces instead of leaving the editor.',
  ),
  render: () =>
    show(
      '<p>Run this:</p><pre><code class="language-ts">function greet(name: string) {\n  return `Hello, ${name}`;\n}</code></pre>',
      'Code',
    ),
};

/** Dividers. */
export const Divider: Story = {
  name: 'Divider',
  parameters: about(
    'A divider is a block of its own that the caret steps over, and Backspace or Delete next to it removes it.',
  ),
  render: () =>
    show('<p>Above the line.</p><hr><p>Below the line.</p>', 'Divider'),
};

/** Links. */
export const Links: Story = {
  name: 'Links',
  parameters: about(
    'Links open from Ctrl or Cmd plus a click while editing, and a link in a read-only editor opens with a plain click.',
  ),
  render: () =>
    show(
      `<p>Visit ${link('https://example.com', 'example.com')}, write to ${link('mailto:hello@example.com', 'hello@example.com')} or call ${link('tel:+51999888777', '+51 999 888 777')}.</p>`,
      'Links',
    ),
};

/** Soft line breaks. */
export const LineBreaks: Story = {
  name: 'Line breaks',
  parameters: about(
    'Enter starts a new block and Shift+Enter breaks the line inside the same block, which is how an address or a poem is kept together.',
  ),
  render: () =>
    show(
      '<p>12 Mountain Road<br>Cusco<br>Peru</p><p>A second paragraph.</p>',
      'Line breaks',
    ),
};

/** Mixed content. */
export const Everything: Story = {
  name: 'Everything together',
  parameters: about(
    'A document that mixes every block and mark shows how the spacing and the type scale hold together.',
  ),
  render: () =>
    show(
      `<h2>Project update</h2><p>We <strong>shipped</strong> the <em>first</em> version, see ${link('https://example.com', 'the notes')}.</p><blockquote><p>Ship small, ship often.</p></blockquote><ul><li>Fast</li><li>Accessible<ul><li>Keyboard first</li></ul></li></ul><ul data-task-list><li data-checked="true">Docs</li><li data-checked="false">Launch</li></ul><pre><code>npm run build</code></pre><hr><p>Thanks!</p>`,
      'Everything',
      'minHeight="16rem"',
    ),
};

/** Text size. */
export const TextSize: Story = {
  name: 'Text size',
  parameters: about(
    'The application lists the sizes in `fontSizes`, and the control sizes the selection or the text typed next, shows nothing for a mix and takes the size off with the default.',
  ),
  render: () =>
    show(
      '<p><span style="font-size:24px">A larger opening line.</span></p><p>Body text at the editor\'s own size, with <span style="font-size:12px">a smaller note</span>.</p>',
      'Text size',
      '[fontSizes]="[12, 14, 18, 24, 32]"',
    ),
};
