import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CONTRACT_HTML,
  SAMPLE_VARIABLES,
} from '../../testing/rich-text-document-kit';
import {
  about,
  pretendConverters,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Downloading as a Word or PDF file, with a pretend converter in place of the server. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Downloads',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const template = `
  <div [style]="wide">
    <andes-rich-text-editor aria-label="Contract" mode="document" footer="<p>Page {{ '{{' }} system.page }}</p>" [variables]="catalogue" [converters]="writers" [(value)]="doc" />
    @if (sent()) { <pre [style]="mono">{{ sent() }}</pre> }
  </div>`;

function render(outcome: 'done' | 'failed' | 'slow') {
  return () => {
    const sent = signal('');
    return {
      props: {
        ...shared,
        catalogue: SAMPLE_VARIABLES,
        doc: signal(CONTRACT_HTML),
        sent,
        writers: pretendConverters(outcome, (summary) => sent.set(summary)),
      },
      template,
    };
  };
}

/** A conversion that works. */
export const DownloadSaved: Story = {
  name: 'Download as Word or PDF',
  parameters: about(
    'With a converter per format the toolbar offers both downloads, and here a pretend converter answers after a moment with a stand-in file and shows what it was sent.',
  ),
  render: render('done'),
};

/** A conversion that fails. */
export const DownloadFailed: Story = {
  name: 'Download that fails and can be tried again',
  parameters: about(
    'When the converter fails the editor says so and offers to try again with the text as it is then.',
  ),
  render: render('failed'),
};

/** A conversion that takes long. */
export const DownloadCancelled: Story = {
  name: 'Slow download that can be cancelled',
  parameters: about(
    'While the converter works the editor shows it and offers to cancel, which aborts the signal the converter was given.',
  ),
  render: render('slow'),
};
