import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  SYNTAX_SAMPLES,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Syntax',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'The template syntax: dot paths with indexes, formatters after a pipe, defaults with `??` or `default`, `#if` / `else if` / `else`, `#unless`, `#each` with item and index names, `#with`, partials, comments, whitespace control and the four missing-variable policies.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const Variables: Story = {
  name: 'Variables and paths',
  parameters: about(
    'Paths read nested fields, list items from the start or the end, optional steps with `?.`, fields with spaces in brackets, and a backslash writes literal braces.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.variables.source,
      data: SYNTAX_SAMPLES.variables.data,
    },
    template: `<andes-template-playground mode="text" initialView="text" [source]="source" [data]="data" />`,
  }),
};

export const Formatters: Story = {
  name: 'Formatters catalog',
  parameters: about(
    'Every built-in formatter with what it does, an example and its output in English, Peruvian Spanish and Egyptian Arabic, all formatted through the platform internationalization API.',
  ),
  render: () => ({
    props: {},
    template: `<andes-template-formatter-catalog />`,
  }),
};

export const Conditionals: Story = {
  name: 'Conditionals',
  parameters: about(
    'Conditions compare with `==`, `!=`, `<`, `<=`, `>`, `>=`, combine with `and`, `or`, `not` (or `&&`, `||`, `!`) and chain with `else if`, while `#unless` renders when its condition is false.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.conditionals.source,
      data: SYNTAX_SAMPLES.conditionals.data,
    },
    template: `<andes-template-playground mode="text" initialView="text" [source]="source" [data]="data" [rows]="14" />`,
  }),
};

export const Loops: Story = {
  name: 'Loops and scopes',
  parameters: about(
    '`#each` names the item and the index (the key for an object), offers `@index`, `@number`, `@first`, `@last` and `@length`, renders its `else` for an empty list, and `#with` opens a scope on one object.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.loops.source,
      data: SYNTAX_SAMPLES.loops.data,
    },
    template: `<andes-template-playground mode="text" initialView="text" [source]="source" [data]="data" [rows]="14" />`,
  }),
};

export const Partials: Story = {
  name: 'Partials',
  parameters: about(
    'A partial is a named template included with `{{> name}}`, optionally with a value that becomes its context, so a greeting, a product line or a signature is written once.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.partials.source,
      data: SYNTAX_SAMPLES.partials.data,
      partials: SYNTAX_SAMPLES.partials.partials,
    },
    template: `<andes-template-playground mode="text" initialView="text" [source]="source" [data]="data" [partials]="partials" />`,
  }),
};

export const Whitespace: Story = {
  name: 'Whitespace and comments',
  parameters: about(
    'A block tag alone on its line leaves no blank line behind, a tilde trims the spaces next to a tag, and comments never render.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.whitespace.source,
      data: SYNTAX_SAMPLES.whitespace.data,
    },
    template: `<andes-template-playground mode="text" initialView="text" [source]="source" [data]="data" />`,
  }),
};

export const MissingVariables: Story = {
  name: 'Missing variables',
  parameters: about(
    'Switch the policy to see a missing value written as nothing, kept as its tag, shown as a placeholder or stopping the render with its position, while `??`, `default` and `?.` mark values that may be missing.',
  ),
  render: () => ({
    props: {
      source: SYNTAX_SAMPLES.missing.source,
      data: SYNTAX_SAMPLES.missing.data,
    },
    template: `<andes-template-playground mode="text" initialView="text" initialMissing="placeholder" [source]="source" [data]="data" />`,
  }),
};
