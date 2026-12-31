# table: AndesTable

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
    @for (row of sortedRows(); track row.id) {
      <tr andesTableRow>
        <td andesTableCell>{{ row.client }}</td>
        <td andesTableCell align="end">{{ row.total }}</td>
      </tr>
    }
  </tbody>
</andes-table>
```

The rows themselves stay with the consumer; `andesSortRows` turns `sort()` into
the ordered array to render, and `andesFilterRows` / `andesPaginateRows` do the
same for `filters()` and a page.

Beyond sorting, the table owns the rest of the interactive state as two-way
models, each driven by a small part placed where it belongs in the markup:
- `selectedKeys` - `andes-table-selection` in a keyed row, `andes-table-select-all`
  in the header;
- `expandedKeys` - `andes-table-expand-toggle` plus a `*andesTableExpandedRow` row;
- `filters` - `andes-table-filter` inside a header cell.

Content placed with an `andesTableTop` / `andesTableBottom` attribute renders
above / below the table (title, toolbar, pagination); give such a bar the
`andes-table__toolbar` class for a start side ("3 of 10 rows selected") and an end
side (actions, a pager). The table itself sits in a rounded frame (`framed`).
The `andes-table__sr-only` class visually hides projected text, e.g. to name an
icon-only header cell.

"Select all" finds the row checkboxes through a content query, so
`andes-table-selection` must be written in the same template as the
`<andes-table>` - not inside a child component's own template.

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

## Types

```ts
type AndesFilterValue = string | number | boolean | null;

type AndesSortDirection = 'asc' | 'desc';

interface AndesSortState {
  readonly columnId: string;
  readonly direction: AndesSortDirection;
}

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

type AndesTableDensity = 'compact' | 'default' | 'comfortable';

interface AndesTableExpandEvent {
  readonly key: AndesTableRowKey;
  readonly expanded: boolean;
}

type AndesTableFilters = Readonly<
  Record<string, readonly AndesFilterValue[]>
>;

type AndesTableLayout = 'auto' | 'fixed';

type AndesTableRowKey = string | number;

interface AndesTableRowSelectEvent {
  readonly key: AndesTableRowKey;
  readonly selected: boolean;
  /** The whole selection after the change. */
  readonly selectedKeys: readonly AndesTableRowKey[];
}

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
```
