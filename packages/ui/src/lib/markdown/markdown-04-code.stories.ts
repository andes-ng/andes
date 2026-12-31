import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CODE_DOC,
  DIFF_DOC,
  LANGUAGES_DOC,
  LONG_LINE_DOC,
  PLAIN_CODE_DOC,
  caption,
  card,
  column,
  muted,
  row,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Code',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const FencedCode: Story = {
  name: 'Fenced code',
  parameters: about(
    'A fence draws the language, a copy button and the code in a focusable region, and the code is colourless text until the colouring has loaded.',
  ),
  render: () => ({
    props: { doc: CODE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Languages: Story = {
  name: 'Languages',
  parameters: about(
    'Common languages get colours for comments, strings, numbers, keywords and literals, loaded on demand the first time a fence names one.',
  ),
  render: () => ({
    props: { doc: LANGUAGES_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Diff: Story = {
  name: 'Diff',
  parameters: about(
    'A diff fence colours added and removed lines and the file and hunk headers.',
  ),
  render: () => ({
    props: { doc: DIFF_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const PlainAndUnknown: Story = {
  name: 'No language or an unknown one',
  parameters: about(
    'A fence without a language, or with one the colouring does not know, is shown exactly as written and nothing in it is read as Markdown.',
  ),
  render: () => ({
    props: { doc: PLAIN_CODE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const WrapAndScroll: Story = {
  name: 'Wrapping and scrolling',
  parameters: about(
    'Long lines wrap by default and wrapCode off scrolls them in a focusable region.',
  ),
  render: () => ({
    props: { doc: LONG_LINE_DOC, column, row, caption },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">wrapCode (default)</p><andes-markdown [source]="doc" /></div><div [style]="column"><p [style]="caption">wrapCode off</p><andes-markdown [source]="doc" [wrapCode]="false" /></div></div>`,
  }),
};

export const HighlightOff: Story = {
  name: 'Colouring turned off',
  parameters: about(
    'With highlight off the colouring is never loaded and every block is plain text.',
  ),
  render: () => ({
    props: { doc: LANGUAGES_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [highlight]="false" /></div>`,
  }),
};

export const CopyReport: Story = {
  name: 'Copy report',
  parameters: about(
    'The copied output reports the code that was put on the clipboard and copyFailed reports a refusal.',
  ),
  render: () => ({
    props: {
      doc: CODE_DOC,
      card,
      muted,
      report: signal('Press the copy button'),
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" (copied)="report.set('Copied ' + $event.text.length + ' characters of ' + $event.language)" (copyFailed)="report.set('The clipboard refused')" /></div><p [style]="muted" style="margin-top: 1rem">{{ report() }}</p>`,
  }),
};
