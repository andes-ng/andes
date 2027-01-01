import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import {
  AndesTable,
  AndesTableBody,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../table';
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Table loading',
  component: AndesSpin,
  decorators: [
    withDescription,
    moduleMetadata({
      imports: [
        AndesButton,
        AndesTable,
        AndesTableBody,
        AndesTableCell,
        AndesTableHead,
        AndesTableHeader,
        AndesTableRow,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpin>;

const table = `
  <andes-table>
    <thead andesTableHeader>
      <tr andesTableRow>
        <th andesTableHead>Order</th>
        <th andesTableHead>Status</th>
      </tr>
    </thead>
    <tbody andesTableBody>
      @for (id of orders; track id) {
        <tr andesTableRow>
          <td andesTableCell>Order #{{ id }}</td>
          <td andesTableCell>Ready to ship</td>
        </tr>
      }
    </tbody>
  </andes-table>`;

const orders = (count: number) =>
  Array.from({ length: count }, (_, index) => 1000 + index);

export const TableLoading: Story = {
  name: 'Reloading rows',
  parameters: about(
    'The rows on screen stay while the next ones load. A table also has its own loading input; wrap it in a spin when the toolbar or pagination must be covered too.',
  ),
  render: () => {
    const loading = signal(false);
    const reload = () => {
      loading.set(true);
      setTimeout(() => loading.set(false), 1500);
    };
    reload();
    return {
      props: { column, orders: orders(4), loading, reload },
      template: `
        <div [style]="column">
          <div style="display: grid; gap: 0.75rem; justify-items: start;">
            <andes-button variant="outline" size="sm" [disabled]="loading()" (click)="reload()">Reload</andes-button>
            <andes-spin [spinning]="loading()" tip="Loading orders" style="inline-size: 100%;">${table}</andes-spin>
          </div>
        </div>`,
    };
  },
};

export const TallContent: Story = {
  name: 'Tall content',
  parameters: about(
    'Inside a scrolling area the indicator stays at the centre of what is visible, not in the middle of the whole list. Scroll the box.',
  ),
  render: () => ({
    props: { column, orders: orders(40) },
    template: `
      <div [style]="column">
        <div tabindex="0" role="region" aria-label="Orders" style="block-size: 20rem; overflow: auto;">
          <andes-spin tip="Refreshing orders">${table}</andes-spin>
        </div>
      </div>`,
  }),
};
