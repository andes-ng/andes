import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  SOURCES,
  card,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const FOOTNOTES = [
  'Releases follow the trunk[^trunk], and every merge is a candidate[^rc].',
  '',
  '[^trunk]: Short branches merged by pull request.',
  '[^rc]: Published under its own tag until it is promoted.',
].join('\n');

const REFERENCES = [
  'Read [the guide][guide] before the [changelog].',
  '',
  '[guide]: https://example.com/guide "Getting started"',
  '[changelog]: /changelog',
].join('\n');

const CALLOUTS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
  .map(
    (kind) =>
      `> [!${kind}]\n> The ${kind.toLowerCase()} callout stands out of the text.`,
  )
  .join('\n\n');

const FORMULAS = [
  'The area is $\\pi r^2$, and a coffee costs $3.',
  '',
  '$$',
  'a^2 + b^2 = c^2',
  '$$',
].join('\n');

const DIAGRAM = ['```mermaid', 'graph LR', '  draft --> review', '```'].join(
  '\n',
);

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Extensions',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Footnotes: Story = {
  name: 'Footnotes',
  parameters: about(
    'Markers are numbered by first use, the notes are listed at the end, and each one links back.',
  ),
  render: () => ({
    props: { doc: FOOTNOTES, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" idPrefix="notes-" /></div>`,
  }),
};

export const ReferenceLinks: Story = {
  name: 'Reference links',
  parameters: about(
    'A link may name an address defined elsewhere in the text; the definition itself is not drawn.',
  ),
  render: () => ({
    props: { doc: REFERENCES, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Callouts: Story = {
  name: 'Callouts',
  parameters: about(
    'A quote that opens with a marker such as [!NOTE] is drawn as a library alert.',
  ),
  render: () => ({
    props: { doc: CALLOUTS, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const Formulas: Story = {
  name: 'Formulas',
  parameters: about(
    'With math, dollar formulas are read and handed to a renderer; without one they show their source.',
  ),
  render: () => ({
    props: { doc: FORMULAS, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" math /></div>`,
  }),
};

export const CustomCodeRenderer: Story = {
  name: 'Custom code renderer',
  parameters: about(
    'Markdown draws no diagrams: an application connects its drawing library through a code renderer, and this one only prints what it receives.',
  ),
  render: () => ({
    props: { doc: DIAGRAM, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="code" let-code><p>The renderer received a {{ code.language }} block:</p><pre>{{ code.value }}</pre></ng-template></andes-markdown></div>`,
  }),
};

export const TypingIndicator: Story = {
  name: 'Typing indicator',
  parameters: about(
    'While the text streams, a pulsing dot follows it, also before the first words arrive.',
  ),
  render: () => ({
    props: { card },
    template: `<div [style]="card"><andes-markdown source="Looking into it" streaming /></div>`,
  }),
};

export const CitationPreview: Story = {
  name: 'Citation preview',
  parameters: about(
    'A numbered citation shows the title of its source in a tooltip.',
  ),
  render: () => ({
    props: {
      card,
      sources: SOURCES,
      doc: `Stated by the source [${Object.keys(SOURCES)[0]}].`,
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" [sources]="sources" citationStyle="number" /></div>`,
  }),
};
