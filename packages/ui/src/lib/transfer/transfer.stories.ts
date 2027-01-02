import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesTransfer } from './transfer';
import { caption, permissions, warehouses } from './testing/story-fixtures';

const meta: Meta<AndesTransfer> = {
  title: 'Data Entry/Transfer/Basics',
  component: AndesTransfer,
  tags: ['autodocs'],
  argTypes: {
    showSearch: { control: 'boolean' },
    oneWay: { control: 'boolean' },
    showSelectAll: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    status: { control: 'select', options: [undefined, 'error', 'warning'] },
  },
  args: {
    showSearch: false,
    oneWay: false,
    showSelectAll: true,
    disabled: false,
    loading: false,
    status: undefined,
  },
  render: (args) => ({
    props: {
      ...args,
      permissionItems: permissions,
      chosenPermissions: signal<readonly string[]>(['invoices.read']),
    },
    template: `<andes-transfer aria-label="Role permissions" [dataSource]="permissionItems" [(targetKeys)]="chosenPermissions" [showSearch]="showSearch" [oneWay]="oneWay" [showSelectAll]="showSelectAll" [disabled]="disabled" [loading]="loading" [status]="status" />`,
  }),
};

export default meta;

type Story = StoryObj<AndesTransfer>;

export const Default: Story = {};

/** Target items are removed with their x button; they can't be selected. */
export const OneWay: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      chosen: signal<readonly string[]>(['lim', 'cus']),
    },
    template: `<andes-transfer aria-label="Warehouses" oneWay [titles]="['Warehouses', 'Assigned']" [dataSource]="warehouseItems" [(targetKeys)]="chosen" />`,
  }),
};

export const Customization: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      chosenLabels: signal<readonly string[]>([]),
      chosenSized: signal<readonly string[]>(['ari']),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Warehouses, custom operations" [operations]="['Assign', 'Unassign']" [titles]="['Warehouses', 'Assigned']" [dataSource]="warehouseItems" [(targetKeys)]="chosenLabels" />
        <andes-transfer aria-label="Warehouses, sized" style="--andes-transfer-list-width: min(20rem, 80vw); --andes-transfer-list-height: 14rem;" [dataSource]="warehouseItems" [(targetKeys)]="chosenSized" />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    props: {
      permissionItems: permissions,
      warehouseItems: warehouses,
      withDisabledItem: signal<readonly string[]>(['users.manage']),
      locked: signal<readonly string[]>(['invoices.read', 'stock.read']),
      none: signal<readonly string[]>([]),
      some: signal<readonly string[]>(['lim']),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <span style="${caption}">"Manage users" is disabled: it can't be selected or moved.</span>
          <andes-transfer aria-label="Role permissions, disabled item" [dataSource]="permissionItems" [(targetKeys)]="withDisabledItem" />
        </div>
        <andes-transfer aria-label="Role permissions, disabled" disabled [dataSource]="permissionItems" [(targetKeys)]="locked" />
        <andes-transfer aria-label="Warehouses, error" status="error" [dataSource]="warehouseItems" [(targetKeys)]="none" />
        <andes-transfer aria-label="Warehouses, warning" status="warning" [dataSource]="warehouseItems" [(targetKeys)]="some" />
      </div>
    `,
  }),
};

/**
 * Every word the transfer writes on its own can be replaced, so a screen in another language
 * has none left over: the titles, the search placeholder, the counter units, the names of the
 * select-all boxes, move buttons and page buttons, and the announcement after a move.
 */
export const OtherLanguage: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      chosen: signal<readonly string[]>(['lim']),
      announce: (info: { count: number; title: string }) =>
        `${info.count} movidos a ${info.title}`,
    },
    template: `<andes-transfer aria-label="Almacenes" showSearch [titles]="['Disponibles', 'Asignados']" searchPlaceholder="Buscar" clearSearchLabel="Limpiar búsqueda" itemUnit="almacén" itemsUnit="almacenes" noMatchText="Sin resultados" emptyText="Sin almacenes" selectAllLabel="Seleccionar todo en" moveToLabel="Mover a" removeLabel="Quitar" previousPageLabel="Página anterior" nextPageLabel="Página siguiente" loadingLabel="Cargando" [announce]="announce" [dataSource]="warehouseItems" [(targetKeys)]="chosen" />`,
  }),
};
