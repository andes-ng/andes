# table

## Use it for

Records compared by the same columns, with sorting, filtering, selection or pagination.

## Not for

- Laying out a screen: use CSS grid or flex.
- A hierarchy with no columns: `andes-tree`.

## Import

```ts
import { AndesTable, AndesTableBody, AndesTableCaption, AndesTableCell, AndesTableColumnSettings, AndesTableDateRangeFilter, AndesTableEmpty, AndesTableExpandAll, AndesTableExpandToggle, AndesTableExpandedRow, AndesTableFilter, AndesTableFilterPanel, AndesTableFooter, AndesTableHead, AndesTableHeader, AndesTableRangeFilter, AndesTableRow, AndesTableSelectAll, AndesTableSelection, AndesTableTextFilter, AndesTableVirtualRows } from '@andes-ng/ui';
```

## Example

```html
<andes-table>
  <caption andesTableCaption>
    Recent invoices
  </caption>
  <thead andesTableHeader>
    <tr andesTableRow>
      <th andesTableHead>Invoice</th>
      <th andesTableHead align="end">Total</th>
    </tr>
  </thead>
  <tbody andesTableBody>
    @for (row of rows; track row.id) {
    <tr andesTableRow>
      <td andesTableCell>{{ row.id }}</td>
      <td andesTableCell align="end">{{ row.total }}</td>
    </tr>
    }
  </tbody>
</andes-table>
```

## API

### `AndesTable`

Selector: `andes-table`

Styled container for a native `<table>`, and the owner of the sort state shared
by every `AndesTableHead` inside it.

The children are projected straight into the real `<table>`, so the rendered DOM
is an ordinary `<table>/<thead>/<tbody>/<th scope="col">/<td>` tree with all of
its implicit ARIA roles intact - nothing here re-implements table semantics.

```html
<andes-table [(sort)]="sort">
  <caption andesTableCaption>Recent invoices</caption>
  <thead andesTableHeader>
    <tr andesTableRow>
      <th andesTableHead sortKey="client">Client</th>
      <th andesTableHead sortKey="total" align="end">Total</th>
    </tr>
  </thead>
  <tbody andesTableBody>

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `bordered` | input | `boolean` | `false` | Draw borders around every cell (a full grid) instead of row separators only. The outer frame is controlled by `framed`. |
| `framed` | input | `boolean` | `true` | Set the table in a rounded, bordered frame that clips the header and footer tints, the row hover and the loading overlay to the corners. On by default; turn it off when the table already sits in a card or panel of its own. |
| `density` | input | `AndesTableDensity` | `'default'` | Cell padding scale. |
| `rowHover` | input | `boolean` | `true` | Highlight the row under the pointer. |
| `fill` | input | `boolean` | `false` | Fills the height of its container: the table takes the height the parent gives it, keeps the header in view and scrolls the rows. Give the parent a height (a fixed one, or a flex or grid cell); without one the table is as tall as its rows. |
| `striped` | input | `boolean` | `false` | Tints every other row, so long rows are easier to follow across the width. |
| `cards` | input | `AndesTableBreakpoint \| undefined` | `undefined` | Below this viewport width each row becomes a card: the header row is hidden visually and every cell is shown as a `label: value` line (the label is the cell's `label`). Unset keeps the table a table at every width. |
| `gridNavigation` | input | `boolean` | `false` | Turns the table into a grid for the keyboard: one cell is the tab stop, the arrow keys, Home, End and Page Up/Down move between cells, Enter moves into the cell's control, Escape back to the cell and Space toggles the row's selection. The table gets `role="grid"`, and its rows `aria-selected`. |
| `rowCount` | input | `number \| undefined` | `undefined` | Total number of data rows when only a page or a window of them is rendered (paging, virtual rows): published as `aria-rowcount`, header rows included. |
| `classNames` | input | `AndesTableClassNamesInput \| null \| undefined` | `undefined` | Extra classes per part (`root`, `container`, `caption`, `header`, `headerCell`, `body`, `row`, `cell`, `footer`, `summary`, `expand`, `selection`, `sorter`, `filter`, `empty`, `loading`), as an object or as a function of the table's state. |
| `styles` | input | `AndesTableStylesInput \| null \| undefined` | `undefined` | Inline styles per part, as an object or as a function of the table's state. |
| `pinIcon` | input | `boolean` | `false` | Draws a pin beside the title of every fixed (pinned) column header. |
| `captionSide` | input | `AndesTableCaptionSide` | `'bottom'` | Render the caption above or below the table. |
| `tableLayout` | input | `AndesTableLayout` | `'auto'` | CSS `table-layout`. |
| `loading` | input | `AndesTableLoadingState \| null` | `null` | The table is loading: it is marked `aria-busy`, announces `loadingLabel`, and keeps its header as it is while the body shows the state. `true` is the `overlay` type; pass `{ type, rows }` for another: - `overlay`: the rows already there stay, dimmed and out of reach, with a spinner centred over the body - for a reload, a new page, a sort or a filter; - `skeleton`: the body is `rows` rows of placeholders (the page size, so the layout does not jump), as wide as the header - for the first load; - `spinner`: the body is a quiet area about three rows tall with the spinner in it. |
| `loadingContent` | input | `TemplateRef<unknown> \| undefined` | `undefined` | What the loading state draws instead of the spinner: your own template. |
| `loadingTip` | input | `string` | `''` | A short visible text under the spinner (`Loading the invoices`). |
| `loadingLabel` | input | `string` | `'Loading'` | Text announced to assistive tech while `loading`. |
| `scrollX` | input | `string \| number \| undefined` | `undefined` | Minimum table width: a number of pixels or any CSS length, e.g. `'max-content'`. Narrower containers scroll horizontally. |
| `scrollY` | input | `string \| number \| undefined` | `undefined` | Maximum body height: a number of pixels or any CSS length. When set the table scrolls vertically inside its container and the header row sticks to the top of it. |
| `sort` | two-way | `AndesSortState \| null` | `null` | Sorted column and direction, or `null` for unsorted. Two-way bindable, and equally usable uncontrolled - the table updates it itself when a sortable header is activated. Used while `multiSort` is off. |
| `multiSort` | input | `boolean` | `false` | Sort several columns at once. Activating a header then cycles only that column and keeps the others; state lives in `sorts` instead of `sort`. |
| `sorts` | two-way | `readonly AndesSortState[]` | `[]` | Sorted columns in priority order - the first is the primary key. Two-way bindable; only used while `multiSort` is on. A newly sorted column is appended as the lowest priority. |
| `sortDirections` | input | `readonly AndesSortDirection[]` | `[ 'asc', 'desc', ]` | Directions every sortable header cycles through before returning to unsorted. A header's own `sortDirections` wins. |
| `filters` | two-way | `Readonly<Record<string, readonly AndesFilterValue[]>>` | `{}` | Active column filters, column id -> selected values. Written by each `andes-table-filter`; two-way bindable. Feed it to `andesFilterRows`. |
| `tableChange` | output | `AndesTableChange` | — | Fires after the user sorts a column or applies a column filter, with the whole resulting sort and filter state. Programmatic changes to the models do not fire it. (Named `tableChange` rather than `change` so the native `change` events of the checkboxes inside the table cannot be mistaken for it.) |
| `selectionType` | input | `AndesTableSelectionType` | `'checkbox'` | Whether row selection uses checkboxes (many) or radios (one). |
| `selectedKeys` | two-way | `readonly AndesTableRowKey[]` | `[]` | Keys of the selected rows. Two-way bindable. Keys of rows that are not currently rendered are kept, so selection survives paging and filtering. |
| `selectableKeys` | input | `readonly AndesTableRowKey[] \| null` | `null` | Keys "select all", Shift-click ranges and the selection menu act on, in display order. Defaults to the rows that are rendered; set it when they are not all in the DOM - a virtual list, or "select all" across every page. Rendered rows whose control is disabled are still skipped. |
| `expandedKeys` | two-way | `readonly AndesTableRowKey[]` | `[]` | Keys of the expanded rows. Two-way bindable. |
| `expandRowByClick` | input | `boolean` | `false` | Toggle a keyed row's expansion by clicking anywhere in it. |
| `resizable` | input | `boolean` | `false` | Give every header with a column key a resize handle. A header's own `resizable` wins. |
| `columnWidths` | two-way | `Readonly<Record<string, number>>` | `{}` | Column widths set by resizing, column key -> pixels. Two-way bindable, so widths can be restored or persisted; a header's `width` applies until its column has an entry here. |
| `columnResize` | output | `AndesTableColumnResize` | — | Fires on every width change made by dragging or the keyboard. |
| `reorderable` | input | `boolean` | `false` | Let the user move columns: drag a header (or Alt+Arrow Left/Right on a focused one) to a new position. Only headers with a column key move, and fixed columns stay put. The table reports the new order through `columnOrder`/`(columnReorder)`; render the header and body cells in that order (`andesOrderColumns`) for the move to take effect. |
| `columnOrder` | two-way | `readonly string[]` | `[]` | Column keys in the user's order. Two-way bindable; empty until a move. |
| `columnReorder` | output | `AndesTableColumnReorder` | — | Fires after each column move, by drag or keyboard. |
| `changeText` | input | `AndesTableChangeText` | `({ action, column, direction, filterCount }) => { if (action === 'reset') { return 'Sorting and filters reset'; } if (action === 'sort') { return direction ? `Sorted by ${column}, ${direction === 'asc' ? 'ascending' : 'descending'}` : `Sorting by ${column} removed`; } return filterCount ? `${column} filtered by ${filterCount} ${filterCount === 1 ? 'value' : 'values'}` : `${column} filter cleared`; }` | The text announced (politely, to assistive tech) after a user sorts, filters or resets. |
| `columnMovedText` | input | `AndesTableColumnMovedText` | `(column, position, total) => `${column} moved to position ${position} of ${total}`` | — |
| `indentSize` | input | `string \| number \| undefined` | `undefined` | Indentation per tree level for cells marked `indent` in rows with a `level`: pixels or a CSS length. Defaults to 1rem. |
| `selectionTree` | input | `AndesTableTree \| null` | `null` | Parent/child structure of tree data (from `andesTreeIndex`). When set, selection cascades: toggling a row toggles all its descendants, a parent is selected exactly when all its children are, and a partly selected parent shows an indeterminate checkbox. Leave unset to select rows independently. |
| `sticky` | input | `boolean` | `false` | Keep the header row stuck to the top of the page (plus `stickyOffset`) while the page scrolls past a tall table. Without `scrollY` the table then stops being its own horizontal scroller, so use it for tables that fit their width; with `scrollY` the header already sticks inside the table. |
| `stickyOffset` | input | `string \| number` | `0` | Distance from the top of the viewport where a `sticky` header stops, e.g. the height of a fixed app bar. Pixels or a CSS length. |
| `sortTooltip` | input | `boolean` | `false` | Give sortable headers a native tooltip naming what activating them does next ("Click to sort ascending" ...). A header's own `sortTooltip` wins. |
| `sortTooltipLabels` | input | `AndesTableSortTooltipLabels` | `{ asc: 'Click to sort ascending', desc: 'Click to sort descending', cancel: 'Click to cancel sorting', }` | Texts of the sort tooltip. |
| `scrollToFirstRowOnChange` | input | `boolean` | `false` | Scroll back to the first row when the user changes the sort or a filter, so the new first results are what they see. |
| `rowSelect` | output | `AndesTableRowSelectEvent` | — | The user toggled one row's selection control. |
| `expandChange` | output | `AndesTableExpandEvent` | — | A row was expanded or collapsed through the table. |
| `bodyScroll` | output | `Event` | — | The table's own scroll container scrolled (with `scrollX`/`scrollY`). |

Content slots: `[andesTableTop]`, `default`, `[andesTableBottom]`

### `AndesTableBody`

Selector: `tbody[andesTableBody]`

Styles a native `<tbody>`, keeping its implicit `rowgroup` role.

### `AndesTableCaption`

Selector: `caption[andesTableCaption]`

Styles a native `<caption>`, which gives the table its accessible name.

HTML requires `<caption>` to be the table's first child; where it is *drawn* is
controlled by `AndesTable`'s `captionSide` input, not by moving the element.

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

### `AndesTableDateRangeFilter`

Selector: `andes-table-date-range-filter`

Date range filter body: a first and a last day, either left open, picked with
the library date picker. Writes `[from, to]` as `YYYY-MM-DD` (`null` for an
open end), or nothing when both are empty. Match rows with
`andesDateRangeFilter(row => row.issued)`; a server reads the same state with
`andesReadDateRangeFilter`. Both days are inclusive.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `fromLabel` | input | `string` | `'From'` | — |
| `toLabel` | input | `string` | `'To'` | — |

### `AndesTableEmpty`

Selector: `andes-table-empty`

Empty state for a table body: an `andes-empty` (the `table` preset - the simple picture and
"No data") unless you project your own content, which replaces it. Put it in a single cell that spans every column, typically from a
`@for`'s `@empty` block:

```html

Content slots: `default`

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

### `AndesTableExpandedRow`

Selector: `[andesTableExpandedRow]`

Structural directive for a row's expanded content.
Renders its template - normally a full-width `<tr>` right after the row it
belongs to - only while that key is in `AndesTable.expandedKeys`, so collapsed
details cost nothing. With `forceRender` the content is rendered up front and
only hidden while collapsed, so its state (form inputs, a nested table's
scroll position) survives collapsing.

```html

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesTableExpandedRow` | input | `AndesTableRowKey` | `required` | Key of the row whose details this is. |
| `andesTableExpandedRowForceRender` | input | `boolean` | `false` | Render the content before the row is first expanded and keep it while collapsed, hidden. Microsyntax: `*andesTableExpandedRow="row.id; forceRender: true"`. |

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

### `AndesTableFilter`

Selector: `andes-table-filter`

Column filter menu. Put it inside the column's `<th andesTableHead>`; it
renders a filter button that opens a panel of checkboxes (radios with
`multiple="false"`), optionally searchable and optionally nested, with
Reset / OK actions. Or pass a `panel` template for fully custom filter UI.

```html
<th andesTableHead sortKey="status">
  Status
  <andes-table-filter column="status" label="Filter status" [options]="statusOptions" />
</th>
```

The chosen values land in `AndesTable.filters[column]`. Derive the visible rows
with `andesFilterRows`, or give the filter a `predicate` and use
`AndesTable.filterRows`. Clicks and keys inside the filter never reach the
header, so filtering does not also toggle the column's sort.

The inputs: `options` lists the choices, `multiple` switches checkboxes to
radios, `searchable` shows a search box (`true`, or a match function), `mode`
lays nested options out as a menu or a checkable tree, `filteredValue` makes
the filter controlled and `defaultFilteredValue` seeds an uncontrolled one,
`resetToDefault` sends Reset back to that default, `applyOnClose` applies the
draft when the panel is dismissed, `panel` and `icon` replace the panel and the
trigger icon with templates, `predicate` tests a row against the filter and
`(openChange)` reports the panel opening and closing.

The panel is a non-modal `role="dialog"` shown in the top layer (Popover API),
so the table's scroll container cannot clip it; it opens below the button, or
above when there is more room there. Escape, clicking outside or tabbing away
closes it; focus moves into it on open and back to the button on Escape/OK.
Enter on an option or the search box applies; Arrow Up/Down move between
checkbox options and Arrow Right/Left expand/collapse a tree node.

Other kinds of filter:
- project a ready-made panel - `andes-table-text-filter`,
  `andes-table-range-filter`, `andes-table-date-range-filter` - or your own
  element marked `andesTableFilterPanel`; it replaces the option list and
  keeps the Reset / OK footer;
- pass a `panel` template for a fully custom panel, footer included.

Any other projected content replaces the default funnel icon of the button.
The filter is exported as `andesTableFilter`, so a custom icon can follow
`active()`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `column` | input | `string` | `required` | Column id this filter writes to in `AndesTable.filters`. |
| `options` | input | `readonly AndesTableFilterOption[]` | `[]` | Choices offered in the default panel. |
| `multiple` | input | `boolean` | `true` | Allow several values at once (checkboxes) or just one (radios). |
| `mode` | input | `AndesTableFilterMode` | `'menu'` | Layout of nested `options`: `menu` shows parents as group labels, `tree` as checkable, collapsible nodes - checking a parent checks its whole subtree, and a "select all" box heads the list. |
| `searchable` | input | `boolean \| AndesTableFilterSearchFn` | `false` | Show a search box that narrows the options: `true` matches the option text case-insensitively, or pass a function for a custom match. |
| `applyOnClose` | input | `boolean` | `true` | Apply the draft when the panel is dismissed without OK - Escape, a click outside or tabbing away. |
| `filteredValue` | input | `readonly AndesFilterValue[] \| null \| undefined` | `undefined` | Controlled filter value. While it is defined (`null` meaning "no filter") it is the column's filter: the table follows it, and OK only reports the choice through `(filterChange)` / the table's `(tableChange)` - update this input to accept it. Leave it `undefined` for an uncontrolled filter. |
| `defaultFilteredValue` | input | `readonly AndesFilterValue[]` | `[]` | Initial filter of an uncontrolled column, applied when the table has none for it. |
| `resetToDefault` | input | `boolean` | `false` | Reset returns the draft to `defaultFilteredValue` instead of emptying it. |
| `predicate` | input | `AndesFilterPredicate<never> \| AndesColumnFilterMatcher<never> \| undefined` | `undefined` | How a row is tested against this column's filter (a row predicate): a per-value predicate (values OR-ed), or a matcher that sees all of the column's values at once - `andesTextFilter`, `andesRangeFilter`, `andesDateRangeFilter`. Collected by `AndesTable.filterRows`. |
| `panel` | input | `TemplateRef<AndesTableFilterPanelContext> \| undefined` | `undefined` | Custom panel content replacing the default one. |
| `icon` | input | `TemplateRef<AndesTableFilterIconContext> \| undefined` | `undefined` | Custom trigger icon replacing the funnel. |
| `label` | input | `string` | `'Filter'` | Accessible name of the button and panel, e.g. "Filter status". |
| `confirmText` | input | `string` | `'OK'` | — |
| `resetText` | input | `string` | `'Reset'` | — |
| `searchPlaceholder` | input | `string` | `'Search in filters'` | — |
| `noMatchText` | input | `string` | `'No matches'` | — |
| `selectAllText` | input | `string` | `'Select all items'` | — |
| `filterChange` | output | `readonly AndesFilterValue[]` | — | The values applied with OK (or by dismissing, per `applyOnClose`). |
| `openChange` | output | `boolean` | — | The panel opened (`true`) or closed (`false`). |

Content slots: `default`, `andes-table-text-filter, andes-table-range-filter, andes-table-date-range-filter, [andesTableFilterPanel]`

### `AndesTableFilterPanel`

Selector: `[andesTableFilterPanel]`

Marks projected content as the body of an `andes-table-filter` panel. Inside,
inject `AndesTableFilter` to read `draft()` and call `setDraft`, `confirm`,
`reset` or `close`.

```html
<andes-table-filter column="tags" label="Filter tags">
  <my-tag-picker andesTableFilterPanel />
</andes-table-filter>
```

### `AndesTableFooter`

Selector: `tfoot[andesTableFooter]`

Styles a native `<tfoot>` - the place for a totals or summary row.

`fixed` keeps the summary pinned to the bottom of the scroll area while the body
scrolls, when the table has a `scrollY`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `fixed` | input | `boolean` | `false` | Stick to the bottom of a vertically scrolling table. |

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

### `AndesTableHeader`

Selector: `thead[andesTableHeader]`

Styles a native `<thead>`. Only ever applied to a real `<thead>`, so the implicit
`rowgroup` role and the header/body association come from the element itself.

It is also the drop zone for column reordering (`AndesTable.reorderable`): a
horizontal CDK drop list whose items are the header cells, each a CDK drag
(see `AndesTableHead`). It stays disabled - inert - unless the table is
reorderable, and never lets a column land on a fixed or unkeyed one.

### `AndesTableRangeFilter`

Selector: `andes-table-range-filter`

Number range filter body: a minimum and a maximum, either left open. Writes
`[min, max]` (`null` for an open end), or nothing when both are empty.
Match rows with `andesRangeFilter(row => row.total)`; a server reads the same
state with `andesReadRangeFilter`. OK stays disabled while a field is not a
number or the minimum exceeds the maximum.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `minLabel` | input | `string` | `'Min'` | — |
| `maxLabel` | input | `string` | `'Max'` | — |
| `minPlaceholder` | input | `string` | `''` | — |
| `maxPlaceholder` | input | `string` | `''` | — |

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

### `AndesTableSelectAll`

Selector: `andes-table-select-all`

"Select all" control for the selection column's header.
Checked when every rendered, enabled row is selected; indeterminate when only
some are. Toggling it selects or clears exactly those rows.

`selections` adds a menu button next to it with more ways to select: the
built-in `'all'`, `'invert'` and `'none'` entries and any custom ones, e.g.
"Select odd rows". The menu is the library's dropdown menu.

With radio selection there is nothing to select all, so it renders only its
`label` as visually hidden text, keeping the header cell named. Leave it out
entirely to hide the "select all" control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | input | `string \| undefined` | `undefined` | Accessible name. Defaults to "Select all rows" (checkbox) or "Selection" (radio). |
| `disabled` | input | `boolean` | `false` | Disable the "select all" checkbox (and its menu). |
| `selections` | input | `readonly (AndesTableSelectionPreset \| AndesTableSelectionItem)[]` | `[]` | Entries of the selection menu; empty hides the menu button. |
| `selectionLabels` | input | `AndesTableSelectionLabels` | `{ all: 'Select current page', invert: 'Invert current page', none: 'Clear selection', }` | Texts of the built-in menu entries. |
| `menuLabel` | input | `string` | `'Selection options'` | Accessible name of the menu button and menu. |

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

### `AndesTableTextFilter`

Selector: `andes-table-text-filter`

Text search filter body: an operator (contains, equals, starts with...) and a
query. Writes `[operator, text]` to the column's filter, or nothing while the
query is empty. Match rows with `andesTextFilter(row => row.name)`; a server
reads the same state with `andesReadTextFilter`. Enter applies.

```html
<andes-table-filter column="client" label="Filter client">
  <andes-table-text-filter placeholder="Client name" />
</andes-table-filter>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `operators` | input | `readonly AndesTextFilterOperator[]` | `[ 'contains', 'equals', 'startsWith', ]` | Operators offered, in order; the first is the default. One hides the picker. |
| `operatorLabels` | input | `Readonly<Record<AndesTextFilterOperator, string>>` | `DEFAULT_OPERATOR_LABELS` | Visible names of the operators. |
| `operatorLabel` | input | `string` | `'Condition'` | Accessible name of the operator picker. |
| `placeholder` | input | `string` | `'Search'` | Placeholder and accessible name of the query field. |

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

## Types

```ts
interface AndesColumnFilterMatcher<TRow> {
  readonly matches: (values: readonly AndesFilterValue[], row: TRow) => boolean;
}

type AndesFilterPredicate<TRow> = (
  value: AndesFilterValue,
  row: TRow,
) => boolean;

type AndesFilterValue = string | number | boolean | null;

type AndesSortDirection = 'asc' | 'desc';

interface AndesSortState {
  readonly columnId: string;
  readonly direction: AndesSortDirection;
}

type AndesTableAlign = 'start' | 'center' | 'end';

type AndesTableBreakpoint = 'sm' | 'md' | 'lg' | 'xl';

type AndesTableCaptionSide = 'top' | 'bottom';

interface AndesTableChange {
  readonly action: AndesTableChangeAction;
  /**
   * Column whose header or filter the user operated. Absent for changes that are
   * not tied to one column: `resetState()`, `clearFilters()` and `clearSort()`.
   */
  readonly columnId?: string;
  readonly filters: AndesTableFilters;
  /** The single sort (`multiSort` off). */
  readonly sort: AndesSortState | null;
  /** Every active sort in priority order, whichever mode is on. */
  readonly sorts: readonly AndesSortState[];
}

type AndesTableChangeAction = 'sort' | 'filter' | 'reset';

interface AndesTableChangeInfo {
  readonly action: AndesTableChangeAction;
  /** Title of the column the user operated, or an empty text for `reset`. */
  readonly column: string;
  /** The direction the column is now sorted in, or `null` when it is not. */
  readonly direction: AndesSortDirection | null;
  /** Number of values selected in the column's filter. */
  readonly filterCount: number;
}

type AndesTableChangeText = (info: AndesTableChangeInfo) => string;

type AndesTableClassNames = Partial<
  Record<AndesTableSemanticPart, string | readonly string[]>
>;

type AndesTableClassNamesInput =
  | AndesTableClassNames
  | ((info: AndesTableSemanticInfo) => AndesTableClassNames);

type AndesTableColumnMovedText = (
  column: string,
  position: number,
  total: number,
) => string;

interface AndesTableColumnReorder {
  readonly columnKey: string;
  /** Position among the keyed columns before and after the move. */
  readonly previousIndex: number;
  readonly currentIndex: number;
  /** Every keyed column, in its new order - feed it to `andesOrderColumns`. */
  readonly order: readonly string[];
}

interface AndesTableColumnResize {
  readonly columnKey: string;
  /** New width in pixels. */
  readonly width: number;
  /** Every stored column width after the change, column key -> pixels. */
  readonly widths: Readonly<Record<string, number>>;
}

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

type AndesTableDensity = 'compact' | 'default' | 'comfortable';

interface AndesTableExpandEvent {
  readonly key: AndesTableRowKey;
  readonly expanded: boolean;
}

interface AndesTableFilterClearOptions {
  /** Apply the cleared filter to the table straight away. Default `true`. */
  readonly confirm?: boolean;
  /** Close the panel. Default `true`. */
  readonly closeDropdown?: boolean;
}

interface AndesTableFilterConfirmOptions {
  /** Close the panel after applying. Default `true`. */
  readonly closeDropdown?: boolean;
}

interface AndesTableFilterIconContext {
  /** Whether the column is currently filtered. */
  readonly $implicit: boolean;
  readonly filtered: boolean;
}

type AndesTableFilterMode = 'menu' | 'tree';

interface AndesTableFilterOption {
  readonly text: string;
  readonly value: AndesFilterValue;
  readonly children?: readonly AndesTableFilterOption[];
}

interface AndesTableFilterPanelContext {
  /** Draft selection, same as `selected`. */
  readonly $implicit: readonly AndesFilterValue[];
  readonly selected: readonly AndesFilterValue[];
  /** Replace the draft selection. */
  readonly setSelected: (values: readonly AndesFilterValue[]) => void;
  /** Apply the draft to the table and, unless told otherwise, close. */
  readonly confirm: (options?: AndesTableFilterConfirmOptions) => void;
  /** Empty the draft and, unless told otherwise, apply that and close. */
  readonly clear: (options?: AndesTableFilterClearOptions) => void;
  /** Put the draft back to what Reset restores, without applying or closing. */
  readonly reset: () => void;
  /** Close; applies the draft only when `applyOnClose` is on. */
  readonly close: () => void;
  /** The filter's `options`, for panels that render them their own way. */
  readonly options: readonly AndesTableFilterOption[];
}

type AndesTableFilterSearchFn = (
  query: string,
  option: AndesTableFilterOption,
) => boolean;

type AndesTableFilters = Readonly<
  Record<string, readonly AndesFilterValue[]>
>;

type AndesTableFixed = 'start' | 'end';

type AndesTableHeadScope = 'col' | 'row' | 'colgroup' | 'rowgroup';

type AndesTableLayout = 'auto' | 'fixed';

type AndesTableRowKey = string | number;

interface AndesTableRowSelectEvent {
  readonly key: AndesTableRowKey;
  readonly selected: boolean;
  /** The whole selection after the change. */
  readonly selectedKeys: readonly AndesTableRowKey[];
}

interface AndesTableSelectionItem {
  readonly key: string;
  readonly text: string;
  /**
   * Runs when the entry is chosen, with the keys of the rendered rows whose
   * selection can change. Write the new selection to `selectedKeys` yourself.
   */
  readonly select: (changeableKeys: readonly AndesTableRowKey[]) => void;
}

interface AndesTableSelectionLabels {
  readonly all: string;
  readonly invert: string;
  readonly none: string;
}

type AndesTableSelectionPreset = 'all' | 'invert' | 'none';

type AndesTableSelectionType = 'checkbox' | 'radio';

interface AndesTableSemanticInfo {
  readonly props: AndesTableSemanticProps;
}

type AndesTableSemanticPart =
  | 'root'
  | 'container'
  | 'caption'
  | 'header'
  | 'headerCell'
  | 'body'
  | 'row'
  | 'cell'
  | 'footer'
  | 'summary'
  | 'expand'
  | 'selection'
  | 'sorter'
  | 'filter'
  | 'empty'
  | 'loading';

interface AndesTableSemanticProps {
  readonly density: AndesTableDensity;
  readonly bordered: boolean;
  readonly striped: boolean;
  readonly loading: boolean;
  /** Number of rows in `selectedKeys`. */
  readonly selectedCount: number;
  /** Number of rows in `expandedKeys`. */
  readonly expandedCount: number;
  /** Number of sorted columns. */
  readonly sortedCount: number;
  /** Whether any column filter is active. */
  readonly filtered: boolean;
}

interface AndesTableSortTooltipLabels {
  readonly asc: string;
  readonly desc: string;
  readonly cancel: string;
}

type AndesTableStyles = Partial<
  Record<
    AndesTableSemanticPart,
    Readonly<Record<string, string | number | null | undefined>>
  >
>;

type AndesTableStylesInput =
  AndesTableStyles | ((info: AndesTableSemanticInfo) => AndesTableStyles);

interface AndesTableTree {
  readonly parentOf: ReadonlyMap<AndesTableRowKey, AndesTableRowKey>;
  readonly childrenOf: ReadonlyMap<
    AndesTableRowKey,
    readonly AndesTableRowKey[]
  >;
}

type AndesTextFilterOperator =
  'contains' | 'equals' | 'startsWith' | 'endsWith' | 'notContains';
```

## Also exported

- `ANDES_TABLE_FILTER_PANEL`
- `andesDateRangeFilter`: Matcher for `andes-table-date-range-filter`: keeps rows whose date falls on or between the chosen days. Compares calendar days, so the time of day never excludes a row on the last day.
- `andesFilterRows`: Keeps the rows that pass every active column filter.
- `andesFlattenTableTree`: Depth-first list of the rows to render: every top-level record, followed by the children of each expanded one, recursively. Children of a collapsed parent are left out, however deep.
- `andesFoldText`: Case- and accent-insensitive form of a text, so "jose" finds "José" - what people expect from a search box over names and descriptions.
- `andesIsoDate`: Calendar day of a date as `YYYY-MM-DD` in local time. A `YYYY-MM-DD` string is returned as is, so a plain date never shifts a day through time zones.
- `andesMoveColumn`: Moves `key` to where `targetKey` is in `order`: before it when moving toward the start, after it when moving toward the end. Keys missing from `order` leave it unchanged (the same array is returned).
- `andesNextSortDirection`: Next step of a header's sort cycle: each of `directions` in turn, then back to unsorted. Repeating a direction (`['asc', 'desc', 'asc']`) makes a column that never returns to unsorted once activated.
- `andesOptionFilter`: Per-value predicate for an option list: a row passes a selected value when `accessor(row)` equals it - or, for a multi-valued cell such as tags, contains it.
- `andesOrderColumns`: `columns` in the user's `order` of column keys (`AndesTable.columnOrder`), for rendering the header and body cells of a reorderable table. Columns whose key is not in `order` (e.g. a selection column) keep their own position; the others fill the remaining positions in `order`. An empty `order` returns `columns`.
- `andesPageCount`: Number of pages needed for `total` rows - never less than 1.
- `andesPaginateRows`: The rows on 1-based `page`. An out-of-range page is clamped to the nearest valid one, so shrinking the data (e.g. after filtering) never yields an empty page while earlier pages still have rows.
- `andesRangeFilter`: Matcher for `andes-table-range-filter`: keeps rows whose `accessor(row)` lies within `[min, max]`, both ends inclusive. Rows without a number fail an active range.
- `andesReadDateRangeFilter`: Reads a date range filter's `[from, to]` as `YYYY-MM-DD` strings; `null` when both ends are open.
- `andesReadRangeFilter`: Reads a number range filter's `[min, max]`; `null` when both ends are open.
- `andesReadTextFilter`: Reads a text filter's `[operator, text]`; `null` when it filters nothing.
- `andesRowsToCsv`: Turns rows into CSV text (RFC 4180: CRLF line breaks, quotes doubled), header line first. A value that starts with `=`, `+`, `-` or `@` is prefixed with an apostrophe so a spreadsheet never runs it as a formula. Hand the text to a `Blob` to download it, or to the clipboard to copy it.
- `andesSortRows`: Sorts `rows` by the column(s) named in `sort`, using the matching accessors.
- `andesTextFilter`: Matcher for `andes-table-text-filter`: compares `accessor(row)` with the query using the chosen operator, ignoring case and accents.
- `andesTreeDescendants`: Every key below `key` in `tree`, depth first, not including `key` itself.
- `andesTreeIndex`: Indexes every record of a tree - collapsed ones included - by key. Its `childrenOf` keys are exactly the expandable rows, which makes "expand all" `expandedKeys.set([...tree.childrenOf.keys()])`.
- `andesVisibleColumns`: `order` without the `hidden` keys - the columns to render, in order. Hidden columns stay in the stored order, so they come back where they were.

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-control-height-md`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-popover-min-width`, `--andes-popover-padding`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-shadow-chip`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-44`, `--andes-size-50`, `--andes-size-6`, `--andes-size-60`, `--andes-size-64`, `--andes-size-7`, `--andes-size-80`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-d1d5db`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-table-accent-fallback`, `--andes-table-background-fallback`, `--andes-table-border-fallback`, `--andes-table-cell-padding-block`, `--andes-table-cell-padding-block-base`, `--andes-table-cell-padding-inline`, `--andes-table-cell-padding-inline-base`, `--andes-table-edge-shadow`, `--andes-table-filter-level`, `--andes-table-fixed-offset`, `--andes-table-focus-ring-fallback`, `--andes-table-foreground-fallback`, `--andes-table-head-height`, `--andes-table-header-top`, `--andes-table-indent-size`, `--andes-table-level`, `--andes-table-line`, `--andes-table-line-base`, `--andes-table-loading-card-shadow`, `--andes-table-muted-fallback`, `--andes-table-muted-foreground-fallback`, `--andes-table-popover-fallback`, `--andes-table-popover-foreground-fallback`, `--andes-table-preview-shadow`, `--andes-table-primary-fallback`, `--andes-table-primary-text-fallback`, `--andes-table-resize-icon-shadow`, `--andes-table-row-height`, `--andes-table-row-height-base`, `--andes-table-sticky-offset`, `--andes-table-stripe`, `--andes-table-stripe-base`, `--andes-table-tint`, `--andes-table-tint-base`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`, `--andes-z-index-raised-high`, `--andes-z-index-raised-top`
