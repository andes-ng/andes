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
import { AndesMasonry } from './masonry';

const meta: Meta<AndesMasonry> = {
  title: 'Layout/Masonry/Changing content',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

export const ExpandingCards: Story = {
  name: 'Cards that change height',
  parameters: about(
    'When a card grows, the ones under it slide down in their own column.',
  ),
  render: () => ({
    props: { open: signal<number[]>([]) },
    template: `
      <andes-masonry ${COLUMNS}>
        @for (n of [1, 2, 3, 4, 5, 6]; track n) {
          <andes-masonry-item>
            ${card(
              'Ticket {{ n }}',
              `<andes-button size="sm" variant="outline" (click)="open.set(open().includes(n) ? open().filter(x => x !== n) : open().concat(n))">{{ open().includes(n) ? 'Hide' : 'Show' }} details</andes-button>
              @if (open().includes(n)) {
                ${text('Opened by the purchasing team.', 'Waiting for a reply from the supplier.')}
              }`,
            )}
          </andes-masonry-item>
        }
      </andes-masonry>`,
  }),
};

export const LoadMore: Story = {
  name: 'Load more and remove',
  parameters: about(
    'Cards appended to `items` go to the shortest column, and removing one leaves the rest where they were.',
  ),
  render: () => ({
    props: { items: signal(documents(6)), lines, more: documents },
    template: `
      <div style="${TOOLBAR}">
        <andes-button size="sm" variant="outline" (click)="items.update(list => list.concat(more(3, list.length)))">Load 3 more</andes-button>
        <andes-button size="sm" variant="outline" (click)="items.update(list => list.slice(1))">Remove the first</andes-button>
      </div>
      <andes-masonry ${COLUMNS} [items]="items()" [itemTemplate]="doc" />
      ${DOCUMENT_TEMPLATE}`,
  }),
};

const picture = (width: number, height: number, hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="hsl(${hue} 45% 55%)"/></svg>`,
  )}`;

export const Images: Story = {
  parameters: about(
    'Pictures of different proportions are placed again as each one loads.',
  ),
  render: () => ({
    props: {
      items: [180, 320, 240, 400, 200, 300, 260, 220].map((height, i) => ({
        key: i + 1,
        data: { src: picture(320, height, i * 45) },
      })),
    },
    template: `
      <andes-masonry [columns]="{ xs: 2, md: 4 }" [gutter]="8" [items]="items" [itemTemplate]="tpl" />
      <ng-template #tpl let-item>
        <andes-image [src]="item.data.src" [alt]="'Sample picture ' + item.key" width="100%" [preview]="false" />
      </ng-template>`,
  }),
};
