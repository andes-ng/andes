# dialog: AndesAlertDialogCancel

### `AndesAlertDialogCancel`

Selector: `[andesAlertDialogCancel]`

The dismissing action. Place it before the affirmative action in the DOM so the
focus trap's initial focus lands on the safe choice, the same default the
built-in footer uses for confirmations (`autoFocusButton: 'cancel'`).

Runs the root's cancel path, like the built-in Cancel: emits `cancelled`, then
closes reporting `'close-button'`. While an asynchronous confirmation runs
(`[confirm]` on the action) it is unavailable, so the request cannot be orphaned.
