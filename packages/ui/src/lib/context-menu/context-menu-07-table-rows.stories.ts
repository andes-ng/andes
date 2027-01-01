import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  AndesTable,
  AndesTableBody,
  AndesTableCaption,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../table';
import { OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Table rows',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly total: string;
  readonly status: string;
}

/**
 * One menu bound to every row. The row that was used comes back as `context`. Voiding
 * asks for a second press.
 */
export const TableRows: Story = {
  render: () => {
    const rows = signal<readonly Invoice[]>([
      {
        id: 'INV-1042',
        customer: 'Acme Corp',
        total: '1,280.00',
        status: 'Open',
      },
      { id: 'INV-1043', customer: 'Globex', total: '342.50', status: 'Open' },
      {
        id: 'INV-1044',
        customer: 'Initech',
        total: '9,870.10',
        status: 'Paid',
      },
    ]);
    const last = signal('Right-click a row, or focus it and press Shift+F10');
    return {
      moduleMetadata: {
        imports: [
          AndesContextMenu,
          AndesContextMenuTrigger,
          AndesTable,
          AndesTableBody,
          AndesTableCaption,
          AndesTableCell,
          AndesTableHead,
          AndesTableHeader,
          AndesTableRow,
        ],
      },
      props: {
        rows,
        last,
        items: [
          { key: 'view', label: 'View invoice', shortcut: 'Mod+O' },
          { key: 'pay', label: 'Mark as paid' },
          { type: 'divider' },
          {
            key: 'void',
            label: 'Void',
            danger: true,
            confirmLabel: 'Press again to void',
          },
        ],
        run: (key: string, context: unknown) => {
          const row = context as Invoice;
          const status = { pay: 'Paid', void: 'Void' }[key];
          if (status) {
            rows.update((all) =>
              all.map((each) =>
                each.id === row.id ? { ...each, status } : each,
              ),
            );
          }
          last.set(`${key} on ${row.id}`);
        },
      },
      template: `
        <andes-context-menu
          #menu="andesContextMenu"
          [items]="items"
          (itemClick)="run($event.key, $event.context)"
        />
        <andes-table style="max-width: 36rem;">
          <caption andesTableCaption>Invoices</caption>
          <thead andesTableHeader>
            <tr andesTableRow>
              <th andesTableHead>Invoice</th>
              <th andesTableHead>Customer</th>
              <th andesTableHead>Status</th>
              <th andesTableHead align="end">Total</th>
            </tr>
          </thead>
          <tbody andesTableBody>
            @for (row of rows(); track row.id) {
              <tr
                andesTableRow
                tabindex="0"
                [andesContextMenuTrigger]="menu"
                [andesContextMenuContext]="row"
              >
                <td andesTableCell>{{ row.id }}</td>
                <td andesTableCell>{{ row.customer }}</td>
                <td andesTableCell>{{ row.status }}</td>
                <td andesTableCell align="end">{{ row.total }}</td>
              </tr>
            }
          </tbody>
        </andes-table>
        <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last() }}</p>
      `,
    };
  },
};
