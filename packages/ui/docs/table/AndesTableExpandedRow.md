# table: AndesTableExpandedRow

### `AndesTableExpandedRow`

Selector: `[andesTableExpandedRow]`

Structural directive for a row's expanded content.
Renders its template - normally a full-width `<tr>` right after the row it
belongs to - only while that key is in `AndesTable.expandedKeys`, so collapsed
details cost nothing. With `forceRender` the content is rendered up front and
only hidden while collapsed, so its state (form inputs, a nested table's
scroll position) survives collapsing.

```html
@for (row of rows(); track row.id) {
  <tr andesTableRow [rowKey]="row.id">...</tr>
  <tr *andesTableExpandedRow="row.id">
    <td andesTableCell colspan="5">{{ row.notes }}</td>
  </tr>
}
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesTableExpandedRow` | input | `AndesTableRowKey` | `required` | Key of the row whose details this is. |
| `andesTableExpandedRowForceRender` | input | `boolean` | `false` | Render the content before the row is first expanded and keep it while collapsed, hidden. Microsyntax: `*andesTableExpandedRow="row.id; forceRender: true"`. |

## Types

```ts
type AndesTableRowKey = string | number;
```
