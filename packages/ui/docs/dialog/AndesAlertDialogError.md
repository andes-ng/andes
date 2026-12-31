# dialog: AndesAlertDialogError

### `AndesAlertDialogError`

Selector: `andes-alert-dialog-error`

Why an asynchronous confirmation failed, shown inline above the actions so the user
can retry from the same dialog. It fills in when the action's `confirm` handler
rejects and clears on the next attempt. The failure is also announced politely through
the dialog's live region, so the part is safe to leave out.

```html
<andes-alert-dialog-error />
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `hint` | input | `string` | `'You can try again.'` | Added after the failure message. Empty to leave it out. |
