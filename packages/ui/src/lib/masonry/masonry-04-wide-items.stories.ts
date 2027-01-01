import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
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
  title: 'Layout/Masonry/Wide items',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

export const Featured: Story = {
  name: 'A featured card',
  parameters: about(
    'The `span` input makes a projected card cover several columns, never more than the masonry has.',
  ),
  render: () => ({
    template: `
      <andes-masonry [columns]="{ xs: 1, sm: 3 }">
        <andes-masonry-item [span]="2">${card('Month closing', text('Twelve documents are waiting for approval.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10482', text('Ready to ship.', 'Two parcels.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10483', text('Waiting for payment.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10484', text('Partially delivered.', 'One line pending.', 'Supplier informed.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10485', text('Backordered.'))}</andes-masonry-item>
      </andes-masonry>`,
  }),
};

export const WideData: Story = {
  name: 'Wide data-driven cards',
  parameters: about(
    'A data-driven entry takes `span` in its configuration, and the cards after it fill the shortest room left.',
  ),
  render: () => ({
    props: {
      items: documents(9).map((item) =>
        item.key % 4 === 2 ? { ...item, span: 2 } : item,
      ),
      lines,
    },
    template: `
      <andes-masonry [columns]="{ xs: 1, sm: 2, md: 4 }" [items]="items" [itemTemplate]="doc" />
      ${DOCUMENT_TEMPLATE}`,
  }),
};
