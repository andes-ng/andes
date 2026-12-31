# table: AndesTableSelection

### `AndesTableSelection`

Selector: `andes-table-selection`

Row selection control: the library checkbox, or a radio when the table's
`selectionType` is `radio`. Place it in the row's first cell; it selects the
row whose `rowKey` it sits in.

```html
<tr andesTableRow [rowKey]="row.id">
  <td andesTableCell><andes-table-selection [label]="'Select ' + row.name" /></td>
  ...
```

State lives in `AndesTable.selectedKeys`. Shift-click extends a checkbox
selection over the range from the previously clicked row. A `disabled` control
is also skipped by "select all".

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `rowKey` | input | `AndesTableRowKey \| undefined` | `undefined` | Key of the row this control selects. Defaults to the enclosing row's `rowKey`. |
| `disabled` | input | `boolean` | `false` | Disable this row's control (and keep it out of "select all"). |
| `label` | input | `string` | `'Select row'` | Accessible name. Include something that identifies the row - e.g. `Select INV-001` - so a screen-reader user hears which row it selects. |

## Types

```ts
type AndesTableRowKey = string | number;
```
