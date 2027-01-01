import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHANGELOG_DOC,
  CHAT,
  CITED_DOC,
  DOCS_PAGE,
  SOURCES,
  card,
  column,
  muted,
  stack,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Compositions',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const ChatTranscript: Story = {
  name: 'Chat transcript',
  parameters: about(
    'A conversation draws each message as its own document, with the assistant replies in compact type.',
  ),
  render: () => ({
    props: { messages: CHAT, column, stack },
    template: `<div [style]="stack" style="max-width: 36rem">@for (message of messages; track $index) {<div [style]="column" [style.background]="message.from === 'user' ? 'var(--andes-color-primary-subtle)' : 'var(--andes-color-card)'" [style.align-self]="message.from === 'user' ? 'flex-end' : 'stretch'" style="flex: none"><andes-markdown [source]="message.text" size="sm" density="compact" /></div>}</div>`,
  }),
};

export const DocumentationPage: Story = {
  name: 'Documentation page',
  parameters: about(
    'A page of documentation with heading anchors, a readable line length and tables and code at full width.',
  ),
  render: () => ({
    props: { doc: DOCS_PAGE, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" headingAnchors [headingLevelStart]="2" [contentWidth]="640" /></div>`,
  }),
};

export const ReleaseNotes: Story = {
  name: 'Release notes',
  parameters: about(
    'A changelog entry mixes a heading, a task list and a link at a small type size.',
  ),
  render: () => ({
    props: { doc: CHANGELOG_DOC, card },
    template: `<div [style]="card" style="max-width: 28rem"><andes-markdown [source]="doc" size="sm" [headingLevelStart]="3" /></div>`,
  }),
};

export const AnswerWithSources: Story = {
  name: 'Answer with sources',
  parameters: about(
    'A cited answer with numbered badges and the sources listed under it.',
  ),
  render: () => ({
    props: { doc: CITED_DOC, sources: SOURCES, card, muted },
    template: `<div [style]="card" style="max-width: 36rem"><andes-markdown [source]="doc" [sources]="sources" citationStyle="number" [headingLevelStart]="3" /></div>`,
  }),
};

export const InlineInSentence: Story = {
  name: 'Inline in a sentence',
  parameters: about(
    'display inline draws only inline markup so a Markdown fragment can sit inside a line of other text.',
  ),
  render: () => ({
    props: { muted, fragment: '**Ready** since `09:41`, see the [log](/log)' },
    template: `<p [style]="muted">Status: <andes-markdown [source]="fragment" display="inline" /> and the line goes on.</p>`,
  }),
};
