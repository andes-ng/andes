## Use it for

A list of actions or view options that opens from a button, with groups, submenus and checkable items. `andes-dropdown-button` pairs a main action with a menu of related ones.

## Not for

- Picking a value in a form: `andes-select`.
- One or two actions that should stay visible: `andes-button`.

## Example

```html
<andes-dropdown-menu>
  <andes-button andesDropdownMenuTrigger variant="outline"
    >Actions</andes-button
  >
  <andes-dropdown-menu-content>
    <andes-dropdown-menu-item (activated)="edit()"
      >Edit</andes-dropdown-menu-item
    >
    <andes-dropdown-menu-separator />
    <andes-dropdown-menu-item variant="destructive" (activated)="remove()">
      Delete
    </andes-dropdown-menu-item>
  </andes-dropdown-menu-content>
</andes-dropdown-menu>
```
