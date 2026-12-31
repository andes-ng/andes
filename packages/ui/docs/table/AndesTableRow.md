# table: AndesTableRow

### `AndesTableRow`

Selector: `tr[andesTableRow]`

Styles a native `<tr>`, keeping its implicit `row` role.

Give a body row a `rowKey` to make it selectable and
expandable: the `andes-table-selection` and `andes-table-expand-toggle`
controls inside it read the key from here, and the row reflects the table's
selection/expansion state as `andes-table__row--selected` /
`andes-table__row--expanded` classes and a `data-row-key` attribute.

In tree data, `level` is the row's depth; cells marked `indent` shift by it.

Put `cdkDrag` on the row to make it draggable. The floating copy keeps the
row's own column widths, as a loose `<tr>` would otherwise shrink to its content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `rowKey` | input | `AndesTableRowKey \| undefined` | `undefined` | Unique key of the record this row renders. |
| `level` | input | `number` | `0` | Depth of this row in tree data; 0 for a top-level row. |

## Types

```ts
type AndesTableRowKey = string | number;
```
