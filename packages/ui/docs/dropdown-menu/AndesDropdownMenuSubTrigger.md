# dropdown-menu: AndesDropdownMenuSubTrigger

### `AndesDropdownMenuSubTrigger`

Selector: `andes-dropdown-menu-sub-trigger`

The item that opens a submenu. It is an item of the *parent* panel (it takes part
in that panel's arrow-key navigation and typeahead) and the anchor of the
submenu's panel.

`aria-haspopup="menu"`, `aria-expanded`, `aria-controls` and `data-state` come from
the composed `AndesOverlayTriggerPrimitive`. The trailing chevron is the root's
`expandIcon` template when set.

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `disabled` | input | `boolean` | `false` | Whether the item is skipped while navigating. |
| `typeaheadLabel` | input | `string \| undefined` | — | Text typeahead matches against. Defaults to the item's own text content, which is usually right; set it when the visible text is decorative or split across elements. |

Content slots: `[slot=icon-start]`, `default`
