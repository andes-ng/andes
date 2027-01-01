## Use it for

A panel that slides up from the bottom edge for a short task or detail over the page.

## Not for

- A panel from the side or the top: `andes-sheet`.
- A centered modal window: `andes-dialog`.

## Gestures and guards

- Drag the handle or the header down to close it. `swipeToDismiss` follows `closeOnOutsideClick` unless it is set.
- `snapPoints` rests the drawer at shares of the screen height; `activeSnapPoint` is two-way bindable.
- `beforeClose` can refuse a close the user asked for, for instance with unsaved changes.

## Example

```html
<andes-drawer>
  <andes-button andesDrawerTrigger>Set goal</andes-button>
  <andes-drawer-header>
    <andes-drawer-title>Daily goal</andes-drawer-title>
    <andes-drawer-description>Choose your target.</andes-drawer-description>
  </andes-drawer-header>
  <andes-input aria-label="Goal" [(value)]="goal" />
  <andes-drawer-footer>
    <andes-button andesDrawerClose (click)="save()">Save</andes-button>
  </andes-drawer-footer>
</andes-drawer>
```
