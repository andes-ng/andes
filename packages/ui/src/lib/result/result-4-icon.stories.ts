import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Icon',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const CustomIcon: Story = {
  name: 'Custom icon',
  parameters: about(
    'The `icon` template replaces the mark or the illustration and receives the status.',
  ),
  render: () => ({
    template: `<ng-template #rocket><ng-icon name="lucideRocket" aria-hidden="true" style="color: var(--andes-color-primary); --ng-icon__stroke-width: 1.5;" /></ng-template>${row('<andes-result status="success" title="Welcome aboard" subTitle="Your workspace is ready." [icon]="rocket"><span slot="extra"><andes-button size="sm">Get started</andes-button></span></andes-result>')}`,
  }),
};

export const NoIcon: Story = {
  name: 'Without icon',
  parameters: about(
    'Setting `[icon]="false"` draws no visual, for a tight space or a page that already has its own.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="info" title="Nothing else to do" subTitle="The report was sent to finance@example.com." [icon]="false" />`,
    ),
  }),
};

export const IconSize: Story = {
  name: 'Icon size',
  parameters: about(
    'The `--andes-result-icon-size` property sizes the mark and its glyph together.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Smaller" [styles]="{ root: { '--andes-result-icon-size': '3rem' } }" />`,
      `<andes-result status="success" title="Larger" [styles]="{ root: { '--andes-result-icon-size': '6rem' } }" />`,
    ),
  }),
};
