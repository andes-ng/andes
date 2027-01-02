import type { AndesTransferItem } from '../transfer';

/* Data and text styles the transfer stories share. */

export const text =
  'font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-foreground); font-family: var(--andes-font-family), sans-serif;';
export const caption =
  'font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground); font-family: var(--andes-font-family), sans-serif;';

export const permissions: AndesTransferItem[] = [
  { key: 'invoices.read', title: 'View invoices', description: 'Billing' },
  { key: 'invoices.write', title: 'Create invoices', description: 'Billing' },
  { key: 'invoices.void', title: 'Void invoices', description: 'Billing' },
  { key: 'stock.read', title: 'View stock', description: 'Warehouse' },
  { key: 'stock.adjust', title: 'Adjust stock', description: 'Warehouse' },
  {
    key: 'orders.read',
    title: 'View purchase orders',
    description: 'Purchasing',
  },
  {
    key: 'orders.approve',
    title: 'Approve purchase orders',
    description: 'Purchasing',
  },
  { key: 'reports.read', title: 'View reports', description: 'Reporting' },
  {
    key: 'users.manage',
    title: 'Manage users',
    description: 'Administration',
    disabled: true,
  },
];

export const warehouses: AndesTransferItem[] = [
  { key: 'lim', title: 'Lima central' },
  { key: 'ari', title: 'Arequipa' },
  { key: 'tru', title: 'Trujillo' },
  { key: 'cus', title: 'Cusco' },
  { key: 'pur', title: 'Piura' },
  { key: 'iqu', title: 'Iquitos' },
];

export const products: AndesTransferItem[] = Array.from(
  { length: 120 },
  (_, i) => ({
    key: `sku-${i + 1}`,
    title: `Product ${String(i + 1).padStart(3, '0')}`,
    description: `SKU-${1000 + i}`,
  }),
);
