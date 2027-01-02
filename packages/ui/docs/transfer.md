# transfer

## Use it for

Moving many items between an available list and a selected list, with search and select all, and `loading` while the items are on their way. It works with `formControlName` and `ngModel`; the value is the array of target keys.

## Not for

- Picking a few values from a compact field: `andes-select` with `mode="multiple"`.
- Options arranged as a tree: `andes-tree-select`.
- A handful of options that stay visible: `andes-checkbox`.

## Import

```ts
import { AndesTransfer } from '@andes-ng/ui';
```

## Example

```html
<!-- items: [{ key: 'ana', title: 'Ana' }, { key: 'luis', title: 'Luis' }] -->
<andes-transfer
  aria-label="Team members"
  [dataSource]="items"
  [(targetKeys)]="memberKeys"
  [titles]="['Available', 'Selected']"
  showSearch
/>
```

## API

### `AndesTransfer`

Selector: `andes-transfer`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `dataSource` | input | `readonly AndesTransferItem[]` | `[]` | Every item, in display order. Items whose key is in `targetKeys` live in the target list. |
| `targetKeys` | two-way | `readonly string[]` | `[]` | Keys of the items in the target list, in the order that list shows them. Two-way. |
| `selectedKeys` | two-way | `readonly string[]` | `[]` | Keys of the selected items in both lists. Two-way. |
| `titles` | input | `readonly [string, string]` | `['Available', 'Selected']` | Titles of the source and target lists. |
| `operations` | input | `readonly [string, string] \| undefined` | `undefined` | Text for the two move buttons (source to target first). Shown beside the arrow icons; the buttons are icon-only, named by `titles`, when omitted. |
| `showSearch` | input | `boolean` | `false` | — |
| `searchPlaceholder` | input | `string` | `'Search'` | — |
| `filterOption` | input | `AndesTransferFilterOption \| undefined` | `undefined` | Replaces the default match: the query contained in the title or the description, whatever its case or accents. |
| `oneWay` | input | `boolean` | `false` | Items in the target list get a remove button instead of a checkbox; there is no way to select them. |
| `pagination` | input | `boolean \| AndesTransferPagination` | `false` | Pages each list; pass `{ pageSize }` to choose the size (10 by default). |
| `showSelectAll` | input | `boolean` | `true` | — |
| `status` | input | `AndesTransferStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `loading` | input | `boolean` | `false` | The data is still on its way: both lists show a spinner and nothing can be moved. |
| `loadingLabel` | input | `string` | `'Loading'` | What a screen reader hears while `loading`. |
| `selectAllLabel` | input | `string` | `'Select all in'` | Names the select-all boxes, followed by the title of the list. |
| `moveToLabel` | input | `string` | `'Move selected to'` | Names the move buttons without `operations`, followed by the title of the destination. |
| `render` | input | `TemplateRef<AndesTransferItemContext> \| undefined` | `undefined` | Draws each item in place of its title and description. |
| `footer` | input | `TemplateRef<AndesTransferFooterContext> \| undefined` | `undefined` | Drawn at the bottom of each list. |
| `empty` | input | `TemplateRef<AndesTransferEmptyContext> \| undefined` | `undefined` | Replaces the text shown when a list has nothing to show. |
| `emptyText` | input | `string \| TemplateRef<AndesTransferEmptyContext> \| undefined` | `undefined` | The message of an empty list: text or a template (which gets the same context as `empty`). It is shown in an `andes-empty` of the `select` preset - the simple picture, small - so left unset it is "No data" and follows `provideAndesEmpty()`. |
| `noMatchText` | input | `string` | `'No results'` | The message of a list whose search matches nothing, in the same `andes-empty`. |
| `itemUnit` | input | `string` | `'item'` | — |
| `itemsUnit` | input | `string` | `'items'` | — |
| `removeLabel` | input | `string` | `'Remove'` | — |
| `previousPageLabel` | input | `string` | `'Previous page'` | — |
| `nextPageLabel` | input | `string` | `'Next page'` | — |
| `clearSearchLabel` | input | `string` | `'Clear search'` | — |
| `announce` | input | `((info: AndesTransferAnnouncement) => string) \| undefined` | `undefined` | Builds the text a screen reader hears after a move. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `transferred` | output | `AndesTransferChange` | — | Items were moved between the lists. |
| `selectionChange` | output | `AndesTransferSelection` | — | The selection changed in either list. |
| `searched` | output | `AndesTransferSearch` | — | The search text of a list changed. |
| `scrolled` | output | `AndesTransferScroll` | — | A list was scrolled. |

## Types

```ts
interface AndesTransferAnnouncement {
  readonly count: number;
  readonly direction: AndesTransferDirection;
  /** Title of the list the items went into. */
  readonly title: string;
}

interface AndesTransferChange {
  /** The new `targetKeys`. */
  readonly targetKeys: readonly string[];
  readonly direction: AndesTransferDirection;
  /** The keys that moved, in list order. */
  readonly moveKeys: readonly string[];
}

type AndesTransferDirection = 'source' | 'target';

interface AndesTransferEmptyContext {
  readonly $implicit: AndesTransferDirection;
  readonly direction: AndesTransferDirection;
  readonly search: string;
}

type AndesTransferFilterOption = (
  query: string,
  item: AndesTransferItem,
  direction: AndesTransferDirection,
) => boolean;

interface AndesTransferFooterContext {
  readonly $implicit: AndesTransferDirection;
  readonly direction: AndesTransferDirection;
  readonly items: readonly AndesTransferItem[];
  readonly selectedKeys: readonly string[];
}

interface AndesTransferItem {
  readonly key: string;
  readonly title: string;
  readonly description?: string;
  readonly disabled?: boolean;
  readonly data?: unknown;
}

interface AndesTransferItemContext {
  readonly $implicit: AndesTransferItem;
  readonly direction: AndesTransferDirection;
  readonly selected: boolean;
}

interface AndesTransferPagination {
  /** Items per page; 10 by default. */
  readonly pageSize?: number;
}

interface AndesTransferScroll {
  readonly direction: AndesTransferDirection;
  readonly event: Event;
}

interface AndesTransferSearch {
  readonly direction: AndesTransferDirection;
  readonly value: string;
}

interface AndesTransferSelection {
  readonly source: readonly string[];
  readonly target: readonly string[];
}

type AndesTransferStatus = 'error' | 'warning';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-subtle`, `--andes-color-warning-hover`, `--andes-em-1`, `--andes-font-family`, `--andes-font-weight-semibold`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-10`, `--andes-size-12`, `--andes-size-2`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-5-5`, `--andes-size-60`, `--andes-size-72`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-transfer-list-height`, `--andes-transfer-list-width`
