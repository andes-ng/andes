import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  column,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Text',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const Alignment: Story = {
  name: 'Alignment',
  parameters: about(
    'Projected content is the label, placed at the start, the center or the end of a horizontal line.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider align="start">Start</andes-divider><andes-divider>Center</andes-divider><andes-divider align="end">End</andes-divider></div>`,
  }),
};

export const OrientationMargin: Story = {
  name: 'Orientation margin',
  parameters: about(
    'orientationMargin sets how long the short side of the line is with align start or end: a number of pixels or any CSS length.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider align="start">Default, 5%</andes-divider><andes-divider align="start" [orientationMargin]="0">0</andes-divider><andes-divider align="start" [orientationMargin]="48">48 pixels</andes-divider><andes-divider align="start" orientationMargin="20%">20%</andes-divider><andes-divider align="end" orientationMargin="4rem">4rem from the end</andes-divider></div>`,
  }),
};

export const Weight: Story = {
  name: 'Title and plain text',
  parameters: about(
    'The label reads as a title by default; plain gives it regular weight and the muted colour.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider>Account details</andes-divider><andes-divider plain>or continue with</andes-divider><andes-divider plain align="start">Older messages</andes-divider></div>`,
  }),
};

export const RichLabel: Story = {
  name: 'Components as label',
  parameters: about(
    'The label can hold other components, such as a tag or a button.',
  ),
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider><andes-tag color="primary">New</andes-tag></andes-divider><andes-divider align="end"><andes-button variant="link" size="sm">Show all</andes-button></andes-divider></div>`,
  }),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: {
    ...about('start and end follow the reading direction of the document.'),
    dir: 'rtl',
  },
  render: () => ({
    props: { column },
    template: `<div [style]="column"><andes-divider align="start">البداية</andes-divider><andes-divider align="end">النهاية</andes-divider></div>`,
  }),
};
