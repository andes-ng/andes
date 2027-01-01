import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  COLUMNS,
  card,
  DOCUMENT_TEMPLATE,
  documents,
  lines,
  text,
  withDescription,
  withMasonryKit,
} from '../../testing/masonry-story-kit';
import { AndesMasonry } from './masonry';

const meta: Meta<AndesMasonry> = {
  title: 'Layout/Masonry/Overview',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
  argTypes: {
    columns: { control: 'object' },
    minColumnWidth: { control: 'number' },
    gutter: { control: 'object' },
    fresh: { control: 'boolean' },
    sequential: { control: 'boolean' },
  },
  args: {
    columns: { xs: 1, sm: 2, lg: 3 },
    gutter: 16,
    fresh: false,
    sequential: false,
  },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

export const Playground: Story = {
  parameters: about(
    'Data-driven cards drawn with `itemTemplate`, with every layout input available in the controls.',
  ),
  render: (args) => ({
    props: { ...args, items: documents(12), lines },
    template: `
      <andes-masonry [columns]="columns" [minColumnWidth]="minColumnWidth" [gutter]="gutter" [fresh]="fresh" [sequential]="sequential" [items]="items" [itemTemplate]="doc" />
      ${DOCUMENT_TEMPLATE}`,
  }),
};

export const ProjectedItems: Story = {
  name: 'Projected items',
  parameters: about(
    'Write each card as an `andes-masonry-item`, with `itemKey` for a stable identity and `height` as an estimate until it can be measured.',
  ),
  render: () => ({
    template: `
      <andes-masonry ${COLUMNS} aria-label="Orders">
        <andes-masonry-item itemKey="10482" [height]="120">${card('Order 10482', text('Ready to ship.'))}</andes-masonry-item>
        <andes-masonry-item itemKey="10483">${card('Order 10483', text('Waiting for payment.', 'Reminder sent yesterday.', 'Customer asked for a call.'))}</andes-masonry-item>
        <andes-masonry-item itemKey="10484">${card('Order 10484', text('Partially delivered.'))}</andes-masonry-item>
        <andes-masonry-item itemKey="10485">${card('Order 10485', text('Backordered.', 'Two lines pending.'))}</andes-masonry-item>
        <andes-masonry-item itemKey="10486">${card('Order 10486', text('Delivered.'))}</andes-masonry-item>
      </andes-masonry>`,
  }),
};
