import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  BREAKS_DOC,
  ESCAPES_DOC,
  HEADINGS_DOC,
  INLINE_DOC,
  LISTS_DOC,
  QUOTE_DOC,
  RULES_DOC,
  TASKS_DOC,
  caption,
  card,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Text and structure',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Headings: Story = {
  name: 'Headings',
  parameters: about(
    'Six ATX levels and both underlined forms become heading elements, each with a stable id built from its text.',
  ),
  render: () => ({
    props: { doc: HEADINGS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Emphasis: Story = {
  name: 'Emphasis and inline code',
  parameters: about(
    'Bold, italic, both together, strikethrough, inline code and a link mix freely inside one line.',
  ),
  render: () => ({
    props: { doc: INLINE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Lists: Story = {
  name: 'Lists',
  parameters: about(
    'Bullet and ordered lists nest, an ordered list keeps its start number, and a loose list puts a paragraph in each item.',
  ),
  render: () => ({
    props: { doc: LISTS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const TaskLists: Story = {
  name: 'Task lists',
  parameters: about(
    'Items that start with [ ] or [x] draw a read-only checkbox named by the item text, and task lists nest.',
  ),
  render: () => ({
    props: { doc: TASKS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const BlockQuotes: Story = {
  name: 'Block quotes',
  parameters: about(
    'A quote sits behind a rule on its inline start edge and can nest and hold other blocks.',
  ),
  render: () => ({
    props: { doc: QUOTE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Rules: Story = {
  name: 'Rules',
  parameters: about(
    'A thematic break is drawn with andes-divider and takes the space of the document, so it adds none of its own.',
  ),
  render: () => ({
    props: { doc: RULES_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const LineBreaks: Story = {
  name: 'Line breaks',
  parameters: about(
    'A line ending is a space by default, two trailing spaces or a backslash make a hard break, and hardBreaks turns every line ending into a break.',
  ),
  render: () => ({
    props: { doc: BREAKS_DOC, card, caption },
    template: `<p [style]="caption">Default</p><div [style]="card"><andes-markdown [source]="doc" /></div><p [style]="caption" style="margin-top: 1.5rem">With hardBreaks</p><div [style]="card"><andes-markdown [source]="doc" hardBreaks /></div>`,
  }),
};

export const Escapes: Story = {
  name: 'Escapes and character references',
  parameters: about(
    'A backslash keeps a character literal and character references such as &amp;copy; decode to text, never to markup.',
  ),
  render: () => ({
    props: { doc: ESCAPES_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const HeadingLevelStart: Story = {
  name: 'Heading level start',
  parameters: about(
    'headingLevelStart shifts every heading down so a document inside an h2 section keeps the page outline right.',
  ),
  render: () => ({
    props: { doc: HEADINGS_DOC, card, caption },
    template: `<p [style]="caption">headingLevelStart = 3: the first heading is an h3 and the last ones stop at h6</p><div [style]="card"><andes-markdown [source]="doc" [headingLevelStart]="3" /></div>`,
  }),
};
