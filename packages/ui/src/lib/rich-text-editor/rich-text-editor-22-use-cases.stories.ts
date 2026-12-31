import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { SAMPLE_BRAND } from '../../testing/rich-text-document-kit';
import {
  ALERT_HTML,
  EMAIL_FOOTER_HTML,
  EMAIL_HEADER_HTML,
  MINUTES_HTML,
  NEWSLETTER_HTML,
  OFFER_HTML,
  OTP_HTML,
  POLICY_HTML,
  PROPOSAL_HTML,
  REPORT_HTML,
  SHIPPED_HTML,
  USE_CASE_SNIPPETS,
  USE_CASE_TEMPLATES,
  USE_CASE_VARIABLES,
} from '../../testing/rich-text-use-case-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';

/* Use cases: emails (transactional, marketing, system) and documents, all from one editor. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Use cases',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

const emailStory = (name: string, about_: string, content: string): Story => ({
  name,
  parameters: about(about_),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: USE_CASE_VARIABLES,
      pieces: USE_CASE_SNIPPETS,
      doc: signal(content),
      top: signal(EMAIL_HEADER_HTML),
      bottom: signal(EMAIL_FOOTER_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="${name}" mode="email" [brand]="kit" [variables]="catalogue" [snippets]="pieces" [(header)]="top" [(footer)]="bottom" [(value)]="doc" />
      </div>`,
  }),
});

const documentStory = (
  name: string,
  about_: string,
  content: string,
): Story => ({
  name,
  parameters: about(about_),
  render: () => ({
    props: {
      ...shared,
      catalogue: USE_CASE_VARIABLES,
      pieces: USE_CASE_SNIPPETS,
      doc: signal(content),
      bottom: signal(
        '<p style="text-align:center">Page {{ system.page }} of {{ system.pages }}</p>',
      ),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="${name}" mode="document" [variables]="catalogue" [snippets]="pieces" [showHeader]="false" [(footer)]="bottom" [(value)]="doc" />
      </div>`,
  }),
});

export const UseVerification = emailStory(
  'Verification code email',
  'A transactional email with a one-time code in large type, how long it lasts and a security note in a callout.',
  OTP_HTML,
);
export const UseShipped = emailStory(
  'Order shipped email',
  'A shipping notice with the delivery steps in a table, the tracking number and a tracking button whose link is a variable.',
  SHIPPED_HTML,
);
export const UseNewsletter = emailStory(
  'Newsletter',
  'A marketing email with a full-width hero, a headline and call to action, three feature columns that stack on phones and a testimonial.',
  NEWSLETTER_HTML,
);
export const UseAlert = emailStory(
  'Service alert notification',
  'A system notification with a warning banner, a key-value summary, a log line, two action buttons side by side and a resolved note shown only when the variable says so.',
  ALERT_HTML,
);
export const UseOffer = documentStory(
  'Offer letter',
  'A letter with the logo and date side by side in a 30 / 70 row, the offer terms from variables, a numbered list and two signatures.',
  OFFER_HTML,
);
export const UseProposal = documentStory(
  'Proposal with a cover and contents',
  'A proposal with a cover page, a table of contents that follows the headings, pricing and an acceptance signature row, each part starting on a new page.',
  PROPOSAL_HTML,
);
export const UseMinutes = documentStory(
  'Meeting minutes',
  'Minutes with a details table, decisions, an action-items table repeated for each item and a checklist of open questions.',
  MINUTES_HTML,
);
export const UseReport = documentStory(
  'Report with a figure',
  'A report with contents, a figure with its caption and numbered references in place of footnotes.',
  REPORT_HTML,
);
export const UsePolicy = documentStory(
  'Policy handbook',
  'A handbook with contents, numbered sections with hanging indents and a warning callout.',
  POLICY_HTML,
);

/** The full gallery. */
export const UseGallery: Story = {
  name: 'Gallery of every use case',
  parameters: about(
    'The template gallery with every use case - transactional, marketing, notification and document templates - each bringing its own header and footer when applied.',
  ),
  render: () => ({
    props: {
      ...shared,
      kit: SAMPLE_BRAND,
      catalogue: USE_CASE_VARIABLES,
      starters: USE_CASE_TEMPLATES,
      pieces: USE_CASE_SNIPPETS,
      doc: signal(''),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Any template" mode="document" [brand]="kit" [variables]="catalogue" [templates]="starters" [snippets]="pieces" [(value)]="doc" placeholder="Open the templates button and pick one." />
      </div>`,
  }),
};
