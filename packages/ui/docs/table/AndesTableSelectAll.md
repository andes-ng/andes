# table: AndesTableSelectAll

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

## Types

```ts
type AndesTableRowKey = string | number;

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
```
