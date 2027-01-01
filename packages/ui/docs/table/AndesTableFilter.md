# table: AndesTableFilter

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
```
