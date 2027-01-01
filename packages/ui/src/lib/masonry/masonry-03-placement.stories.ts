import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  COLUMNS,
  card,
  DOCUMENT_TEMPLATE,
  documents,
  lines,
  text,
  TOOLBAR,
  withDescription,
  withMasonryKit,
} from '../../testing/masonry-story-kit';
import { AndesMasonry, type AndesMasonryLayoutItem } from './masonry';

const meta: Meta<AndesMasonry> = {
  title: 'Layout/Masonry/Placement and order',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

export const Sequential: Story = {
  name: 'Left to right order',
  parameters: about(
    'With `sequential` the cards are dealt left to right, so the order on screen is the order the keyboard follows.',
  ),
  render: () => ({
    props: { items: documents(9), lines },
    template: `
      <andes-masonry ${COLUMNS} sequential [items]="items" [itemTemplate]="doc" />
      ${DOCUMENT_TEMPLATE}`,
  }),
};

export const PinnedColumns: Story = {
  name: 'Pinned columns',
  parameters: about(
    'The `column` input pins a card to a column, counted from 0, and the pinned card still counts towards that column’s height.',
  ),
  render: () => ({
    template: `
      <andes-masonry ${COLUMNS}>
        <andes-masonry-item [column]="0">${card('Pinned to column 1', text('Stays on the left.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10482', text('Ready to ship.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10483', text('Waiting for payment.', 'Reminder sent yesterday.'))}</andes-masonry-item>
        <andes-masonry-item [column]="2">${card('Pinned to column 3', text('Stays on the right.'))}</andes-masonry-item>
        <andes-masonry-item>${card('Order 10484', text('Partially delivered.'))}</andes-masonry-item>
      </andes-masonry>`,
  }),
};

export const StableAndFresh: Story = {
  name: 'Stable and fresh placement',
  parameters: about(
    'A card keeps its column when others grow or arrive, unless `fresh` is on and every change packs the cards again.',
  ),
  render: () => ({
    props: {
      items: signal(documents(6)),
      big: signal(false),
      fresh: signal(false),
      lines,
      more: documents,
    },
    template: `
      <div style="${TOOLBAR}">
        <andes-button size="sm" variant="outline" (click)="items.update(list => list.concat(more(3, list.length)))">Append 3 cards</andes-button>
        <andes-button size="sm" variant="outline" (click)="big.set(!big())">{{ big() ? 'Shrink' : 'Grow' }} the first card</andes-button>
        <andes-switch [(checked)]="fresh">Pack again on every change</andes-switch>
      </div>
      <andes-masonry ${COLUMNS} [fresh]="fresh()" [items]="items()" [itemTemplate]="tpl" />
      <ng-template #tpl let-item>
        ${card(
          '{{ item.data.title }}',
          `@for (n of lines(item.key === 1 && big() ? 9 : item.data.lines); track n) {
            <div><andes-text type="secondary">Line {{ n }} of document {{ item.key }}.</andes-text></div>
          }`,
        )}
      </ng-template>`,
  }),
};

export const ReportedLayout: Story = {
  name: 'Reported columns',
  parameters: about(
    'The `layoutChanged` output reports the column of every data-driven card, ready to save and feed back through `column`.',
  ),
  render: () => {
    const report = signal('');
    return {
      props: {
        items: documents(6),
        lines,
        report,
        save: (layout: AndesMasonryLayoutItem[]) =>
          report.set(layout.map((i) => `${i.key}:${i.column + 1}`).join('  ')),
      },
      template: `
        <div style="padding-block-end: var(--andes-space-4);"><andes-text>Card and column: {{ report() }}</andes-text></div>
        <andes-masonry ${COLUMNS} [items]="items" [itemTemplate]="doc" (layoutChanged)="save($event)" />
        ${DOCUMENT_TEMPLATE}`,
    };
  },
};
