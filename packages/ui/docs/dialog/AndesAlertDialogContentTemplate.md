# dialog: AndesAlertDialogContentTemplate

### `AndesAlertDialogContentTemplate`

Selector: `[andesAlertDialogContent]`

Marks the `<ng-template>` holding an alert dialog's surface. The alert-dialog
counterpart of `[andesDialogContent]`, kept separate so a nested confirmation
inside a plain dialog cannot have its template captured by the outer root's
content query.
