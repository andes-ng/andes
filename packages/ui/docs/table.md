# table

## Use it for

Records compared by the same columns, with sorting, filtering, selection or pagination.

## Not for

- Laying out a screen: use CSS grid or flex.
- A hierarchy with no columns: `andes-tree`.

## Import

```ts
import { AndesTable, AndesTableBody, AndesTableCaption, AndesTableCell, AndesTableColumnSettings, AndesTableDateRangeFilter, AndesTableEmpty, AndesTableExpandAll, AndesTableExpandedRow, AndesTableExpandToggle, AndesTableFilter, AndesTableFilterPanel, AndesTableFooter, AndesTableHead, AndesTableHeader, AndesTableRangeFilter, AndesTableRow, AndesTableSelectAll, AndesTableSelection, AndesTableTextFilter, AndesTableVirtualRows } from '@andes-ng/ui';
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

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesTable`](table/AndesTable.md) | `andes-table` |
| [`AndesTableBody`](table/AndesTableBody.md) | `tbody[andesTableBody]` |
| [`AndesTableCaption`](table/AndesTableCaption.md) | `caption[andesTableCaption]` |
| [`AndesTableCell`](table/AndesTableCell.md) | `td[andesTableCell]` |
| [`AndesTableColumnSettings`](table/AndesTableColumnSettings.md) | `andes-table-column-settings` |
| [`AndesTableDateRangeFilter`](table/AndesTableDateRangeFilter.md) | `andes-table-date-range-filter` |
| [`AndesTableEmpty`](table/AndesTableEmpty.md) | `andes-table-empty` |
| [`AndesTableExpandAll`](table/AndesTableExpandAll.md) | `andes-table-expand-all` |
| [`AndesTableExpandedRow`](table/AndesTableExpandedRow.md) | `[andesTableExpandedRow]` |
| [`AndesTableExpandToggle`](table/AndesTableExpandToggle.md) | `andes-table-expand-toggle` |
| [`AndesTableFilter`](table/AndesTableFilter.md) | `andes-table-filter` |
| [`AndesTableFilterPanel`](table/AndesTableFilterPanel.md) | `[andesTableFilterPanel]` |
| [`AndesTableFooter`](table/AndesTableFooter.md) | `tfoot[andesTableFooter]` |
| [`AndesTableHead`](table/AndesTableHead.md) | `th[andesTableHead]` |
| [`AndesTableHeader`](table/AndesTableHeader.md) | `thead[andesTableHeader]` |
| [`AndesTableRangeFilter`](table/AndesTableRangeFilter.md) | `andes-table-range-filter` |
| [`AndesTableRow`](table/AndesTableRow.md) | `tr[andesTableRow]` |
| [`AndesTableSelectAll`](table/AndesTableSelectAll.md) | `andes-table-select-all` |
| [`AndesTableSelection`](table/AndesTableSelection.md) | `andes-table-selection` |
| [`AndesTableTextFilter`](table/AndesTableTextFilter.md) | `andes-table-text-filter` |
| [`AndesTableVirtualRows`](table/AndesTableVirtualRows.md) | `[andesTableVirtualRows]` |

## Also exported

- `ANDES_TABLE_FILTER_PANEL`
- `andesDateRangeFilter<TRow>(accessor: (row: TRow) => string | number | Date | null | undefined): AndesColumnFilterMatcher<TRow>`: Matcher for `andes-table-date-range-filter`: keeps rows whose date falls on or between the chosen days. Compares calendar days, so the time of day never excludes a row on the last day.
- `andesFilterRows<TRow>(rows: readonly TRow[], filters: Readonly<Record<string, readonly AndesFilterValue[]>> | null | undefined, predicates: Readonly<Record<string, AndesFilterPredicate<TRow> | AndesColumnFilterMatcher<TRow>>>): readonly TRow[]`: Keeps the rows that pass every active column filter.
- `andesFlattenTableTree<TRow>(rows: readonly TRow[], options: AndesFlattenTreeOptions<TRow>): readonly AndesTableTreeNode<TRow>[]`: Depth-first list of the rows to render: every top-level record, followed by the children of each expanded one, recursively. Children of a collapsed parent are left out, however deep.
- `andesFoldText(text: string): string`: Case- and accent-insensitive form of a text, so "jose" finds "José" - what people expect from a search box over names and descriptions.
- `andesIsoDate(value: string | number | Date | null | undefined): string | null`: Calendar day of a date as `YYYY-MM-DD` in local time. A `YYYY-MM-DD` string is returned as is, so a plain date never shifts a day through time zones.
- `andesMoveColumn(order: readonly string[], key: string, targetKey: string): readonly string[]`: Moves `key` to where `targetKey` is in `order`: before it when moving toward the start, after it when moving toward the end. Keys missing from `order` leave it unchanged (the same array is returned).
- `andesNextSortDirection(current: AndesSortDirection | null, directions: readonly AndesSortDirection[]): AndesSortDirection | null`: Next step of a header's sort cycle: each of `directions` in turn, then back to unsorted. Repeating a direction (`['asc', 'desc', 'asc']`) makes a column that never returns to unsorted once activated.
- `andesOptionFilter<TRow>(accessor: (row: TRow) => AndesFilterValue | readonly AndesFilterValue[] | undefined): AndesFilterPredicate<TRow>`: Per-value predicate for an option list: a row passes a selected value when `accessor(row)` equals it - or, for a multi-valued cell such as tags, contains it.
- `andesOrderColumns<TColumn>(columns: readonly TColumn[], order: readonly string[] | null | undefined, keyOf: (column: TColumn) => string | undefined): readonly TColumn[]`: `columns` in the user's `order` of column keys (`AndesTable.columnOrder`), for rendering the header and body cells of a reorderable table. Columns whose key is not in `order` (e.g. a selection column) keep their own position; the others fill the remaining positions in `order`. An empty `order` returns `columns`.
- `andesPageCount(total: number, pageSize: number): number`: Number of pages needed for `total` rows - never less than 1.
- `andesPaginateRows<TRow>(rows: readonly TRow[], page: number, pageSize: number): readonly TRow[]`: The rows on 1-based `page`. An out-of-range page is clamped to the nearest valid one, so shrinking the data (e.g. after filtering) never yields an empty page while earlier pages still have rows.
- `andesRangeFilter<TRow>(accessor: (row: TRow) => number | null | undefined): AndesColumnFilterMatcher<TRow>`: Matcher for `andes-table-range-filter`: keeps rows whose `accessor(row)` lies within `[min, max]`, both ends inclusive. Rows without a number fail an active range.
- `andesReadDateRangeFilter(values: readonly AndesFilterValue[] | null | undefined): AndesRangeFilterState<string> | null`: Reads a date range filter's `[from, to]` as `YYYY-MM-DD` strings; `null` when both ends are open.
- `andesReadRangeFilter(values: readonly AndesFilterValue[] | null | undefined): AndesRangeFilterState<number> | null`: Reads a number range filter's `[min, max]`; `null` when both ends are open.
- `andesReadTextFilter(values: readonly AndesFilterValue[] | null | undefined): AndesTextFilterState | null`: Reads a text filter's `[operator, text]`; `null` when it filters nothing.
- `andesRowsToCsv<T>(rows: readonly T[], columns: readonly AndesCsvColumn<T>[], separator?: string): string`: Turns rows into CSV text (RFC 4180: CRLF line breaks, quotes doubled), header line first. A value that starts with `=`, `+`, `-` or `@` is prefixed with an apostrophe so a spreadsheet never runs it as a formula. Hand the text to a `Blob` to download it, or to the clipboard to copy it.
- `andesSortRows<TRow>(rows: readonly TRow[], sort: AndesSortInput, accessors: Readonly<Record<string, AndesSortAccessor<TRow> | AndesSortComparator<TRow>>>): readonly TRow[]`: Sorts `rows` by the column(s) named in `sort`, using the matching accessors.
- `andesTextFilter<TRow>(accessor: (row: TRow) => string | number | null | undefined): AndesColumnFilterMatcher<TRow>`: Matcher for `andes-table-text-filter`: compares `accessor(row)` with the query using the chosen operator, ignoring case and accents.
- `andesTreeDescendants(tree: AndesTableTree, key: AndesTableRowKey): AndesTableRowKey[]`: Every key below `key` in `tree`, depth first, not including `key` itself.
- `andesTreeIndex<TRow>(rows: readonly TRow[], accessors: AndesTreeAccessors<TRow>): AndesTableTree`: Indexes every record of a tree - collapsed ones included - by key. Its `childrenOf` keys are exactly the expandable rows, which makes "expand all" `expandedKeys.set([...tree.childrenOf.keys()])`.
- `andesVisibleColumns(order: readonly string[], hidden: readonly string[] | ReadonlySet<string>): readonly string[]`: `order` without the `hidden` keys - the columns to render, in order. Hidden columns stay in the stored order, so they come back where they were.

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-overlay`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-control-height-md`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-out`, `--andes-popover-min-width`, `--andes-popover-padding`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-shadow-chip`, `--andes-shadow-popup`, `--andes-size-0-5`, `--andes-size-1`, `--andes-size-1-5`, `--andes-size-11`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-44`, `--andes-size-50`, `--andes-size-6`, `--andes-size-60`, `--andes-size-64`, `--andes-size-7`, `--andes-size-80`, `--andes-size-9`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-swatch-0f172a`, `--andes-swatch-2563eb`, `--andes-swatch-64748b`, `--andes-swatch-d1d5db`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-table-accent-fallback`, `--andes-table-background-fallback`, `--andes-table-border-fallback`, `--andes-table-cell-padding-block`, `--andes-table-cell-padding-block-base`, `--andes-table-cell-padding-inline`, `--andes-table-cell-padding-inline-base`, `--andes-table-edge-shadow`, `--andes-table-filter-level`, `--andes-table-fixed-offset`, `--andes-table-focus-ring-fallback`, `--andes-table-foreground-fallback`, `--andes-table-head-height`, `--andes-table-header-top`, `--andes-table-indent-size`, `--andes-table-level`, `--andes-table-line`, `--andes-table-line-base`, `--andes-table-loading-card-shadow`, `--andes-table-muted-fallback`, `--andes-table-muted-foreground-fallback`, `--andes-table-popover-fallback`, `--andes-table-popover-foreground-fallback`, `--andes-table-preview-shadow`, `--andes-table-primary-fallback`, `--andes-table-primary-text-fallback`, `--andes-table-resize-icon-shadow`, `--andes-table-row-height`, `--andes-table-row-height-base`, `--andes-table-sticky-offset`, `--andes-table-stripe`, `--andes-table-stripe-base`, `--andes-table-tint`, `--andes-table-tint-base`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-lifted`, `--andes-z-index-raised`, `--andes-z-index-raised-high`, `--andes-z-index-raised-top`
