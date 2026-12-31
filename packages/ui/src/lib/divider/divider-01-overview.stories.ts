import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Overview',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: ['solid', 'dashed', 'dotted'] },
    dashed: { control: 'boolean' },
    dotted: { control: 'boolean' },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    orientationMargin: { control: 'text' },
    plain: { control: 'boolean' },
    size: { control: 'text' },
    decorative: { control: 'boolean' },
  },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Playground: Story = {
  parameters: about(
    'Every input of the divider, ready to change from the controls.',
  ),
  args: {
    orientation: 'horizontal',
    variant: 'solid',
    dashed: false,
    dotted: false,
    align: 'center',
    plain: false,
    size: 'md',
    decorative: false,
  },
  render: (args) => ({
    props: { ...args, column },
    template: `<div [style]="column"><p style="margin: 0;">Invoices are issued on the first business day of each month.</p><andes-divider [orientation]="orientation" [variant]="variant" [dashed]="dashed" [dotted]="dotted" [align]="align" [orientationMargin]="orientationMargin" [plain]="plain" [size]="size" [decorative]="decorative">Billing</andes-divider><p style="margin: 0;">Payments received after the due date accrue late fees.</p></div>`,
  }),
};

export const BetweenSections: Story = {
  name: 'Between sections',
  parameters: about(
    'A plain line separates one group of content from the next.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">Order summary</p><andes-divider /><p style="margin: 0;">Shipping details</p><andes-divider /><p style="margin: 0;">Payment method</p></div>`,
  }),
};

export const SeparatorName: Story = {
  name: 'Separator selector',
  parameters: about(
    'andes-separator is the same component under its other common name.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><p style="margin: 0;">Above</p><andes-separator /><p style="margin: 0;">Below</p></div>`,
  }),
};
