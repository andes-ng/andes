# dialog: AndesDialogTrigger

### `AndesDialogTrigger`

Selector: `[andesDialogTrigger]`

The element that opens a dialog: a `<button>` or an `<andes-button>`. On the wrapper
the ARIA state the overlay primitive keeps in sync (`aria-haspopup`, `aria-expanded`,
`aria-controls`) and the element focus returns to are moved onto the real button
inside it, which is the only element allowed to carry them.

Registers itself as the element focus returns to when the dialog closes.
