import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  row,
  withDescription,
  withResultKit,
} from '../../testing/result-story-kit';
import { AndesResult } from './result';

const meta: Meta<AndesResult> = {
  title: 'Feedback/Result/Customisation',
  component: AndesResult,
  tags: ['autodocs'],
  decorators: [withDescription, withResultKit],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesResult>;

export const PartStyles: Story = {
  name: 'Styles by part',
  parameters: about(
    'The `styles` input reaches each part (`root`, `icon`, `title`, `subtitle`, `extra`, `body`).',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Styled parts" subTitle="The root has a surface of its own." [styles]="{ root: { background: 'var(--andes-color-muted)' }, title: { fontSize: 'var(--andes-font-size-xl)' } }" />`,
    ),
  }),
};

export const PartClasses: Story = {
  name: 'Classes by part',
  parameters: about(
    'The `classNames` input adds your own classes to each part, on top of the ones it has.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="info" title="Your own classes" subTitle="Inspect the parts to see them." [classNames]="{ root: 'billing-result', title: 'billing-result-title' }" />`,
    ),
  }),
};

export const ByState: Story = {
  name: 'Styles from the state',
  parameters: about(
    'Both inputs also take a function of the status and the compact flag.',
  ),
  render: () => ({
    props: {
      byStatus: ({ props }: { props: { status: string } }) => ({
        title: {
          color:
            props.status === 'error'
              ? 'var(--andes-color-danger-text)'
              : 'var(--andes-color-foreground)',
        },
      }),
    },
    template: row(
      `<andes-result status="error" title="Payment declined" [styles]="byStatus" />`,
      `<andes-result status="success" title="Payment accepted" [styles]="byStatus" />`,
    ),
  }),
};

export const Accent: Story = {
  name: 'Accent color',
  parameters: about(
    'The `--andes-result-accent` property recolors the mark and the illustrations.',
  ),
  render: () => ({
    template: row(
      `<andes-result status="success" title="Brand accent" [styles]="{ root: { '--andes-result-accent': 'var(--andes-color-primary)' } }" />`,
    ),
  }),
};
