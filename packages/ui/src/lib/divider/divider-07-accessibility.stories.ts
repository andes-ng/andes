import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Accessibility',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Announced: Story = {
  name: 'Announced separator',
  parameters: about(
    'By default the line is a separator with its orientation, and the label beside it is read as text.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">Profile</p><andes-divider>Security</andes-divider><p style="margin: 0;">Password and sessions</p></div>`,
  }),
};

export const Named: Story = {
  name: 'Accessible name',
  parameters: about('aria-label names a separator that has no visible label.'),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">Messages you have read</p><andes-divider aria-label="New messages below" style="--andes-divider-color: var(--andes-color-primary);" /><p style="margin: 0;">Messages you have not read</p></div>`,
  }),
};

export const Decorative: Story = {
  name: 'Decorative',
  parameters: about(
    'decorative removes the separator role, so assistive technology skips a line that is only visual.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">Visible rhythm only</p><andes-divider decorative /><p style="margin: 0;">Not announced as a separator</p></div>`,
  }),
};
