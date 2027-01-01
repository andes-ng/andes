# dropdown-menu: AndesDropdownMenuTrigger

### `AndesDropdownMenuTrigger`

Selector: `[andesDropdownMenuTrigger]`

Marks an element as a dropdown menu's trigger. Apply it to whatever should open
the menu - a plain `<button>`, an `AndesButton`, an icon button, or (for
`trigger="contextMenu"`) the region a right-click should work in. It renders nothing
of its own; which interactions open the menu is the root's `trigger` input.

`aria-haspopup`/`aria-expanded`/`aria-controls` and `data-state` come for free
from the composed `AndesOverlayTriggerPrimitive`; `aria-disabled`/`data-disabled`
reflect the root's `disabled`. On a wrapper such as `<andes-button>` the first three
are repeated on the control inside it, the one that takes focus and is announced.

```html
<button type="button" andesDropdownMenuTrigger>Options</button>
```
