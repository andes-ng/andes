# table: AndesTableExpandToggle

### `AndesTableExpandToggle`

Selector: `andes-table-expand-toggle`

Expand/collapse button for a row. Place it in a cell of the row whose details
it reveals; it toggles that row's `rowKey` in
`AndesTable.expandedKeys` and exposes the state through `aria-expanded`.

Only render it for rows that can expand. In tree data, give leaf rows a
`spacer` instead, so their content lines up with their expandable siblings.

Projected content replaces the default chevron, e.g. a plus/minus icon; read
the state through `#toggle="andesTableExpandToggle"` and `toggle.expanded()`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `rowKey` | input | `AndesTableRowKey \| undefined` | `undefined` | Key of the row this button expands. Defaults to the enclosing row's `rowKey`. |
| `label` | input | `string` | `'Row details'` | Accessible name. Kept constant while `aria-expanded` carries the state, so include the row's identity, e.g. `Details for INV-001`. |
| `spacer` | input | `boolean` | `false` | Render an empty box of the toggle's size instead of a button - for leaf rows of tree data. |

Content slots: `default`

## Types

```ts
type AndesTableRowKey = string | number;
```
