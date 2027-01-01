## Use it for

Actions on a specific area or row, opened by right click, long press or the keyboard.

## Not for

- Actions opened from a visible button: `andes-dropdown-menu`.
- The only way to reach an action, since the menu stays hidden until asked for: also offer a visible `andes-button` or `andes-dropdown-menu`.

## Example

```html
<andes-context-menu (itemClick)="run($event.key)">
  <div andesContextMenuTrigger tabindex="0">Right-click the document</div>

  <andes-dropdown-menu-item key="rename" shortcut="F2"
    >Rename</andes-dropdown-menu-item
  >
  <andes-dropdown-menu-separator />
  <andes-dropdown-menu-item
    key="delete"
    variant="destructive"
    confirmLabel="Press again to delete"
    >Delete</andes-dropdown-menu-item
  >
</andes-context-menu>
```

## Shortcuts

An item's `shortcut` (also a field of an `items` entry) is drawn as key caps and runs the item while the menu is open.
A closed menu takes no keys, and neither does a submenu that is not showing: bind a page-wide command with
`andesShortcut` as well.

## Items that load

Give `items` a function when the actions depend on the area. It is called on every opening with the area's
`andesContextMenuContext`; while its promise is pending a loading row shows (`loadingLabel`), and a rejection shows
`loadErrorLabel` and reaches the `ErrorHandler`.

```html
<andes-context-menu #menu="andesContextMenu" [items]="actionsFor" />
<div [andesContextMenuTrigger]="menu" [andesContextMenuContext]="file">
  {{ file.name }}
</div>
```

## Asking twice

`confirmLabel` swaps the row's text on the first press and runs the item on the second. Use it where undo is not
possible; for a decision that needs an explanation, open `andes-popconfirm` or a dialog instead.
