import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  COLUMNS,
  DOCUMENT_TEMPLATE,
  documents,
  lines,
  withDescription,
  withMasonryKit,
} from '../../testing/masonry-story-kit';
import { AndesMasonry } from './masonry';

const meta: Meta<AndesMasonry> = {
  title: 'Layout/Masonry/Columns and gutter',
  component: AndesMasonry,
  tags: ['autodocs'],
  decorators: [withDescription, withMasonryKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesMasonry>;

const example = (attributes: string) => () => ({
  props: { items: documents(9), lines },
  template: `
    <andes-masonry ${attributes} [items]="items" [itemTemplate]="doc" />
    ${DOCUMENT_TEMPLATE}`,
});

export const ResponsiveColumns: Story = {
  name: 'Columns by viewport',
  parameters: about(
    'A map in `columns` gives 1 column from 0px, 2 from 576px, 3 from 992px and 4 from 1200px of viewport width.',
  ),
  render: example('[columns]="{ xs: 1, sm: 2, lg: 3, xl: 4 }"'),
};

export const ColumnsByContainer: Story = {
  name: 'Columns by container width',
  parameters: about(
    'With `minColumnWidth` the masonry fits as many columns as its own width allows, so a side panel and a full page need no breakpoints.',
  ),
  render: () => ({
    props: { items: documents(6), lines },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--andes-space-5);">
        <div style="flex: 0 1 16rem; min-width: 0;">
          <andes-masonry [minColumnWidth]="220" [items]="items" [itemTemplate]="doc" />
        </div>
        <div style="flex: 1 1 24rem; min-width: 0;">
          <andes-masonry [minColumnWidth]="220" [items]="items" [itemTemplate]="doc" />
        </div>
      </div>
      ${DOCUMENT_TEMPLATE}`,
  }),
};

export const GutterPerAxis: Story = {
  name: 'Horizontal and vertical gutter',
  parameters: about(
    'A pair in `gutter` sets the space between columns and the space between cards separately.',
  ),
  render: example(`${COLUMNS} [gutter]="[32, 8]"`),
};

export const ResponsiveGutter: Story = {
  name: 'Gutter by viewport',
  parameters: about(
    'A map in `gutter` tightens the space on small screens and opens it on wide ones.',
  ),
  render: example(`${COLUMNS} [gutter]="{ xs: 8, lg: 24 }"`),
};
