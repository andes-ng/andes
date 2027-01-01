# table: AndesTableHead

### `AndesTableHead`

Selector: `th[andesTableHead]`

Styles a native `<th>` and, when given a `sortKey`, turns it into the sort control
for that column.

`scope` defaults to `col`, which is what makes a column header actually announce the
column it heads; pass `scope="row"` for a row header inside `<tbody>`.

Sorting is opt-in through `sortKey` alone - there is no separate `sortable` flag to
get out of step with it. A header with a key is keyboard reachable, exposes
`aria-sort` (`ascending`/`descending`/`none`), and cycles
unsorted -> ascending -> descending -> unsorted on click, Enter or Space. The state
lives in the parent `AndesTable`, so activating one column clears the others
(unless the table has `multiSort`). The directions cycled through come from
`sortDirections` here or on the table.

`fixed`/`fixedOffset`/`ellipsis`/`hideBelow` work as on `AndesTableCell`; a truncated
`ellipsis` title shows in full as a native tooltip.

Exported as `andesTableHead`, so a header can draw its own sort indicator from
`direction()` after turning the built-in one off with `[sortIcon]="false"`.

The content is laid out in one row: the projected title takes the
free width, followed by the sort indicator and then any `andes-table-filter`,
which sits at the cell's inline end.

Resizing: with `resizable` here or on the table, a header with a column key
(`columnKey`, or else `sortKey`) gets a drag handle on its inline-end edge. The
width lands in `AndesTable.columnWidths` and `(columnResize)`, clamped to
`minWidth`/`maxWidth`. The handle is a focusable `role="separator"`: Arrow
Left/Right resize by 8px (32px with Shift, mirrored in right-to-left), Home/End
jump to the limits, and Enter - like a double-click - fits the column to its
content. `width` sets a starting width.

Reordering: in a `reorderable` table a keyed, unpinned header in the `<thead>`
can be dragged sideways to a new position (a CDK drag inside the header's drop
list), or moved one place with Alt+Arrow Left/Right while focused. Opt a column
out with `[reorderable]="false"`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `sortKey` | input | `string \| undefined` | `undefined` | Column id this header sorts by. Must match the key of the accessor handed to `andesSortRows`. Leave it unset for a header that is not sortable. |
| `scope` | input | `AndesTableHeadScope` | `'col'` | `scope` attribute. `col` for a column header, `row` for a row header. |
| `align` | input | `AndesTableAlign` | `'start'` | Horizontal alignment - keep it identical to the column's cells. |
| `sortDirections` | input | `readonly AndesSortDirection[] \| undefined` | `undefined` | Directions this column cycles through before returning to unsorted. Defaults to the table's `sortDirections`. |
| `fixed` | input | `AndesTableFixed \| undefined` | `undefined` | Pin this header to the start or end edge of the scroll container. |
| `fixedOffset` | input | `string \| number \| undefined` | `undefined` | Distance from the pinned edge: pixels or a CSS length. Leave it unset to have the table sum the widths of the pinned cells before this one. |
| `ellipsis` | input | `boolean` | `false` | Truncate overflowing header text on one line with an ellipsis. |
| `columnKey` | input | `string \| undefined` | `undefined` | Id of the column for resizing and reordering. Defaults to `sortKey`; set it on a header that is not sortable. |
| `hideBelow` | input | `AndesTableBreakpoint \| undefined` | `undefined` | Hide this header on viewports narrower than the breakpoint. |
| `sortTooltip` | input | `boolean \| undefined` | `undefined` | Native tooltip naming the next sort step. Defaults to the table's `sortTooltip`; only used with a `sortKey`. |
| `sortIcon` | input | `boolean` | `true` | Draw the built-in sort indicator. Turn off to render your own. |
| `width` | input | `string \| number \| undefined` | `undefined` | Starting width: pixels, a CSS length, or `fit` to shrink the column to its content (auto layout). A resized width replaces it. |
| `resizable` | input | `boolean \| undefined` | `undefined` | Show a resize handle. Defaults to the table's `resizable`. |
| `minWidth` | input | `number` | `48` | Narrowest width, in pixels, a resize may reach. |
| `maxWidth` | input | `number \| undefined` | `undefined` | Widest width, in pixels, a resize may reach. Unbounded when unset. |
| `reorderable` | input | `boolean \| undefined` | `undefined` | Allow this column to move in a `reorderable` table. Defaults to yes. |
| `resizeText` | input | `string` | `'Resize column'` | Start of the resize handle's accessible name; the column title follows it. |
| `pinIcon` | input | `boolean \| undefined` | `undefined` | Draws a pin beside the title of a fixed (pinned) column. |

Content slots: `default`, `andes-table-filter`

## Types

```ts
type AndesSortDirection = 'asc' | 'desc';

type AndesTableAlign = 'start' | 'center' | 'end';

type AndesTableBreakpoint = 'sm' | 'md' | 'lg' | 'xl';

type AndesTableFixed = 'start' | 'end';

type AndesTableHeadScope = 'col' | 'row' | 'colgroup' | 'rowgroup';
```
