import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  PLAYGROUND_DATA,
  PLAYGROUND_SCHEMA,
  PLAYGROUND_SOURCE,
  WELCOME_DATA,
  WELCOME_EMAIL,
  WELCOME_SCHEMA,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';
import { andesSampleDataFromSchema } from './template-variables';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Playground',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'Templates with variables for notifications and documents: `{{ path | formatter }}` values, `#if`, `#each`, `#with` and partials, rendered with escaping for where each value lands, validated against a typed schema, and turned into email, push, in-app, plain text, Markdown or print-ready documents, with no runtime dependency and no code evaluation.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const LivePlayground: Story = {
  name: 'Live playground',
  parameters: about(
    'Edit the template or the JSON data and the preview, the produced HTML, the text, the variables found and the validation issues follow as you type.',
  ),
  render: () => ({
    props: {
      source: PLAYGROUND_SOURCE,
      data: PLAYGROUND_DATA,
      schema: PLAYGROUND_SCHEMA,
    },
    template: `<andes-template-playground [source]="source" [data]="data" [schema]="schema" [rows]="14" />`,
  }),
};

export const EmailPlayground: Story = {
  name: 'Email playground',
  parameters: about(
    'The same playground in email mode wraps the content in the branded table layout with inlined styles, the footer and the unsubscribe link, and shows the plain-text alternative under Text.',
  ),
  render: () => ({
    props: {
      source: WELCOME_EMAIL.body,
      subject: WELCOME_EMAIL.subject,
      data: WELCOME_DATA,
      schema: WELCOME_SCHEMA,
    },
    template: `<andes-template-playground mode="email" [source]="source" [subject]="subject" [data]="data" [schema]="schema" [rows]="14" [frameHeight]="620" />`,
  }),
};

export const FromSchema: Story = {
  name: 'Preview from a schema',
  parameters: about(
    'With no real data at hand, sample data made from the schema (examples first, then values chosen by type and name) is enough to preview a template.',
  ),
  render: () => ({
    props: {
      source: PLAYGROUND_SOURCE,
      data: andesSampleDataFromSchema(PLAYGROUND_SCHEMA, {
        includeReserved: false,
      }),
      schema: PLAYGROUND_SCHEMA,
    },
    template: `<andes-template-playground [source]="source" [data]="data" [schema]="schema" />`,
  }),
};
