# table: AndesTableCell

### `AndesTableCell`

Selector: `td[andesTableCell]`

Styles a native `<td>`, keeping its implicit `cell` role.

`fixed` pins the cell (and, used on every cell of a column, the column) to an
edge while the table scrolls horizontally. Its offset from that edge is worked
out from the pinned cells before it unless `fixedOffset` sets it.

In tree data, `indent` shifts the cell's content by its row's `level` times the
table's `indentSize` - put it on the cell holding the expand toggle.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `align` | input | `AndesTableAlign` | `'start'` | Horizontal alignment - `end` for numeric columns. |
| `fixed` | input | `AndesTableFixed \| undefined` | `undefined` | Pin this cell to the start or end edge of the scroll container. |
| `fixedOffset` | input | `string \| number \| undefined` | `undefined` | Distance from the pinned edge: pixels or a CSS length. Leave it unset to have the table sum the widths of the pinned cells before this one. |
| `ellipsis` | input | `boolean` | `false` | Truncate overflowing content on one line with an ellipsis. Needs a bounded column width - `tableLayout="fixed"` or an explicit width. While the text is truncated, the full text shows as a native tooltip. |
| `hideBelow` | input | `AndesTableBreakpoint \| undefined` | `undefined` | Hide this cell on viewports narrower than the breakpoint. |
| `label` | input | `string \| undefined` | `undefined` | Name of the column, shown before the value when the table turns its rows into cards (`cards` on the table) and read by assistive tech there. |
| `indent` | input | `boolean` | `false` | Indent the content by the row's tree `level`. |

Content slots: `default`

## Types

```ts
type AndesTableAlign = 'start' | 'center' | 'end';

type AndesTableBreakpoint = 'sm' | 'md' | 'lg' | 'xl';

type AndesTableFixed = 'start' | 'end';
```
