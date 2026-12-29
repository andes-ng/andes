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

Content slots: `[slot=icon-start]`, `default`
