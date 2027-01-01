import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  AI_REPLY,
  CODE_DOC,
  OPEN_MARKUP,
  STREAM_DOC,
  StreamDemo,
  caption,
  card,
  column,
  controls,
  row,
  about,
  withDescription,
  withMarkdownKit,
} from '../../testing/markdown-story-kit';
import { AndesMarkdown } from './markdown';

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Streaming',
  component: AndesMarkdown,
  tags: ['autodocs'],
  decorators: [withDescription, withMarkdownKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const StreamingReply: Story = {
  name: 'Streaming reply',
  parameters: about(
    'Text typed out chunk by chunk keeps the elements of every finished block, so only the block being written changes and new blocks fade in.',
  ),
  render: () => ({
    props: { stream: new StreamDemo(STREAM_DOC), card, controls },
    template: `<div [style]="controls"><andes-button size="sm" variant="outline" (click)="stream.restart()"><ng-icon name="lucideRotateCcw" aria-hidden="true" />Replay</andes-button></div><div [style]="card"><andes-markdown [source]="stream.source()" [streaming]="stream.streaming()" /></div>`,
  }),
};

export const OpenMarkup: Story = {
  name: 'Markup left open',
  parameters: about(
    'While streaming, bold, italic, code, strikethrough and half-typed links are closed or hidden instead of showing stray marks, compared here with the same text not streaming.',
  ),
  render: () => ({
    props: { items: OPEN_MARKUP, column, row, caption },
    template: `<div [style]="row"><div [style]="column"><p [style]="caption">streaming</p>@for (text of items; track text) {<andes-markdown [source]="text" [streaming]="true" display="inline" /><br />}</div><div [style]="column"><p [style]="caption">not streaming</p>@for (text of items; track text) {<andes-markdown [source]="text" display="inline" /><br />}</div></div>`,
  }),
};

export const StreamingCode: Story = {
  name: 'Streaming code',
  parameters: about(
    'A code fence still open shows the code written so far in a block that already has its copy button.',
  ),
  render: () => ({
    props: {
      stream: new StreamDemo(CODE_DOC + '\n\nDone.', 5, 60),
      card,
      controls,
    },
    template: `<div [style]="controls"><andes-button size="sm" variant="outline" (click)="stream.restart()"><ng-icon name="lucideRotateCcw" aria-hidden="true" />Replay</andes-button></div><div [style]="card"><andes-markdown [source]="stream.source()" [streaming]="stream.streaming()" /></div>`,
  }),
};

export const CompactAssistant: Story = {
  name: 'Compact assistant reply',
  parameters: about(
    'A small type scale, compact density and shifted heading levels suit an answer inside a chat bubble.',
  ),
  render: () => ({
    props: { stream: new StreamDemo(AI_REPLY), card, controls },
    template: `<div [style]="controls"><andes-button size="sm" variant="outline" (click)="stream.restart()"><ng-icon name="lucideRotateCcw" aria-hidden="true" />Replay</andes-button></div><div [style]="card" style="max-width: 32rem"><andes-markdown [source]="stream.source()" [streaming]="stream.streaming()" size="sm" density="compact" [headingLevelStart]="3" /></div>`,
  }),
};
