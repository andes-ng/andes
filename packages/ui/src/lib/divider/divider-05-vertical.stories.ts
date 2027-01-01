import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  row,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Vertical',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const InlineText: Story = {
  name: 'Between inline text',
  parameters: about(
    'A vertical divider sits in a line of text and takes its height from the text.',
  ),
  render: () => ({
    props: { column, row },
    template: `<div [style]="column"><p style="margin: 0;">Overview<andes-divider orientation="vertical" />Activity<andes-divider orientation="vertical" />Settings</p></div>`,
  }),
};

export const VerticalStyles: Story = {
  name: 'Line styles',
  parameters: about('Solid, dashed, dotted and a heavier, coloured rule.'),
  render: () => ({
    props: { column, row },
    template: `<div [style]="column"><p style="margin: 0;">Solid<andes-divider orientation="vertical" />Dashed<andes-divider orientation="vertical" dashed />Dotted<andes-divider orientation="vertical" dotted />Heavy<andes-divider orientation="vertical" style="--andes-divider-thickness: 3px; --andes-divider-color: var(--andes-color-primary);" />End</p></div>`,
  }),
};

export const VerticalSpacing: Story = {
  name: 'Spacing',
  parameters: about(
    'For a vertical divider size is the space on each side: sm 4px, md 8px, lg 12px, or a custom length.',
  ),
  render: () => ({
    props: { column, row },
    template: `<div [style]="column"><p style="margin: 0;">sm<andes-divider orientation="vertical" size="sm" />md<andes-divider orientation="vertical" />lg<andes-divider orientation="vertical" size="lg" />custom<andes-divider orientation="vertical" [size]="32" />end</p></div>`,
  }),
};

export const BetweenActions: Story = {
  name: 'Between actions',
  parameters: about(
    'In a row of buttons the lines only add rhythm, so they are decorative.',
  ),
  render: () => ({
    props: { column, row },
    template: `<div [style]="column"><div [style]="row"><andes-button variant="ghost" size="sm">Edit</andes-button><andes-divider orientation="vertical" decorative /><andes-button variant="ghost" size="sm">Duplicate</andes-button><andes-divider orientation="vertical" decorative /><andes-button variant="ghost" size="sm">Archive</andes-button></div></div>`,
  }),
};

export const Taller: Story = {
  name: 'Taller rule',
  parameters: about(
    'The rule is as tall as the text; a block size on the element makes it span a taller row.',
  ),
  render: () => ({
    props: { column, row },
    template: `<div [style]="column"><div [style]="row"><div><strong>128</strong><br />Open</div><andes-divider orientation="vertical" size="lg" style="block-size: 2.75rem;" /><div><strong>42</strong><br />In review</div><andes-divider orientation="vertical" size="lg" style="block-size: 2.75rem;" /><div><strong>960</strong><br />Closed</div></div></div>`,
  }),
};
