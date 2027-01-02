import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesTransfer } from './transfer';
import { caption, text, warehouses, products } from './testing/story-fixtures';

const meta: Meta<AndesTransfer> = {
  title: 'Data Entry/Transfer/Interaction',
  component: AndesTransfer,
};

export default meta;

type Story = StoryObj<AndesTransfer>;

/** Moves, selection and search are all reported; the keys are two-way bindable. */
export const Events: Story = {
  render: () => ({
    props: {
      warehouseItems: warehouses,
      chosen: signal<readonly string[]>([]),
      picked: signal<readonly string[]>([]),
      log: signal<readonly string[]>([]),
      note: (log: readonly string[], line: string) => [...log, line].slice(-4),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <andes-transfer aria-label="Warehouses" showSearch
          [dataSource]="warehouseItems" [(targetKeys)]="chosen" [(selectedKeys)]="picked"
          (transferred)="log.set(note(log(), 'moved ' + $event.moveKeys.join(', ') + ' to the ' + $event.direction + ' list'))"
          (searched)="log.set(note(log(), 'searched the ' + $event.direction + ' list for ' + $event.value))" />
        <span style="${text}">Selected: {{ picked().join(', ') || 'none' }} | Target: {{ chosen().join(', ') || 'none' }}</span>
        @for (line of log(); track $index) {
          <span style="${caption}">{{ line }}</span>
        }
      </div>
    `,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormsModule] },
    props: {
      warehouseItems: warehouses,
      assigned: new FormControl<readonly string[]>(['lim']),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <andes-transfer aria-label="Warehouses" [dataSource]="warehouseItems" [formControl]="assigned" />
        <span style="${text}">Control value: {{ assigned.value?.join(', ') || 'empty' }}</span>
      </div>
    `,
  }),
};

export const Templates: Story = {
  render: () => ({
    props: {
      productItems: products.slice(0, 12),
      warehouseItems: warehouses,
      chosenProducts: signal<readonly string[]>([]),
      chosenFooter: signal<readonly string[]>(['lim']),
      chosenAll: signal<readonly string[]>([
        'lim',
        'ari',
        'tru',
        'cus',
        'pur',
        'iqu',
      ]),
    },
    template: `
      <ng-template #productRow let-item let-direction="direction">
        <span style="display: flex; justify-content: space-between; gap: 0.5rem; width: 100%;">
          <span>{{ item.title }}<br /><span style="${caption}">{{ item.description }}</span></span>
          <span style="${caption} align-self: center;">{{ direction === 'target' ? 'on offer' : 'in stock' }}</span>
        </span>
      </ng-template>
      <ng-template #listFooter let-direction let-visible="items">
        <span style="${caption}">{{ visible.length }} in {{ direction === 'source' ? 'the pool' : 'this plan' }}</span>
      </ng-template>
      <ng-template #nothing let-direction>
        <span style="${text}">{{ direction === 'source' ? 'Every warehouse is assigned.' : 'No warehouse assigned yet.' }}</span>
      </ng-template>
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <andes-transfer aria-label="Products" [dataSource]="productItems" [(targetKeys)]="chosenProducts" [render]="productRow" />
        <andes-transfer aria-label="Warehouses, with footer" [dataSource]="warehouseItems" [(targetKeys)]="chosenFooter" [footer]="listFooter" />
        <andes-transfer aria-label="Warehouses, empty state" [dataSource]="warehouseItems" [(targetKeys)]="chosenAll" [empty]="nothing" />
      </div>
    `,
  }),
};
