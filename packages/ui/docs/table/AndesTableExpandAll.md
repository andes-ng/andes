# table: AndesTableExpandAll

### `AndesTableExpandAll`

Selector: `andes-table-expand-all`

Header control that expands or collapses every expandable row at once - put it in
the header cell above the row toggles. `keys` lists the rows it controls (usually
every expandable row of the data, not only the rendered page). It shows the
"expand" pair of chevrons while some of them are collapsed, and the "collapse"
pair once all of them are open.

```html
<th andesTableHead>
  <andes-table-expand-all [keys]="expandableKeys" />
</th>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `keys` | input | `readonly AndesTableRowKey[]` | `required` | Keys of the rows this control expands and collapses. |
| `expandLabel` | input | `string` | `'Expand all rows'` | Accessible name while some rows are collapsed. |
| `collapseLabel` | input | `string` | `'Collapse all rows'` | Accessible name once every row is expanded. |

## Types

```ts
type AndesTableRowKey = string | number;
```
