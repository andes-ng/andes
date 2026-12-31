import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHourglass } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCard, AndesCardContent } from '../card';
import { AndesCheckbox } from '../checkbox';
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Overview',
  component: AndesSpin,
  tags: ['autodocs'],
  decorators: [
    withDescription,
    moduleMetadata({
      imports: [
        AndesButton,
        AndesCard,
        AndesCardContent,
        AndesCheckbox,
        NgIcon,
      ],
      providers: [provideIcons({ lucideHourglass })],
    }),
  ],
  parameters: { layout: 'padded' },
  argTypes: {
    spinning: { control: 'boolean' },
    delay: { control: 'number' },
    minDuration: { control: 'number' },
    tip: { control: 'text' },
    variant: { control: 'select', options: ['ring', 'dots', 'bars'] },
    size: { control: 'text' },
    percent: { control: 'text' },
    inline: { control: 'boolean' },
    fullscreen: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<AndesSpin>;

const report = `
  <andes-card>
    <andes-card-content>
      <p style="margin: 0 0 0.75rem;">Revenue grew 12% compared with the previous quarter.</p>
      <andes-button variant="outline" size="sm">Download</andes-button>
    </andes-card-content>
  </andes-card>`;

export const Playground: Story = {
  args: {
    spinning: true,
    delay: 0,
    minDuration: 0,
    variant: 'ring',
    size: 'md',
    inline: false,
  },
  render: (args) => ({
    props: { ...args, column },
    template: `
      <div [style]="column">
        <andes-spin [spinning]="spinning" [delay]="delay" [minDuration]="minDuration" [tip]="tip" [variant]="variant" [size]="size" [percent]="percent" [inline]="inline">
          ${report}
        </andes-spin>
      </div>`,
  }),
};

export const Toggle: Story = {
  parameters: about(
    'The content is dimmed and cannot be clicked while spinning, the host reports aria-busy, and the veil fades in and out.',
  ),
  render: () => ({
    props: { column, spinning: signal(true) },
    template: `
      <div [style]="column">
        <div style="display: grid; gap: 0.75rem; justify-items: start;">
          <andes-checkbox [checked]="spinning()" (checkedChange)="spinning.set($event)">Loading</andes-checkbox>
          <andes-spin [spinning]="spinning()" tip="Loading report">${report}</andes-spin>
        </div>
      </div>`,
  }),
};

export const Indicators: Story = {
  parameters: about(
    'The ring, the dots and the bars, over the same content. A percent turns the ring into a determinate fill.',
  ),
  render: () => ({
    template: `
      <div style="display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));">
        <andes-spin variant="ring" tip="Ring">${report}</andes-spin>
        <andes-spin variant="dots" tip="Dots">${report}</andes-spin>
        <andes-spin variant="bars" tip="Bars">${report}</andes-spin>
        <andes-spin size="lg" [percent]="64" tip="Uploading">${report}</andes-spin>
      </div>`,
  }),
};

export const CustomIndicator: Story = {
  name: 'Custom indicator',
  parameters: about(
    'An ng-template passed as indicator replaces the spinner. It is decorative: the tip, or the label, still names the status.',
  ),
  render: () => ({
    props: { column },
    template: `
      <div [style]="column">
        <ng-template #hourglass><ng-icon name="lucideHourglass" size="2rem" /></ng-template>
        <andes-spin [indicator]="hourglass" tip="Waiting for approval">${report}</andes-spin>
      </div>`,
  }),
};

export const Inline: Story = {
  parameters: about(
    'By default the host fills the line, so the indicator of a narrow block sits away from it. With inline the host shrinks to its content and the indicator centres on it.',
  ),
  render: () => ({
    props: { column },
    template: `
      <div [style]="column">
        <div style="display: grid; gap: 1.5rem;">
          <andes-spin size="sm" label="Publishing">
            <andes-button variant="outline">Publish report</andes-button>
          </andes-spin>
          <andes-spin inline size="sm" label="Publishing">
            <andes-button variant="outline">Publish report</andes-button>
          </andes-spin>
        </div>
      </div>`,
  }),
};
