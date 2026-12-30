# dropdown-menu: AndesDropdownMenuSeparator

### `AndesDropdownMenuSeparator`

Selector: `andes-dropdown-menu-separator`

A visual divider between groups of menu items.

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`: its BEM class lives only in `host: {
class: ... }`, which emulated encapsulation's own-component-only scoping can never
match.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `dashed` | input | `boolean` | `false` | Draw the line dashed. Default `false`. |
