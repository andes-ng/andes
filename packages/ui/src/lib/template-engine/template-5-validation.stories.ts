import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  INVOICE_DOCUMENT,
  PLAYGROUND_DATA,
  PLAYGROUND_SCHEMA,
  VALIDATION_SOURCE,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Schema and validation',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'A typed schema of the variables (text, number, boolean, date, list, object, image, URL) lets the engine list what a template uses, report problems with their line and column before anything is sent, and make sample data for previews.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const Validation: Story = {
  name: 'Validation issues',
  parameters: about(
    'This template has a misspelled variable, an unknown formatter, a formatter given the wrong type, a loop over text, an unreachable branch, raw output and an unknown partial, each reported with a suggestion where one fits.',
  ),
  render: () => ({
    props: {
      source: VALIDATION_SOURCE,
      data: PLAYGROUND_DATA,
      schema: PLAYGROUND_SCHEMA,
    },
    template: `<andes-template-playground initialView="issues" [source]="source" [data]="data" [schema]="schema" />`,
  }),
};

export const Variables: Story = {
  name: 'Variables found',
  parameters: about(
    'The variables a template uses, with loop variables mapped back to their list, whether each is required, the type its formatters imply and how often it appears.',
  ),
  render: () => ({
    props: { source: INVOICE_DOCUMENT.body },
    template: `<andes-template-variables [source]="source" />`,
  }),
};

export const SyntaxErrors: Story = {
  name: 'Syntax errors',
  parameters: about(
    'A tag left open, a block closed twice and an else in the wrong place are reported with the exact position, and the rest of the template still renders.',
  ),
  render: () => ({
    props: {
      source: 'Hi {{ user.name }\n{{#if a}}x{{/each}}\n{{else}}',
      data: {},
    },
    template: `<andes-template-playground initialView="issues" [source]="source" [data]="data" />`,
  }),
};
