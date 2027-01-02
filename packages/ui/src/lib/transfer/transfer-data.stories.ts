import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesEmptyProvider } from '../empty';
import { AndesTransfer, type AndesTransferItem } from './transfer';
import { permissions, warehouses, products } from './testing/story-fixtures';

const meta: Meta<AndesTransfer> = {
  title: 'Data Entry/Transfer/Data',
  component: AndesTransfer,
};

export default meta;

type Story = StoryObj<AndesTransfer>;

export const Search: Story = {
  render: () => ({
    props: {
      permissionItems: permissions,
      chosen: signal<readonly string[]>(['stock.read']),
      chosenByGroup: signal<readonly string[]>([]),
      byGroup: (query: string, item: AndesTransferItem) =>
        (item.description ?? '').toLowerCase().startsWith(query.toLowerCase()),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Role permissions" showSearch searchPlaceholder="Search permissions" [dataSource]="permissionItems" [(targetKeys)]="chosen" />
        <andes-transfer aria-label="Role permissions, search by group" showSearch searchPlaceholder="Type a group" [dataSource]="permissionItems" [(targetKeys)]="chosenByGroup" [filterOption]="byGroup" />
      </div>
    `,
  }),
};

/** Long lists are paged per list; "select all" still covers every page. */
export const Pagination: Story = {
  render: () => ({
    props: {
      productItems: products,
      chosen: signal<readonly string[]>(['sku-3', 'sku-4']),
    },
    template: `<andes-transfer aria-label="Products" showSearch [pagination]="{ pageSize: 8 }" [titles]="['Catalog', 'Promotion']" [dataSource]="productItems" [(targetKeys)]="chosen" />`,
  }),
};

export const EmptyState: Story = {
  render: () => ({
    moduleMetadata: { imports: [AndesEmptyProvider] },
    props: {
      warehouseItems: warehouses,
      none: [] as AndesTransferItem[],
      chosen: signal<readonly string[]>([]),
      chosenNone: signal<readonly string[]>([]),
      chosenData: signal<readonly string[]>([]),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Default empty state" [dataSource]="none" [(targetKeys)]="chosenNone" />
        <div [andesEmptyProvider]="{ description: 'Data Not Found' }">
          <andes-transfer aria-label="Data Not Found, from a provider" [dataSource]="none" [(targetKeys)]="chosenData" />
        </div>
        <andes-transfer aria-label="Own empty text and no-match text" showSearch emptyText="No warehouse assigned yet" noMatchText="No warehouse matches" [dataSource]="warehouseItems" [(targetKeys)]="chosen" />
      </div>
    `,
  }),
};

/**
 * `loading` is for data that is still on its way: both lists show a spinner and nothing can be
 * selected or moved until it arrives. The second transfer has the search box already in place.
 */
export const Loading: Story = {
  render: () => ({
    props: {
      none: signal<readonly string[]>([]),
      other: signal<readonly string[]>([]),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Warehouses, loading" loading [(targetKeys)]="none" />
        <andes-transfer aria-label="Warehouses, loading with search" loading showSearch [(targetKeys)]="other" />
      </div>
    `,
  }),
};
