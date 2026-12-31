# dropdown-menu: AndesDropdownMenuRadioItem

### `AndesDropdownMenuRadioItem`

Selector: `andes-dropdown-menu-radio-item`

One option within a set of mutually-exclusive radio items.

Inside an `AndesDropdownMenuRadioGroup` the group owns the value: the item is
checked while the group's `value` equals its own, and selecting it sets the group's
`value` - `name` is ignored there. Outside one, items sharing the same `name` form a
group, the convention native `<input type="radio">` uses; that state lives in the
menu, so it can be seeded (`defaultChecked`) and observed (`(selected)`) but not set
by the parent later - use the group component when it must be.

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`: its BEM classes live only in `host: {
class: ... }`, which emulated encapsulation's own-component-only scoping can never
match.

The selected dot is inline SVG rather than a `●` text glyph so the checked state
does not depend on the consuming app's `--andes-font-family` happening to contain
that codepoint - see the comment on `.andes-dropdown-menu__indicator svg`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | input | `string` | `''` | The group this item belongs to, outside an `AndesDropdownMenuRadioGroup` (ignored inside one). Items sharing a `name` are mutually exclusive; ungrouped items without one share a single unnamed group. |
| `value` | input | `unknown` | `required` | The value this item represents within its group. |
| `defaultChecked` | input | `boolean` | `false` | Selects this item on init if its group (either kind) has no value yet. Default `false`. |
| `closeOnSelect` | input | `boolean` | `false` | Whether selecting the item closes the menu. Default `false`. |
| `selected` | output | `unknown` | — | Emits this item's value when the user selects it. |
| `disabled` | input | `boolean` | `false` | Whether the item is skipped while navigating. |
| `typeaheadLabel` | input | `string \| undefined` | — | Text typeahead matches against. Defaults to the item's own text content, which is usually right; set it when the visible text is decorative or split across elements. |

Content slots: `default`
