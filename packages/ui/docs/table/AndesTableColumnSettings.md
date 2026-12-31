# table: AndesTableColumnSettings

### `AndesTableColumnSettings`

Selector: `andes-table-column-settings`

"Columns" menu for a table whose header and body render from a column order
(`AndesTable.columnOrder` with `andesOrderColumns` / `andesVisibleColumns`): a
checkbox per column to show or hide it and buttons to move it earlier or
later - the keyboard-friendly companion of dragging the headers. Reads and
writes the same two-way `order` and `hidden` the table renders from; bind
`order` to the table's `[(columnOrder)]` and hidden columns keep their place
when headers are dragged. Reset restores the values they had on first render.
The last visible column cannot be hidden.

```html
<andes-table-column-settings
  andesTableTop
  [columns]="columns"
  [(order)]="order"
  [(hidden)]="hidden"
/>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `columns` | input | `readonly AndesTableColumnSetting[]` | `required` | The columns the menu lists, in any order; the menu follows `order`. |
| `order` | two-way | `readonly string[]` | `required` | Every column key in display order. Two-way. |
| `hidden` | two-way | `readonly string[]` | `[]` | Keys of the hidden columns. Two-way. |
| `pinnable` | input | `boolean` | `false` | Offers a pin button per column. Two-way `pinned` holds the edge of each pinned column; bind a header's `fixed` to it (`[fixed]="pinned()['name']"`). |
| `pinned` | two-way | `Readonly<Record<string, AndesTableFixed>>` | `{}` | The edge every pinned column is fixed to, keyed by column key. Two-way. |
| `pinLabel` | input | `(label: string, pinned: boolean) => string` | `(label, pinned) => (pinned ? `Unpin ${label}` : `Pin ${label}`)` | Accessible name of a pin button. |
| `label` | input | `string` | `'Columns'` | Text of the button and accessible name of the menu. |
| `resetText` | input | `string` | `'Reset'` | — |
| `moveLabel` | input | `(label: string, direction: "up" \| "down") => string` | `(label, direction) => `Move ${label} ${direction === 'up' ? 'earlier' : 'later'}`` | Accessible name of a move button. |

## Types

```ts
interface AndesTableColumnSetting {
  /** Key of the column in the table's column order. */
  readonly key: string;
  /** Visible name in the menu. */
  readonly label: string;
  /** Whether the user may hide it. Defaults to true. */
  readonly hideable?: boolean;
  /** Whether the user may move it. Defaults to true. */
  readonly movable?: boolean;
  /** Whether the user may pin it to an edge. Defaults to true (shown with `pinnable`). */
  readonly pinnable?: boolean;
}

type AndesTableFixed = 'start' | 'end';
```
