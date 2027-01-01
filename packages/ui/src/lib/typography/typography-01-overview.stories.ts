import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  LONG_TEXT,
  stack,
  withDescription,
  withTypographyKit,
} from '../../testing/typography-story-kit';
import { AndesText } from './text';

/* The first stories: the playground and one screen that uses the four components together. */

const meta: Meta<AndesText> = {
  title: 'General/Typography/Overview',
  component: AndesText,
  tags: ['autodocs'],
  decorators: [withDescription, withTypographyKit],
  parameters: { layout: 'padded' },
  argTypes: {
    type: {
      control: 'select',
      options: [
        undefined,
        'secondary',
        'success',
        'warning',
        'danger',
        'disabled',
      ],
    },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    as: {
      control: 'select',
      options: [
        undefined,
        'span',
        'p',
        'div',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
      ],
    },
    disabled: { control: 'boolean' },
    strong: { control: 'boolean' },
    italic: { control: 'boolean' },
    underline: { control: 'boolean' },
    delete: { control: 'boolean' },
    mark: { control: 'boolean' },
    code: { control: 'boolean' },
    keyboard: { control: 'boolean' },
    ellipsis: { control: 'object' },
    copyable: { control: 'object' },
    editable: { control: 'object' },
    text: { control: 'text' },
    expanded: { control: 'boolean' },
    editing: { control: 'boolean' },
  },
  args: {
    size: 'md',
    disabled: false,
    strong: false,
    italic: false,
    underline: false,
    delete: false,
    mark: false,
    code: false,
    keyboard: false,
  },
  render: (args) => ({
    props: { ...args, elementTag: args.as, struck: args.delete },
    template: `<andes-text [type]="type" [size]="size" [as]="elementTag" [disabled]="disabled" [strong]="strong" [italic]="italic" [underline]="underline" [delete]="struck" [mark]="mark" [code]="code" [keyboard]="keyboard">Net amount due within 30 days</andes-text>`,
  }),
};

export default meta;
type Story = StoryObj<AndesText>;

export const Playground: Story = {
  parameters: about('One line of text driven by the controls panel.'),
};

export const PageHeader: Story = {
  parameters: about(
    'A title, a line of metadata and a summary that can be expanded: the usual head of a record.',
  ),
  render: () => ({
    template: `<div style="${stack}">
      <andes-title [level]="2" editable>Customer: Northwind Logistics</andes-title>
      <andes-paragraph type="secondary">
        Tax id <andes-text code copyable>20512345678</andes-text> - account manager
        <andes-link href="#">Lucia Paredes</andes-link>
      </andes-paragraph>
      <andes-paragraph [ellipsis]="{ rows: 2, expandable: true }">${LONG_TEXT}</andes-paragraph>
    </div>`,
  }),
};
