# dropdown-menu: AndesDropdownMenuGroup

### `AndesDropdownMenuGroup`

Selector: `andes-dropdown-menu-group`

Groups related items under an optional `AndesDropdownMenuLabel` (the projected
counterpart of an `items` entry with `type: 'group'`). `role="group"`, named by its
label, so assistive tech announces the group name when focus enters it. Purely
structural: the items inside still take part in the enclosing panel's arrow-key
navigation.

```html
<andes-dropdown-menu-group>
  <andes-dropdown-menu-label>Sort by</andes-dropdown-menu-label>
  <andes-dropdown-menu-item key="name">Name</andes-dropdown-menu-item>
</andes-dropdown-menu-group>
```

See the class-level comment on `AndesDropdownMenuContent` for why this needs
`encapsulation: ViewEncapsulation.None`.

Content slots: `default`
