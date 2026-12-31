import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  INVOICE_HTML,
  RESET_HTML,
  SAMPLE_BRAND,
  SAMPLE_SNIPPETS,
  SAMPLE_TEMPLATES,
  SAMPLE_VARIABLES,
  WELCOME_HTML,
} from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* The email mode: a 600px column, brand blocks, previews and email-safe output. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Email',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** A welcome notification. */
export const EmailWelcome: Story = {
  name: 'Welcome notification',
  parameters: about(
    'The email mode edits a 600px column on the brand background with the logo, a hero image, a condition for priority customers and a sign-in button whose link is a variable.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: SAMPLE_VARIABLES,
      starters: SAMPLE_TEMPLATES,
      pieces: SAMPLE_SNIPPETS,
      doc: signal(WELCOME_HTML),
      subject: 'Welcome to Northwind Andes, {{ customer.firstName }}',
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Welcome email" mode="email" [brand]="kit" [variables]="catalogue" [templates]="starters" [snippets]="pieces" [emailSubject]="subject" emailPreheader="Your account is ready" emailFrom="Northwind Andes" [(value)]="doc" />
      </div>`,
  }),
};

/** The preview. */
export const EmailPreview: Story = {
  name: 'Inbox preview, mobile and dark',
  parameters: about(
    'The email preview shows an inbox line with the sender, merged subject and preheader, then the merged email-safe message in a sandboxed frame, as desktop or mobile, light or dark, or as its plain-text alternative.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(RESET_HTML),
      on: signal(true),
      device: signal<'desktop' | 'mobile'>('mobile'),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Reset email" mode="email" [brand]="kit" [variables]="catalogue" [(preview)]="on" [(previewDevice)]="device" emailSubject="Reset your password" emailPreheader="The link is valid for 30 minutes" emailFrom="Northwind Andes" [(value)]="doc" />
      </div>`,
  }),
};

/** Output. */
export const EmailOutput: Story = {
  name: 'Email-safe HTML and plain text',
  parameters: about(
    'getHtml with emailSafe writes a whole message - a table layout with inline styles, the brand colours as plain values, absolute images and a preheader - and getPlainText writes the text alternative, both keeping the variables for the sending service.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(INVOICE_HTML),
      out: signal(''),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor #ed aria-label="Invoice email" mode="email" [brand]="kit" [variables]="catalogue" [(value)]="doc" />
        <div [style]="row">
          <andes-button size="sm" variant="secondary" (click)="out.set(ed.getHtml({ emailSafe: true, preheader: 'Your invoice' }))">Email HTML</andes-button>
          <andes-button size="sm" variant="secondary" (click)="out.set(ed.getHtml({ inlineStyles: true }))">Inline styles</andes-button>
          <andes-button size="sm" variant="secondary" (click)="out.set(ed.getPlainText())">Plain text</andes-button>
          <andes-button size="sm" variant="secondary" (click)="out.set(ed.getHtml({ emailSafe: true, data: ed.sampleData() }))">Merged email</andes-button>
        </div>
        @if (out()) { <pre [style]="mono">{{ shortData(out()) }}</pre> }
      </div>`,
  }),
};
