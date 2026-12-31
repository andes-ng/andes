# dropdown-menu: AndesDropdownMenuSub

### `AndesDropdownMenuSub`

Selector: `andes-dropdown-menu-sub`

A nested submenu: an `AndesDropdownMenuSubTrigger` item that opens an
`AndesDropdownMenuSubContent` panel beside it. Submenus nest to any depth.

```html
<andes-dropdown-menu-sub key="share">
  <andes-dropdown-menu-sub-trigger>Share</andes-dropdown-menu-sub-trigger>
  <andes-dropdown-menu-sub-content>
    <andes-dropdown-menu-item key="email">Email</andes-dropdown-menu-item>
  </andes-dropdown-menu-sub-content>
</andes-dropdown-menu-sub>
```

Each submenu owns its own overlay (provided here, so its trigger anchors to it and
its content registers with it). Its panel owns its own list navigation (provided by
`AndesDropdownMenuSubContent`, *not* here - the sub-trigger is an item of the
*parent* panel and must keep resolving the parent's navigation).

Opening: hover (after `subMenuOpenDelay`, unless the root's `triggerSubMenuAction`
is `'click'`), click, or ArrowRight/Enter/Space on the trigger - the keyboard ways
also focus the first item. Closing: ArrowLeft or Escape inside it (focus returns to
the trigger), pointing at a sibling item for `subMenuCloseDelay`, opening a sibling
submenu, or the whole menu closing. Leaving the panel for empty space does not close
it, so a slightly overshooting pointer is forgiven.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `key` | input | `string \| undefined` | `undefined` | Identifies the submenu in its descendants' `keyPath`. |
| `popupOffset` | input | `readonly [number, number] \| null \| undefined` | `undefined` | `[x, y]` pixel offset of the panel from its default spot beside the trigger row: `x` pushes it further away from the row, `y` moves it down. |

Content slots: `andes-dropdown-menu-sub-trigger`, `andes-dropdown-menu-sub-content`
