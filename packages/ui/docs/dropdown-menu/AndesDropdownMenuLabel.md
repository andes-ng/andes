# dropdown-menu: AndesDropdownMenuLabel

### `AndesDropdownMenuLabel`

Selector: `andes-dropdown-menu-label`

A non-interactive heading for a group of menu items. Inside an
`AndesDropdownMenuGroup` it also names the group (`aria-labelledby`).

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`: its BEM class lives only in `host: {
class: ... }`, which emulated encapsulation's own-component-only scoping can never
match.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | input | `string` | ``andes-dropdown-menu-label-${nextId++}`` | The element id. Generated unless set. |

Content slots: `default`
