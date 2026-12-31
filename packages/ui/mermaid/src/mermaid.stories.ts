import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { AndesMarkdown } from '@andes-ng/ui';

import { provideAndesMarkdownMermaid } from './index';

const DIAGRAM = [
  '```mermaid',
  'graph LR',
  '  draft --> review',
  '  review --> published',
  '```',
].join('\n');

const BROKEN = ['```mermaid', 'graph LR', '  draft -->', '```'].join('\n');

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Diagrams',
  component: AndesMarkdown,
  decorators: [
    applicationConfig({ providers: [provideAndesMarkdownMermaid()] }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Drawn: Story = {
  render: () => ({
    props: { doc: DIAGRAM },
    template: `<andes-markdown [source]="doc" />`,
  }),
};

export const Invalid: Story = {
  name: 'Invalid diagram',
  render: () => ({
    props: { doc: BROKEN },
    template: `<andes-markdown [source]="doc" />`,
  }),
};
