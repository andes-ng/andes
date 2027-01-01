import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';

import {
  about,
  card,
  OVERVIEW_DOC,
  RICH_DOC,
  SOURCES,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Overview',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
  argTypes: {
    source: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    display: { control: 'inline-radio', options: ['block', 'inline'] },
    headingLevelStart: { control: { type: 'number', min: 1, max: 6 } },
    headingAnchors: { control: 'boolean' },
    idPrefix: { control: 'text' },
    contentWidth: { control: 'text' },
    contentAlign: { control: 'inline-radio', options: ['start', 'center'] },
    autolink: { control: 'boolean' },
    hardBreaks: { control: 'boolean' },
    externalLinks: {
      control: 'inline-radio',
      options: ['auto', 'always', 'never'],
    },
    allowImages: { control: 'boolean' },
    imagePreview: { control: 'boolean' },
    sources: { control: 'object' },
    citationStyle: { control: 'inline-radio', options: ['label', 'number'] },
    streaming: { control: 'boolean' },
    wrapCode: { control: 'boolean' },
    highlight: { control: 'boolean' },
    labels: { control: 'object' },
    linkClick: { action: 'linkClick' },
    copied: { action: 'copied' },
    copyFailed: { action: 'copyFailed' },
  },
  args: {
    source: RICH_DOC,
    size: 'md',
    density: 'default',
    display: 'block',
    headingLevelStart: 1,
    headingAnchors: false,
    idPrefix: '',
    contentWidth: null,
    contentAlign: 'start',
    autolink: true,
    hardBreaks: false,
    externalLinks: 'auto',
    allowImages: true,
    imagePreview: true,
    sources: SOURCES,
    citationStyle: 'label',
    streaming: false,
    wrapCode: true,
    highlight: true,
    linkClick: fn(),
    copied: fn(),
    copyFailed: fn(),
  },
  render: (args) => ({
    props: { ...args, card },
    template: `
      <div [style]="card">
        <andes-markdown
          [source]="source"
          [size]="size"
          [density]="density"
          [display]="display"
          [headingLevelStart]="headingLevelStart"
          [headingAnchors]="headingAnchors"
          [idPrefix]="idPrefix"
          [contentWidth]="contentWidth"
          [contentAlign]="contentAlign"
          [autolink]="autolink"
          [hardBreaks]="hardBreaks"
          [externalLinks]="externalLinks"
          [allowImages]="allowImages"
          [imagePreview]="imagePreview"
          [sources]="sources"
          [citationStyle]="citationStyle"
          [streaming]="streaming"
          [wrapCode]="wrapCode"
          [highlight]="highlight"
          [labels]="labels"
          (linkClick)="linkClick($event)"
          (copied)="copied($event)"
          (copyFailed)="copyFailed($event)"
        />
      </div>`,
  }),
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Playground: Story = {
  name: 'Playground',
  parameters: about(
    'Edit the text and change any input in the controls panel to see how the document reacts: type scale, density, headings, links, images, code and streaming.',
  ),
};

export const Overview: Story = {
  name: 'Overview',
  parameters: about(
    'A short document with a heading, emphasis, a link, a list, a quote, a code block with a copy button and a task list, all drawn from one string.',
  ),
  args: { source: OVERVIEW_DOC },
};

export const Basic: Story = {
  name: 'Basic',
  parameters: about(
    'Bind a string to source and the Markdown is drawn as headings, paragraphs, lists, links, tables and code.',
  ),
  render: () => ({
    props: {
      card,
      doc: 'A **bold** word, an *italic* one and a [link](https://example.org).',
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Empty: Story = {
  name: 'Empty text',
  parameters: about(
    'An empty or missing source draws nothing and keeps no space.',
  ),
  render: () => ({
    props: { card },
    template: `<div [style]="card" style="min-height: 2rem"><andes-markdown source="" /></div>`,
  }),
};
