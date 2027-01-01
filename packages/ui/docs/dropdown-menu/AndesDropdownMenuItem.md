# dropdown-menu: AndesDropdownMenuItem

### `AndesDropdownMenuItem`

Selector: `andes-dropdown-menu-item`

A single selectable action inside a dropdown menu.

`role="menuitem"`, the roving `tabindex`, and the `data-active`/`data-disabled`
styling hooks come from the composed `AndesListNavigationItem`. Give it a `key` to
have it reported through the root's `(itemClick)` and, when the root is
`selectable`, to make it selectable - it then becomes a `menuitemradio` (or a
`menuitemcheckbox` when `multiple`) with `aria-checked`.

With `href` the item is a link: its content renders inside a real `<a>` (laid out
as `display: contents`, so it adds no box and takes no focus of its own), and every
activation goes through that anchor, so `target`, middle-click and modifier-click
behave like any link while the row keeps its `menuitem` role and arrow-key focus.

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`: its BEM class lives only in `host: {
class: ... }`, which emulated encapsulation's own-component-only scoping can never
match.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `key` | input | `string \| undefined` | `undefined` | Identifies the item in `(itemClick)`/`selectedKeys`. Optional for a plain action. |
| `variant` | input | `AndesDropdownMenuItemVariant` | `'default'` | Styles the item red, for a destructive action. Default `'default'`. |
| `closeOnSelect` | input | `boolean \| undefined` | `undefined` | Whether selecting the item closes the menu. Default `true`, except in a `selectable` + `multiple` menu, where several picks in a row are the point. |
| `href` | input | `string \| undefined` | `undefined` | Makes the item a link to this URL. |
| `target` | input | `string \| undefined` | `undefined` | Browsing context for `href`, e.g. `'_blank'`. |
| `rel` | input | `string \| undefined` | `undefined` | Link relationship. Defaults to `'noopener noreferrer'` with `target="_blank"`. |
| `shortcut` | input | `string \| undefined` | `undefined` | A combination or sequence (`'Mod+D'`, `'F2'`, `'G then I'`) drawn as key caps at the end of the row. While the item is on screen, pressing it activates the item. |
| `confirmLabel` | input | `string \| undefined` | `undefined` | Makes the item ask twice: the first press only swaps the row's text for this label, the second one activates it. Moving off the row or closing the menu stands it down. |
| `activated` | output | `void` | — | Emits when the item is activated by click, Enter, Space or its shortcut. |
| `disabled` | input | `boolean` | `false` | Whether the item is skipped while navigating. |
| `typeaheadLabel` | input | `string \| undefined` | — | Text typeahead matches against. Defaults to the item's own text content, which is usually right; set it when the visible text is decorative or split across elements. |

Content slots: `[slot=icon-start]`, `default`, `[slot=icon-end]`

## Types

```ts
type AndesDropdownMenuItemVariant = 'default' | 'destructive';
```
