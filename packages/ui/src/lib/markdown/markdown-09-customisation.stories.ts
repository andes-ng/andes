import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  HEADINGS_DOC,
  INLINE_DOC,
  LANGUAGES_DOC,
  LINKS_DOC,
  QUOTE_DOC,
  RICH_DOC,
  card,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Customisation',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const CustomHeading: Story = {
  name: 'Custom heading',
  parameters: about(
    'An ng-template with andesMarkdownRenderer heading replaces how headings are drawn and receives the node, the element level and the id.',
  ),
  render: () => ({
    props: { doc: HEADINGS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="heading" let-heading let-level="level" let-id="id"><div role="heading" [attr.aria-level]="level" [id]="id" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.75rem 0; font-weight: 600"><andes-tag>h{{ level }}</andes-tag><andes-markdown-inlines [nodes]="heading.children" /></div></ng-template></andes-markdown></div>`,
  }),
};

export const CustomCode: Story = {
  name: 'Custom code block',
  parameters: about(
    'A code renderer receives the block and a copy function, so the block can be drawn with other library components.',
  ),
  render: () => ({
    props: { doc: LANGUAGES_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="code" let-code let-copy="copy"><div style="margin-bottom: 1rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-lg); padding: 0.75rem"><div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem"><andes-tag color="primary">{{ code.language || 'text' }}</andes-tag><andes-button size="sm" variant="outline" (click)="copy()">Copy</andes-button></div><pre style="margin: 0; white-space: pre-wrap; font-family: var(--andes-font-family-mono); font-size: 0.8125rem">{{ code.value }}</pre></div></ng-template></andes-markdown></div>`,
  }),
};

export const CustomLinks: Story = {
  name: 'Custom links',
  parameters: about(
    'A link renderer receives the node, whether it is external and a click function that reports the click through linkClick.',
  ),
  render: () => ({
    props: { doc: LINKS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="link" let-link let-external="external" let-click="click"><andes-button variant="link" size="xs" [href]="link.href" [target]="external ? '_blank' : undefined" (click)="click($event)"><andes-markdown-inlines [nodes]="link.children" /></andes-button></ng-template></andes-markdown></div>`,
  }),
};

export const CustomInlineCode: Story = {
  name: 'Custom inline code',
  parameters: about(
    'An inlineCode renderer draws every code span, here as a library tag.',
  ),
  render: () => ({
    props: { doc: INLINE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="inlineCode" let-code><andes-tag color="info">{{ code.value }}</andes-tag></ng-template></andes-markdown></div>`,
  }),
};

export const CustomQuote: Story = {
  name: 'Custom block quote',
  parameters: about(
    'A blockquote renderer can draw its children, with andes-markdown-blocks, inside any other component such as an alert.',
  ),
  render: () => ({
    props: { doc: QUOTE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc"><ng-template andesMarkdownRenderer="blockquote" let-quote><andes-alert severity="info" style="margin-bottom: 1rem"><andes-markdown-blocks [blocks]="quote.children" /></andes-alert></ng-template></andes-markdown></div>`,
  }),
};

export const CustomProperties: Story = {
  name: 'Custom properties',
  parameters: about(
    'Colours, spacing and radii come from --andes-markdown custom properties that can be set on the element or any ancestor.',
  ),
  render: () => ({
    props: { doc: RICH_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" style="--andes-markdown-link-color: #be185d; --andes-markdown-code-background: #fdf2f8; --andes-markdown-code-border: #f9a8d4; --andes-markdown-quote-border: #be185d; --andes-markdown-table-header-background: #fce7f3; --andes-markdown-gap: 1.25em" /></div>`,
  }),
};
