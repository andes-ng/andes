## Use it for

A panel that slides in from an edge of the screen to complement the current page: a record detail, filters or a secondary form.

## Not for

- A short task or detail in a centered modal window: `andes-dialog`.
- A panel that rises from the bottom as its main form: `andes-drawer`.
- Small content anchored to an element without blocking the page: `andes-popover`.
- Areas that stay on screen and are resized: `andes-splitter`.

## Guarding a close

`beforeClose` receives why the user is closing and returns `false`, or a promise of it, to keep the panel open.

## Example

```html
<andes-sheet side="right">
  <andes-button andesSheetTrigger>View order</andes-button>
  <andes-sheet-header>
    <andes-sheet-title>Order #1042</andes-sheet-title>
    <andes-sheet-description>Placed 2 hours ago</andes-sheet-description>
  </andes-sheet-header>
  <p>Three items, paid.</p>
  <andes-sheet-footer>
    <andes-button variant="outline" andesSheetClose>Close</andes-button>
  </andes-sheet-footer>
</andes-sheet>
```
