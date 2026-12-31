# table: AndesTableVirtualRows

### `AndesTableVirtualRows`

Selector: `[andesTableVirtualRows]`

Renders only the body rows inside (and just around) the visible part of a
table with `scrollY`, so lists of thousands of rows stay fast. A use of
`@for` becomes:

```html
<andes-table scrollY="400" [selectableKeys]="allIds()">
  ...
  <tbody andesTableBody>
    <tr
      *andesTableVirtualRows="let row of rows(); rowHeight: 45; let i = index"
      andesTableRow
      [rowKey]="row.id"
    >
      <td andesTableCell>{{ row.name }}</td>
    </tr>
  </tbody>
</andes-table>
```

Every row must be exactly `rowHeight` pixels tall - each rendered row is given
that height, so keep its content on one line (`ellipsis` helps). Rows outside
the window are replaced by two spacer rows, the row elements are reused as the
window moves, and the table reports the full `aria-rowcount` with an
`aria-rowindex` on each rendered row, so assistive tech still hears the real
size and position.

Expanded detail rows are not supported inside a virtual list. Because rows
outside the window are not rendered, give the table `selectableKeys` so
"select all" covers the whole list.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesTableVirtualRowsOf` | input | `readonly TRow[]` | `required` | Every row of the list. `let row of rows` in the microsyntax binds `of` to `<selector>Of`, which is why the input carries that name. |
| `andesTableVirtualRowsRowHeight` | input | `number` | `required` | Height of every row, in pixels. |
| `andesTableVirtualRowsOverscan` | input | `number` | `6` | Extra rows rendered above and below the visible ones. |
