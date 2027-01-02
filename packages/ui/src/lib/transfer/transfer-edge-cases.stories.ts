import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesTransfer, type AndesTransferItem } from './transfer';
import { permissions, warehouses } from './testing/story-fixtures';

const meta: Meta<AndesTransfer> = {
  title: 'Data Entry/Transfer/Edge Cases',
  component: AndesTransfer,
};

export default meta;

type Story = StoryObj<AndesTransfer>;

const wordy: AndesTransferItem[] = [
  {
    key: 'long',
    title:
      'Approve purchase orders above the regional budget threshold for every warehouse and cost centre of the company',
    description:
      'Purchasing, finance and internal audit share this permission during the quarterly close',
  },
  {
    key: 'unbroken',
    title: 'reports.consolidated-financial-statements.export.all-subsidiaries',
  },
  { key: 'short', title: 'x' },
];

const thousands: AndesTransferItem[] = Array.from({ length: 2000 }, (_, i) => ({
  key: `row-${i + 1}`,
  title: `Record ${i + 1}`,
}));

const longTitles: readonly [string, string] = [
  'Permissions available to this organisation',
  'Permissions granted to the selected role',
];

/** Long and unbroken texts wrap inside their list; a long title is cut with an ellipsis and kept whole in its tooltip. */
export const LongTexts: Story = {
  render: () => ({
    props: { wordy, longTitles, chosen: signal<readonly string[]>([]) },
    template: `<andes-transfer aria-label="Long texts" [titles]="longTitles" [operations]="['Grant to this role', 'Take away from this role']" [dataSource]="wordy" [(targetKeys)]="chosen" />`,
  }),
};

/** Two thousand items, searched and paged. */
export const ManyItems: Story = {
  render: () => ({
    props: { thousands, chosen: signal<readonly string[]>(['row-1']) },
    template: `<andes-transfer aria-label="Records" showSearch [pagination]="{ pageSize: 20 }" [dataSource]="thousands" [(targetKeys)]="chosen" />`,
  }),
};

/** No items at all, and everything already assigned with a one-way target. */
export const NoData: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      none: signal<readonly string[]>([]),
      all: signal<readonly string[]>(warehouses.map((item) => item.key)),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Nothing to pick" showSearch [(targetKeys)]="none" />
        <andes-transfer aria-label="Everything assigned" oneWay [dataSource]="warehouseItems" [(targetKeys)]="all" />
      </div>
    `,
  }),
};

/**
 * Where the two lists do not fit side by side they stack, and the move buttons turn into a row
 * between them that points up and down.
 */
export const NarrowScreen: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      icons: signal<readonly string[]>(['lim']),
      labels: signal<readonly string[]>(['lim']),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 20rem;">
        <andes-transfer aria-label="Warehouses, narrow" [dataSource]="warehouseItems" [(targetKeys)]="icons" />
        <andes-transfer aria-label="Warehouses, narrow with labels" showSearch [operations]="['Assign', 'Unassign']" [dataSource]="warehouseItems" [(targetKeys)]="labels" />
      </div>
    `,
  }),
};

/** In a right-to-left document the lists swap sides and the arrows point the other way. */
export const RightToLeft: Story = {
  parameters: { dir: 'rtl' },
  render: () => ({
    props: {
      warehouseItems: warehouses,
      chosen: signal<readonly string[]>(['lim']),
    },
    template: `<andes-transfer aria-label="Warehouses, right to left" showSearch [pagination]="{ pageSize: 3 }" [dataSource]="warehouseItems" [(targetKeys)]="chosen" />`,
  }),
};

/** The dark theme, with a selection, a disabled item and both validation states. */
export const DarkTheme: Story = {
  globals: { theme: 'dark' },
  render: () => ({
    props: {
      permissionItems: permissions,
      chosen: signal<readonly string[]>(['users.manage']),
      picked: signal<readonly string[]>(['invoices.read']),
      other: signal<readonly string[]>([]),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Role permissions" showSearch [dataSource]="permissionItems" [(targetKeys)]="chosen" [(selectedKeys)]="picked" />
        <andes-transfer aria-label="Role permissions, error" status="error" [dataSource]="permissionItems" [(targetKeys)]="other" />
      </div>
    `,
  }),
};
