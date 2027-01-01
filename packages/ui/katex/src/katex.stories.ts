import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { AndesMarkdown } from '@andes-ng/ui';

import { provideAndesMarkdownKatex } from './index';

const FORMULAS = [
  'The area of a circle is $\\pi r^2$, and a ticket costs $5.',
  '',
  '$$',
  '\\int_0^1 x^2 \\, dx = \\frac{1}{3}',
  '$$',
].join('\n');

const BROKEN = [
  'An unfinished fraction: $\\frac{1}$.',
  '',
  '$$\\frac{1}$$',
].join('\n');

const meta: Meta<AndesMarkdown> = {
  title: 'Data Display/Markdown/Formulas',
  component: AndesMarkdown,
  decorators: [applicationConfig({ providers: [provideAndesMarkdownKatex()] })],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMarkdown>;

export const Typeset: Story = {
  render: () => ({
    props: { doc: FORMULAS },
    template: `<andes-markdown [source]="doc" />`,
  }),
};

export const Invalid: Story = {
  name: 'Invalid formula',
  render: () => ({
    props: { doc: BROKEN },
    template: `<andes-markdown [source]="doc" />`,
  }),
};
