import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CERTIFICATE_BORDER_HTML,
  NDA_HTML,
  USE_CASE_VARIABLES,
} from '../../testing/rich-text-use-case-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Signatures: signer blocks, side by side, with variables and images. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Signatures',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** Two signers. */
export const SignatureRow: Story = {
  name: 'Two signatures side by side',
  parameters: about(
    'The signature menu adds one signer, or two or three side by side in a columns row, each with a line, a name, a role and a date that may hold variables, edited from the bar of the selected signature.',
  ),
  render: () => ({
    props: { ...shared, catalogue: USE_CASE_VARIABLES, doc: signal(NDA_HTML) },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="NDA" mode="document" [variables]="catalogue" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
      </div>`,
  }),
};

/** With images. */
export const SignatureImages: Story = {
  name: 'Signature image and seal',
  parameters: about(
    'A signature can show a scanned signature or a stamp above its line, or no line at all, here a certificate signed by the director beside the official seal.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: USE_CASE_VARIABLES,
      doc: signal(CERTIFICATE_BORDER_HTML),
      display: signal<'name' | 'value'>('value'),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Certificate" mode="document" [variables]="catalogue" [(variableDisplay)]="display" [showHeader]="false" [showFooter]="false" [(value)]="doc" />
      </div>`,
  }),
};
