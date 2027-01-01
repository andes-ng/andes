import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  AndesTemplatePlayground,
  SECURITY_DATA,
  SECURITY_SOURCE,
  withDescription,
  withTemplateKit,
} from '../../testing/template-story-kit';

const meta: Meta<AndesTemplatePlayground> = {
  title: 'Guides/Templates/Security',
  tags: ['autodocs'],
  decorators: [withDescription, withTemplateKit],
  parameters: {
    docs: {
      description: {
        component:
          'Values are escaped for where they land (text, attributes, links, images, styles), links with an unsafe scheme are replaced, values in scripts and event handlers are left out, paths cannot reach an object prototype, and limits stop runaway loops and output.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<AndesTemplatePlayground>;

export const Escaping: Story = {
  name: 'Contextual escaping',
  parameters: about(
    'Pick a hostile value and see what each context writes: escaped text, an escaped attribute, a blocked link or image, a refused style or event handler, and the plain-text output.',
  ),
  render: () => ({
    props: {},
    template: `<andes-template-escaping-table />`,
  }),
};

export const UnsafeData: Story = {
  name: 'Hostile data in a template',
  parameters: about(
    'Customer data full of markup, a script link and a style that tries to cover the page renders inert, and the Issues view lists what was replaced.',
  ),
  render: () => ({
    props: { source: SECURITY_SOURCE, data: SECURITY_DATA },
    template: `<andes-template-playground initialView="source" [source]="source" [data]="data" />`,
  }),
};
