## Use it for

Actions on a specific area or row, opened by right click, long press or the keyboard.

## Not for

- Actions opened from a visible button: `andes-dropdown-menu`.
- The only way to reach an action, since the menu stays hidden until asked for: also offer a visible `andes-button` or `andes-dropdown-menu`.

## Example

```html
<andes-context-menu (itemClick)="run($event.key)">
  <div andesContextMenuTrigger tabindex="0">Right-click the document</div>

  <andes-dropdown-menu-item key="rename">Rename</andes-dropdown-menu-item>
  <andes-dropdown-menu-separator />
  <andes-dropdown-menu-item key="delete" variant="destructive"
    >Delete</andes-dropdown-menu-item
  >
</andes-context-menu>
```
