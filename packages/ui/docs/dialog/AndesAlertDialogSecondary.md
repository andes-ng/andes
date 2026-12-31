# dialog: AndesAlertDialogSecondary

### `AndesAlertDialogSecondary`

Selector: `[andesAlertDialogSecondary]`

A third answer beside Cancel and the action: "Discard", "Don't save", "Not now". It
closes the dialog like `[andesAlertDialogClose]` and sits at the start edge of the
footer, away from the Cancel/action pair, so the two-button muscle memory still holds.
Bind your own `(click)` to tell the answers apart.

```html
<div andesAlertDialogFooter>
  <button type="button" andesAlertDialogSecondary (click)="discard()">Discard</button>
  <button type="button" andesAlertDialogCancel>Keep editing</button>
  <button type="button" andesAlertDialogAction (click)="save()">Save</button>
</div>
```
