import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  AUTOLINK_DOC,
  IMAGE_DOC,
  LINKS_DOC,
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
  title: 'Data Display/Markdown/Links and images',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Links: Story = {
  name: 'Links',
  parameters: about(
    'Web, mail, phone, relative and section links all work, a title becomes a tooltip, and a label can hold other inline markup.',
  ),
  render: () => ({
    props: { doc: LINKS_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const ExternalLinks: Story = {
  name: 'External links',
  parameters: about(
    'A link to another site opens in a new tab with rel noopener noreferrer, an icon and a hidden note, and externalLinks changes which links count as external.',
  ),
  render: () => ({
    props: {
      doc: 'A [site](https://example.org), a [page](/guide) and [mail](mailto:team@example.org).',
      column,
      row,
      caption,
    },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">auto (default)</p><andes-markdown [source]="doc" /></div><div [style]="column"><p [style]="caption">always</p><andes-markdown [source]="doc" externalLinks="always" /></div><div [style]="column"><p [style]="caption">never</p><andes-markdown [source]="doc" externalLinks="never" /></div></div>`,
  }),
};

export const Autolinks: Story = {
  name: 'Autolinks',
  parameters: about(
    'Bare web and email addresses become links, trailing punctuation stays outside, and code is left alone.',
  ),
  render: () => ({
    props: { doc: AUTOLINK_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const AutolinksOff: Story = {
  name: 'Autolinks turned off',
  parameters: about(
    'With autolink off only links written in Markdown are links.',
  ),
  render: () => ({
    props: { doc: AUTOLINK_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [autolink]="false" /></div>`,
  }),
};

export const LinkClick: Story = {
  name: 'Link click handler',
  parameters: about(
    'The linkClick output reports the address and whether the link is external, and the event can be cancelled to handle the navigation yourself.',
  ),
  render: () => ({
    props: {
      doc: LINKS_DOC,
      card,
      muted,
      last: signal('Nothing clicked yet'),
      onLink: (click: {
        href: string;
        external: boolean;
        event: MouseEvent;
      }) => {
        click.event.preventDefault();
      },
    },
    template: `<div [style]="card"><andes-markdown [source]="doc" (linkClick)="last.set('Clicked ' + $event.href + ('' + ($event.external ? ' (external)' : ''))); onLink($event)" /></div><p [style]="muted" style="margin-top: 1rem">{{ last() }}</p>`,
  }),
};

export const Images: Story = {
  name: 'Images',
  parameters: about(
    'Images use the library image with lazy loading, no referrer and a click-to-enlarge preview, and an image inside a sentence stays on the line.',
  ),
  render: () => ({
    props: { doc: IMAGE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" /></div>`,
  }),
};

export const ImagesOff: Story = {
  name: 'Images turned off',
  parameters: about(
    'With allowImages off an image is written as its alt text, so a document cannot load pictures from other sites.',
  ),
  render: () => ({
    props: { doc: IMAGE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [allowImages]="false" /></div>`,
  }),
};

export const ImagePreviewOff: Story = {
  name: 'Images without a preview',
  parameters: about('With imagePreview off a click on an image does nothing.'),
  render: () => ({
    props: { doc: IMAGE_DOC, card },
    template: `<div [style]="card"><andes-markdown [source]="doc" [imagePreview]="false" /></div>`,
  }),
};
