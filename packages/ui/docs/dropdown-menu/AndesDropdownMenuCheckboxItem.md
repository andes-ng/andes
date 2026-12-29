# dropdown-menu: AndesDropdownMenuCheckboxItem

### `AndesDropdownMenuCheckboxItem`

Selector: `andes-dropdown-menu-checkbox-item`

A toggleable menu item with a checked/unchecked indicator.

`checked` is a `model()`, so it is two-way bindable (`[(checked)]`) or listened to
one-way (`(checkedChange)`).

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`: its BEM classes live only in `host: {
class: ... }`, which emulated encapsulation's own-component-only scoping can never
match.

The checkmark is inline SVG rather than a `✓` text glyph so the checked state does
not depend on the consuming app's `--andes-font-family` happening to contain that
codepoint - see the comment on `.andes-dropdown-menu__indicator svg`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `checked` | two-way | `boolean` | `false` | Current checked state. Two-way bindable with `[(checked)]`. |
| `closeOnSelect` | input | `boolean` | `false` | Whether toggling closes the menu. Default `false` - checkbox items are commonly toggled more than once before the menu is dismissed. |
| `disabled` | input | `boolean` | `false` | Whether the item is skipped while navigating. |
| `typeaheadLabel` | input | `string \| undefined` | — | Text typeahead matches against. Defaults to the item's own text content, which is usually right; set it when the visible text is decorative or split across elements. |

Content slots: `default`
