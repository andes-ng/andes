# dropdown-menu: AndesDropdownMenuRadioGroup

### `AndesDropdownMenuRadioGroup`

Selector: `andes-dropdown-menu-radio-group`

A controlled set of mutually-exclusive `AndesDropdownMenuRadioItem`s. The group owns
the selected value: its items read their checked state from `value` and write to it
when selected, so the parent can both read the choice and change it at any time
(`[(value)]`) - which `name`-based grouping alone cannot, since that state lives
inside the menu.

```html
<andes-dropdown-menu-radio-group [(value)]="sort">
  <andes-dropdown-menu-label>Sort by</andes-dropdown-menu-label>
  <andes-dropdown-menu-radio-item value="name">Name</andes-dropdown-menu-radio-item>
  <andes-dropdown-menu-radio-item value="date">Date</andes-dropdown-menu-radio-item>
</andes-dropdown-menu-radio-group>
```

Items reach the group through DI, so they need no `name` inside it. Like
`AndesDropdownMenuGroup` it is `role="group"`, named by its label, and purely
structural for arrow-key navigation.

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `unknown` | `undefined` | The selected item's `value`. Two-way bindable (`[(value)]`). |

Content slots: `default`
