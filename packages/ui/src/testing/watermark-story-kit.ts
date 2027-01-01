/**
 * The sample documents the Watermark stories stamp: one sheet and one line-item table, so every
 * story shows the mark over the same kind of content. Internal to the stories.
 */

import { AndesButton } from '../lib/button';
import {
  AndesTable,
  AndesTableBody,
  AndesTableCell,
  AndesTableHead,
  AndesTableHeader,
  AndesTableRow,
} from '../lib/table';
import { AndesWatermark, AndesWatermarkInherit } from '../lib/watermark';

export const WATERMARK_STORY_IMPORTS = [
  AndesWatermark,
  AndesWatermarkInherit,
  AndesButton,
  AndesTable,
  AndesTableHeader,
  AndesTableBody,
  AndesTableRow,
  AndesTableHead,
  AndesTableCell,
];

export const SHEET =
  'box-sizing: border-box; padding: 24px; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); background: var(--andes-color-card); color: var(--andes-color-foreground); font-size: 0.875rem; line-height: 1.375rem;';

export const HEADING =
  'margin: 0 0 4px; font-size: 1rem; line-height: 1.5rem; font-weight: 600;';

export const MUTED =
  'margin: 0 0 16px; color: var(--andes-color-muted-foreground);';

export const ORDER_LINES = [
  { item: 'Pallet wrap 500 mm', quantity: 40, price: '12.50' },
  { item: 'Thermal labels 100x150', quantity: 120, price: '3.80' },
  { item: 'Strapping band 12 mm', quantity: 25, price: '18.00' },
  { item: 'Corrugated boxes M', quantity: 300, price: '1.15' },
];

/** Reads `lines` from the story's props. */
export const ORDER_TABLE = `
  <andes-table>
    <thead andesTableHeader>
      <tr andesTableRow>
        <th andesTableHead>Item</th>
        <th andesTableHead align="end">Qty</th>
        <th andesTableHead align="end">Unit price</th>
      </tr>
    </thead>
    <tbody andesTableBody>
      @for (line of lines; track line.item) {
        <tr andesTableRow>
          <td andesTableCell>{{ line.item }}</td>
          <td andesTableCell align="end">{{ line.quantity }}</td>
          <td andesTableCell align="end">{{ line.price }}</td>
        </tr>
      }
    </tbody>
  </andes-table>`;

export const PURCHASE_ORDER = `
  <h3 style="${HEADING}">Purchase order 10482</h3>
  <p style="${MUTED}">Supplier: Northwind Supplies - issued 14 March</p>
  ${ORDER_TABLE}
  <div style="margin-top: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
    <andes-button size="sm" variant="outline">Approve</andes-button>
    <span style="color: var(--andes-color-muted-foreground);">The watermark never blocks this button.</span>
  </div>`;
